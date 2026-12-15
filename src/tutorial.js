export const TUTORIAL_STEPS = Object.freeze([
  {
    title: "01 · SPLIT THE SUN",
    body: "White light holds six colors. The prism fans them into separate wavelength bands.",
  },
  {
    title: "02 · TURN THE RIG",
    body: "Click a brass switch. Every press turns its mirror exactly 45 degrees.",
  },
  {
    title: "03 · READ THE LOCK",
    body: "Match the lock's three bright absorption lines to the same colors in its key.",
  },
]);

export function drawTutorial(context, step) {
  const item = TUTORIAL_STEPS[step];
  if (!item) return;
  context.save();
  context.fillStyle = "#071d26eF";
  context.strokeStyle = "#c9a76b";
  context.lineWidth = 1;
  context.beginPath();
  context.roundRect(75, 120, 278, 112, 8);
  context.fill();
  context.stroke();
  context.textAlign = "left";
  context.fillStyle = "#e5c27e";
  context.font = "bold 11px Trebuchet MS, sans-serif";
  context.fillText(item.title, 91, 145);
  context.fillStyle = "#d4ded2";
  context.font = "12px Trebuchet MS, sans-serif";
  const words = item.body.split(" ");
  let line = "";
  let y = 168;
  for (const word of words) {
    const next = `${line}${word} `;
    if (context.measureText(next).width > 245) {
      context.fillText(line, 91, y);
      line = `${word} `;
      y += 17;
    } else {
      line = next;
    }
  }
  context.fillText(line, 91, y);
  context.fillStyle = "#a9c1b6";
  context.font = "10px Trebuchet MS, sans-serif";
  context.fillText("CLICK HERE OR PRESS ENTER  ›", 91, 216);
  context.restore();
}
