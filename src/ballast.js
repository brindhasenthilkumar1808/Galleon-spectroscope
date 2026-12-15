import { getLevel } from "./levels.js";

export function updateBallast(ballast, delta, level) {
  const speed = getLevel(level).ballastSpeed;
  ballast.x += ballast.velocity * delta;
  ballast.velocity += ballast.direction * speed * delta * 0.18;
  if (ballast.x <= 498) {
    ballast.x = 498;
    ballast.direction = 1;
    ballast.velocity = Math.abs(ballast.velocity);
  } else if (ballast.x >= 715) {
    ballast.x = 715;
    ballast.direction = -1;
    ballast.velocity = -Math.abs(ballast.velocity);
  }
}

export function drawBallast(context, ballast, time) {
  context.save();
  context.translate(ballast.x, 452 + Math.sin(time * 1.4) * 1.5);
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
