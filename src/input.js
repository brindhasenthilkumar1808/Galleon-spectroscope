import { WORLD } from "./engine.js";

export function attachInput(canvas, handlers) {
  function onPointerDown(event) {
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(bounds.width / WORLD.width, bounds.height / WORLD.height);
    const offsetX = (bounds.width - WORLD.width * scale) / 2;
    const offsetY = (bounds.height - WORLD.height * scale) / 2;
    handlers.pointer({
      x: (event.clientX - bounds.left - offsetX) / scale,
      y: (event.clientY - bounds.top - offsetY) / scale,
      button: event.button,
    });
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    handlers.key(event.key.toLowerCase());
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("keydown", onKeyDown);

  return () => {
    canvas.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("keydown", onKeyDown);
  };
}
