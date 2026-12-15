import { raySegmentHit } from "./geometry.js";

export const SPECTRAL_BANDS = Object.freeze([
  { name: "red", wavelength: 700, color: "#ff665e", index: 0 },
  { name: "orange", wavelength: 620, color: "#ffad5c", index: 1 },
  { name: "yellow", wavelength: 580, color: "#f7e477", index: 2 },
  { name: "green", wavelength: 530, color: "#8ee29a", index: 3 },
  { name: "blue", wavelength: 470, color: "#70c9f1", index: 4 },
  { name: "violet", wavelength: 410, color: "#c29bff", index: 5 },
]);

export function getDispersedRays(source, prism) {
  const approach = Math.atan2(prism.y - source.y, prism.x - source.x);
  return SPECTRAL_BANDS.map((band) => ({
    ...band,
    origin: { x: prism.x, y: prism.y },
    angle: approach + (band.index - 2.5) * 0.09,
  }));
}

function rayCircleDistance(origin, direction, circle) {
  const dx = origin.x - circle.x;
  const dy = origin.y - circle.y;
  const b = dx * direction.x + dy * direction.y;
  const c = dx * dx + dy * dy - circle.radius * circle.radius;
  const discriminant = b * b - c;
  if (discriminant < 0) return Infinity;
  const near = -b - Math.sqrt(discriminant);
  const far = -b + Math.sqrt(discriminant);
  return near >= 0 ? near : far >= 0 ? far : Infinity;
}

function rayRectDistance(origin, direction, rect) {
  let near = -Infinity;
  let far = Infinity;
  for (const [position, vector, minimum, maximum] of [
    [origin.x, direction.x, rect.left, rect.right],
    [origin.y, direction.y, rect.top, rect.bottom],
  ]) {
    if (Math.abs(vector) < 1e-8) {
      if (position < minimum || position > maximum) return Infinity;
      continue;
    }
    const first = (minimum - position) / vector;
    const second = (maximum - position) / vector;
    near = Math.max(near, Math.min(first, second));
    far = Math.min(far, Math.max(first, second));
  }
  if (far < Math.max(near, 0)) return Infinity;
  return near >= 0 ? near : far;
}

export function traceSpectrum(rigging) {
  return getDispersedRays(rigging.source, rigging.prism).map((ray) => {
    const path = [];
    let origin = { ...ray.origin };
    let angle = ray.angle;
    let hitLock = null;
    let blocked = false;
    let ignoredMirrorId = null;

    for (let bounce = 0; bounce < 3; bounce += 1) {
      const direction = { x: Math.cos(angle), y: Math.sin(angle) };
      let nearest = { distance: Infinity, type: "edge" };
      const edgeDistance = rayRectDistance(origin, direction, { left: 0, right: 930, top: 32, bottom: 430 });
      nearest = { distance: edgeDistance, type: "edge" };

      for (const mirror of rigging.mirrors) {
        if (mirror.id === ignoredMirrorId) continue;
        const halfLength = 34;
        const start = {
          x: mirror.x - Math.cos(mirror.angle) * halfLength,
          y: mirror.y - Math.sin(mirror.angle) * halfLength,
        };
        const end = {
          x: mirror.x + Math.cos(mirror.angle) * halfLength,
          y: mirror.y + Math.sin(mirror.angle) * halfLength,
        };
        const intersection = raySegmentHit(origin, direction, start, end);
        if (intersection && intersection.distance < nearest.distance) {
          nearest = { distance: intersection.distance, type: "mirror", point: intersection, mirror };
        }
      }

      for (const lock of rigging.locks) {
        const distance = rayRectDistance(origin, direction, {
          left: lock.x - 56,
          right: lock.x + 56,
          top: lock.y - 42,
          bottom: lock.y + 42,
        });
        if (distance < nearest.distance) {
          nearest = { distance, type: "lock", lock };
        }
      }

      const ballastDistance = rayCircleDistance(origin, direction, {
        x: rigging.ballast.x,
        y: rigging.ballast.beamY,
        radius: rigging.ballast.radius,
      });
      if (ballastDistance < nearest.distance) {
        nearest = { distance: ballastDistance, type: "ballast" };
      }

      if (!Number.isFinite(nearest.distance)) break;
      const endPoint = {
        x: origin.x + direction.x * nearest.distance,
        y: origin.y + direction.y * nearest.distance,
      };
      path.push({ start: origin, end: endPoint });
      if (nearest.type === "lock") {
        hitLock = nearest.lock.id;
        break;
      }
      if (nearest.type === "ballast") {
        blocked = true;
        break;
      }
      if (nearest.type !== "mirror") break;
      origin = {
        x: nearest.point.x + direction.x * 0.5,
        y: nearest.point.y + direction.y * 0.5,
      };
      angle = reflectAngle(angle, nearest.mirror.angle);
      ignoredMirrorId = nearest.mirror.id;
    }

    return { ...ray, path, hitLock, blocked };
  });
}

