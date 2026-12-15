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
    angle: approach + (band.index - 2.5) * 0.045,
  }));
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

export function drawSpectrum(context, source, prism, time) {
  context.save();
  context.globalCompositeOperation = "screen";
  context.lineCap = "round";
  const approach = Math.atan2(prism.y - source.y, prism.x - source.x);
  context.strokeStyle = "#fff1bd";
  context.globalAlpha = 0.75;
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(source.x + Math.cos(approach) * 22, source.y + Math.sin(approach) * 22);
  context.lineTo(prism.x, prism.y);
  context.stroke();

  for (const ray of getDispersedRays(source, prism)) {
    const length = 440;
    const shimmer = 0.78 + Math.sin(time * 4 + ray.index) * 0.1;
    context.globalAlpha = shimmer;
    context.strokeStyle = ray.color;
    context.lineWidth = 2.4;
    context.shadowColor = ray.color;
    context.shadowBlur = 9;
    context.beginPath();
    context.moveTo(ray.origin.x, ray.origin.y);
    context.lineTo(ray.origin.x + Math.cos(ray.angle) * length, ray.origin.y + Math.sin(ray.angle) * length);
    context.stroke();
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
