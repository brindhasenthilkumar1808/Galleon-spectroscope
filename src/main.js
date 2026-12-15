const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const hint = document.querySelector("#canvas-hint");

if (!context) {
  throw new Error("This browser does not support the canvas renderer.");
}

function draw() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.round(bounds.width * pixelRatio));
  const height = Math.max(1, Math.round(bounds.height * pixelRatio));

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, bounds.width, bounds.height);
  context.fillStyle = "#0a2939";
  context.fillRect(0, 0, bounds.width, bounds.height);
  context.fillStyle = "#b8d3c7";
  context.font = "16px Georgia, serif";
  context.textAlign = "center";
  context.fillText("The galleon sleeps below.", bounds.width / 2, bounds.height / 2);
}

new ResizeObserver(draw).observe(canvas);
hint.textContent = "The wreck is waiting in the dark…";
draw();
