export function drawOutcome(context, state) {
  const won = state.scene === "won";
  context.save();
  context.fillStyle = "#061722cc";
  context.fillRect(0, 0, 960, 600);
  context.fillStyle = "#102d38";
  context.strokeStyle = won ? "#d6b66e" : "#b66e5e";
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(292, 192, 376, 216, 12);
  context.fill();
  context.stroke();
  context.textAlign = "center";
  context.fillStyle = won ? "#f0d99a" : "#e4a18c";
  context.font = "bold 12px Trebuchet MS, sans-serif";
  context.fillText(won ? "EXPEDITION COMPLETE" : "PRESSURE LOST", 480, 236);
  context.fillStyle = "#e7e5d7";
  context.font = "23px Georgia, serif";
  context.fillText(won ? "The galleon gives up its light." : "The ballast has sealed the beam.", 480, 276);
  context.fillStyle = "#b8c9bd";
  context.font = "12px Trebuchet MS, sans-serif";
  context.fillText(won ? "The absorption lines reveal the element." : "Reset the rig and try a new alignment.", 480, 302);

  const showNext = won && state.level === 1;
  const buttons = showNext
    ? [{ x: 360, label: "REPLAY" }, { x: 500, label: "NEXT ROOM" }]
    : [{ x: 430, label: won ? "PLAY AGAIN" : "RETRY" }];
  for (const button of buttons) {
    context.fillStyle = "#4b402c";
    context.strokeStyle = "#d1b273";
    context.beginPath();
    context.roundRect(button.x, 332, 120, 40, 7);
    context.fill();
    context.stroke();
    context.fillStyle = "#f0dfb8";
    context.font = "bold 10px Trebuchet MS, sans-serif";
    context.fillText(button.label, button.x + 60, 356);
  }
  context.fillStyle = "#a9bcb4";
  context.font = "10px Trebuchet MS, sans-serif";
  context.fillText("R TO RESTART · 1 / 2 TO CHANGE ROOM", 480, 389);
  context.restore();
}

export function outcomeButtonAt(point, state) {
  if (point.y < 328 || point.y > 375) return null;
  if (state.scene === "won" && state.level === 1 && point.x >= 500 && point.x <= 620) return "next";
  if (state.scene === "won" && state.level === 1 && point.x >= 360 && point.x <= 480) return "retry";
  if (point.x >= 430 && point.x <= 550) return "retry";
  return null;
}
