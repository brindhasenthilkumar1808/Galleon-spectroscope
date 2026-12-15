import { createCanvasEngine, WORLD } from "./engine.js";
import { drawWreck } from "./environment.js";
import { createGameState } from "./state.js";
import { attachInput } from "./input.js";
import { createRigging } from "./rigging.js";
import { drawLightSource, drawPrism, drawSpectrum } from "./optics.js";
import { drawLock } from "./locks.js";
import { drawMirror, drawSwitch } from "./mirrors.js";

const canvas = document.querySelector("#game-canvas");
const state = createGameState();
state.rigging = createRigging(state.level);

function render(context, delta, time) {
  drawWreck(context, time);
  drawSpectrum(context, state.rigging.source, state.rigging.prism, time);
  drawLightSource(context, state.rigging.source, time);
  drawPrism(context, state.rigging.prism);
  for (const lock of state.rigging.locks) {
    drawLock(context, lock, Boolean(state.solvedLocks[lock.id]));
  }
  for (const mirror of state.rigging.mirrors) drawMirror(context, mirror);
  for (const control of state.rigging.switches) drawSwitch(context, control);
  context.fillStyle = "#b8d3c7";
  context.font = "16px Georgia, serif";
  context.textAlign = "center";
  context.fillText(state.message, WORLD.width / 2, WORLD.height / 2);
}

createCanvasEngine(canvas, render);
attachInput(canvas, {
  pointer() {
    state.message = "The rigging will answer when the expedition begins.";
  },
  key(key) {
    if (key === "r") state.message = "The expedition is ready to restart.";
  },
});
