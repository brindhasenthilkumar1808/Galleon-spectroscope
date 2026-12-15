export const WORLD = Object.freeze({ width: 960, height: 600 });

export function createCanvasEngine(canvas, render) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser does not support the canvas renderer.");

  let frame = 0;
  let previousTime = 0;
  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
  }

  function loop(now) {
    const delta = previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 0;
    previousTime = now;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    const scale = Math.min(width / WORLD.width, height / WORLD.height);
    const offsetX = (width - WORLD.width * scale) / 2;
    const offsetY = (height - WORLD.height * scale) / 2;
    context.translate(offsetX, offsetY);
    context.scale(scale, scale);
    render(context, delta, now / 1000);
    frame = requestAnimationFrame(loop);
  }

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  frame = requestAnimationFrame(loop);

  return {
    context,
    stop() {
      cancelAnimationFrame(frame);
      observer.disconnect();
    },
  };
}