export function getLockLines(locks, rays) {
  return Object.fromEntries(locks.map((lock) => [
    lock.id,
    rays.filter((ray) => ray.hitLock === lock.id).map((ray) => ray.index),
  ]));
}

export function reflectAngle(incomingAngle, panelAngle) {
  return 2 * panelAngle - incomingAngle;
}

export function rayPoint(origin, angle, distance) {
  return {
    x: origin.x + Math.cos(angle) * distance,
    y: origin.y + Math.sin(angle) * distance,
  };
}

export function drawSpectrum(context, rigging, time, rays = traceSpectrum(rigging)) {
  context.save();
  context.globalCompositeOperation = "screen";
  context.lineCap = "round";
  context.strokeStyle = "#fff1bd";
  context.globalAlpha = 0.75;
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(rigging.source.x + 22, rigging.source.y);
  context.lineTo(rigging.prism.x, rigging.prism.y);
  context.stroke();

  for (const ray of rays) {
    const shimmer = 0.78 + Math.sin(time * 4 + ray.index) * 0.1;
    context.globalAlpha = shimmer;
    context.strokeStyle = ray.color;
    context.lineWidth = 2.4;
    context.shadowColor = ray.color;
    context.shadowBlur = 9;
    for (const segment of ray.path) {
      context.beginPath();
      context.moveTo(segment.start.x, segment.start.y);
      context.lineTo(segment.end.x, segment.end.y);
      context.stroke();
    }
  }
  context.restore();
}

export function drawLightSource(context, source, time) {
  const pulse = 0.84 + Math.sin(time * 2.4) * 0.08;
  const glow = context.createRadialGradient(source.x, source.y, 3, source.x, source.y, 58);
  glow.addColorStop(0, `rgba(255, 232, 161, ${pulse * 0.48})`);
  glow.addColorStop(1, "rgba(255, 205, 115, 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(source.x, source.y, 58, 0, Math.PI * 2);
  context.fill();

  context.save();
  context.translate(source.x, source.y);
  context.rotate(source.angle);
  context.fillStyle = "#b98e54";
  context.strokeStyle = "#e3c181";
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(-20, -14, 29, 28, 4);
  context.fill();
  context.stroke();
  context.fillStyle = "#ffe5a0";
  context.beginPath();
  context.arc(10, 0, 7, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#493627";
  context.fillRect(-20, -4, 8, 8);
  context.restore();

  context.strokeStyle = "#e8d5a5";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(source.x, source.y + 16);
  context.lineTo(source.x, 431);
  context.stroke();
  context.fillStyle = "#e4c988";
  context.font = "10px Trebuchet MS, sans-serif";
  context.textAlign = "center";
  context.fillText("SUNLAMP", source.x, 452);
}

export function drawPrism(context, prism) {
  const gradient = context.createLinearGradient(prism.x - 20, prism.y - 20, prism.x + 20, prism.y + 20);
  gradient.addColorStop(0, "#a9f3efaa");
  gradient.addColorStop(0.5, "#a8cfdf55");
  gradient.addColorStop(1, "#f5c5ffaa");
  context.fillStyle = gradient;
  context.strokeStyle = "#c8f4e5";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(prism.x, prism.y - 29);
  context.lineTo(prism.x + 25, prism.y + 20);
  context.lineTo(prism.x - 25, prism.y + 20);
  context.closePath();
  context.fill();
  context.stroke();
  context.fillStyle = "#d4e5d6";
  context.font = "9px Trebuchet MS, sans-serif";
  context.textAlign = "center";
  context.fillText("PRISM", prism.x, prism.y + 36);
}
