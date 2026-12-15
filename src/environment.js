import { WORLD } from "./engine.js";

export function drawWreck(context, time = 0) {
  const water = context.createLinearGradient(0, 0, 0, WORLD.height);
  water.addColorStop(0, "#0b3b50");
  water.addColorStop(0.58, "#092b3c");
  water.addColorStop(1, "#071f2b");
  context.fillStyle = water;
  context.fillRect(0, 0, WORLD.width, WORLD.height);

  context.save();
  context.globalAlpha = 0.1;
  context.fillStyle = "#a9dfd0";
  for (let i = 0; i < 6; i += 1) {
    const x = 70 + i * 180 + Math.sin(time * 0.18 + i) * 22;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + 115, 0);
    context.lineTo(x + 245, 380);
    context.lineTo(x + 155, 380);
    context.closePath();
    context.fill();
  }
  context.restore();

  context.fillStyle = "#392b23";
  context.beginPath();
  context.moveTo(0, 455);
  context.lineTo(115, 430);
  context.lineTo(835, 430);
  context.lineTo(960, 455);
  context.lineTo(825, 580);
  context.lineTo(120, 580);
  context.closePath();
  context.fill();

  for (let y = 455; y < 580; y += 24) {
    context.fillStyle = y % 48 ? "#604733" : "#513b2d";
    context.fillRect(40, y, 880, 18);
    context.strokeStyle = "#2b251f";
    context.lineWidth = 2;
    context.strokeRect(40, y, 880, 18);
    for (let x = 60; x < 920; x += 105) {
      context.fillStyle = "#bd9b68";
      context.beginPath();
      context.arc(x + (y % 48), y + 9, 2, 0, Math.PI * 2);
      context.fill();
    }
  }

  context.strokeStyle = "#6e5639";
  context.lineWidth = 9;
  context.beginPath();
  context.moveTo(50, 0);
  context.lineTo(50, 447);
  context.moveTo(910, 0);
  context.lineTo(910, 447);
  context.moveTo(50, 430);
  context.lineTo(910, 430);
  context.stroke();

  context.strokeStyle = "#b5a27e";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(50, 14);
  context.quadraticCurveTo(480, 92 + Math.sin(time * 0.4) * 5, 910, 10);
  context.moveTo(177, 0);
  context.lineTo(216, 428);
  context.moveTo(787, 0);
  context.lineTo(754, 428);
  context.stroke();

  context.fillStyle = "#162b2e";
  context.fillRect(60, 75, 96, 352);
  context.fillRect(804, 82, 96, 345);
  context.fillStyle = "#786044";
  context.fillRect(72, 82, 11, 342);
  context.fillRect(866, 90, 11, 337);

  context.fillStyle = "#c9a665";
  context.font = "11px Trebuchet MS, sans-serif";
  context.textAlign = "left";
  context.fillText("THE WRECK OF THE ASTROLABE", 76, 105);
}
