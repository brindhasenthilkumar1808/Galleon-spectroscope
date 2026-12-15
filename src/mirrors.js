export function drawMirror(context, mirror, active = false) {
  context.save();
  context.translate(mirror.x, mirror.y);
  context.rotate(mirror.angle);
  context.shadowColor = active ? "#baf3e7" : "#7ab9b1";
  context.shadowBlur = active ? 16 : 7;
  const reflection = context.createLinearGradient(-34, -4, 34, 4);
  reflection.addColorStop(0, "#467c7e");
  reflection.addColorStop(0.45, "#d4f1dc");
  reflection.addColorStop(1, "#659aa0");
  context.fillStyle = reflection;
  context.strokeStyle = "#dec58d";
  context.lineWidth = 4;
  context.beginPath();
  context.roundRect(-33, -5, 66, 10, 4);
  context.fill();
  context.stroke();
  context.restore();
}

export function toggleSwitch(rigging, switchId) {
  const control = rigging.switches.find((item) => item.id === switchId);
  if (!control) return false;
  control.on = !control.on;

  for (const mirror of rigging.mirrors) {
    if (mirror.switchId === switchId) {
      mirror.angle += MIRROR_STEP;
      mirror.turns = (mirror.turns ?? 0) + 1;
    }
  }
  return true;
}

export function drawSwitch(context, control) {
  context.save();
  context.translate(control.x, control.y);
  context.fillStyle = "#3e3426";
  context.strokeStyle = control.on ? "#e7c77f" : "#a48b61";
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(-37, -17, 74, 34, 7);
  context.fill();
  context.stroke();
  context.fillStyle = control.on ? "#f0d98f" : "#a4a99b";
  context.font = "bold 10px Trebuchet MS, sans-serif";
  context.textAlign = "center";
  context.fillText(`${control.label} ${control.on ? "ON" : "OFF"}`, 0, 4);
  context.restore();
}
export const MIRROR_STEP = Math.PI / 4;

