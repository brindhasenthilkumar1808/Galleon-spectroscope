import { getLevel } from "./levels.js";

export function updateBallast(ballast, delta, level) {
  if (level === 2) {
    ballast.surgeTimer = (ballast.surgeTimer ?? 0) + delta;
    if (ballast.surgeTimer >= 4.2) {
      ballast.surgeTimer -= 4.2;
      ballast.direction *= -1;
      ballast.velocity += ballast.direction * 24;
      ballast.surge = 0.6;
    }
  }
  ballast.surge = Math.max(0, (ballast.surge ?? 0) - delta);
  const maxSpeed = getLevel(level).ballastSpeed;
  const acceleration = maxSpeed / ballast.mass;
  ballast.velocity += ballast.direction * acceleration * delta;
  ballast.velocity *= Math.pow(ballast.drag, delta * 60);
  ballast.velocity = Math.max(-maxSpeed, Math.min(maxSpeed, ballast.velocity));
  ballast.x += ballast.velocity * delta;
  if (ballast.x <= 498) {
    ballast.x = 498;
    ballast.direction = 1;
    ballast.velocity = Math.abs(ballast.velocity) * 0.72;
  } else if (ballast.x >= 715) {
    ballast.x = 715;
    ballast.direction = -1;
    ballast.velocity = -Math.abs(ballast.velocity) * 0.72;
  }
}

export function ballastOverlaps(ballast, point, radius = 0) {
  const dx = ballast.x - point.x;
  const dy = ballast.beamY - point.y;
  const combinedRadius = ballast.radius + radius;
  return dx * dx + dy * dy <= combinedRadius * combinedRadius;
}

export function kickBallast(ballast) {
  ballast.direction *= -1;
  ballast.velocity += ballast.direction * 36;
  return ballast.direction;
}

export function drawBallast(context, ballast, time) {
  context.save();
  context.translate(ballast.x, ballast.y + Math.sin(time * 1.4) * 1.5);
  if (ballast.surge > 0) {
    context.shadowColor = "#ff7352";
    context.shadowBlur = 18 * (ballast.surge / 0.6);
  }
  context.fillStyle = "#1c1b19";
  context.strokeStyle = "#957950";
  context.lineWidth = 3;
  context.beginPath();
  context.roundRect(-45, -20, 90, 34, 8);
  context.fill();
  context.stroke();
  context.fillStyle = "#564a39";
  context.fillRect(-18, -38, 42, 18);
  context.fillStyle = "#242a2a";
  context.beginPath();
  context.roundRect(2, -44, 44, 13, 6);
  context.fill();
  context.fillStyle = "#c8a05f";
  context.beginPath();
  context.arc(-28, 17, 12, 0, Math.PI * 2);
  context.arc(28, 17, 12, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#332b20";
  context.lineWidth = 4;
  context.beginPath();
  context.arc(-28, 17, 5, 0, Math.PI * 2);
  context.arc(28, 17, 5, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = "#c8ad75";
  context.font = "9px Trebuchet MS, sans-serif";
  context.textAlign = "center";
  context.fillText("BALLAST", 0, -2);
  context.restore();
}
