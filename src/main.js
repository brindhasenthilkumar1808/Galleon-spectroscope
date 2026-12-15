import { createCanvasEngine, WORLD } from "./engine.js";
import { drawWreck } from "./environment.js";
import { createGameState } from "./state.js";
import { attachInput } from "./input.js";
import { createRigging } from "./rigging.js";
import { drawLightSource, drawPrism, drawSpectrum } from "./optics.js";
import { drawLock } from "./locks.js";
import { drawMirror, drawSwitch, toggleSwitch } from "./mirrors.js";
import { getLevel } from "./levels.js";
import { drawTutorial, TUTORIAL_STEPS } from "./tutorial.js";
import { drawBallast, kickBallast, updateBallast } from "./ballast.js";

const canvas = document.querySelector("#game-canvas");
const state = createGameState();
state.rigging = createRigging(state.level);
document.querySelector("#level-number").textContent = String(state.level).padStart(2, "0");
document.querySelector("#objective-text").textContent = getLevel(state.level).objective;

function render(context, delta, time) {
  updateBallast(state.rigging.ballast, delta, state.level);
  drawWreck(context, time);
  drawSpectrum(context, state.rigging.source, state.rigging.prism, time);
  drawLightSource(context, state.rigging.source, time);
  drawPrism(context, state.rigging.prism);
  for (const lock of state.rigging.locks) {
    drawLock(context, lock, Boolean(state.solvedLocks[lock.id]));
  }
  for (const mirror of state.rigging.mirrors) drawMirror(context, mirror);
  for (const control of state.rigging.switches) drawSwitch(context, control);
  drawBallast(context, state.rigging.ballast, time);
  if (state.level === 1 && state.tutorialStep < TUTORIAL_STEPS.length) {
    drawTutorial(context, state.tutorialStep);
  }
  context.fillStyle = "#b8d3c7";
  context.font = "16px Georgia, serif";
  context.textAlign = "center";
  context.fillText(state.message, WORLD.width / 2, WORLD.height / 2);
}

createCanvasEngine(canvas, render);
attachInput(canvas, {
  pointer(point) {
    if (state.level === 1 && point.x < 370 && point.y >= 110 && point.y <= 240
      && state.tutorialStep < TUTORIAL_STEPS.length) {
      state.tutorialStep += 1;
      state.message = "Lesson noted. Follow the light.";
      return;
    }
    if (Math.abs(point.x - state.rigging.ballast.x) < 52 && Math.abs(point.y - 452) < 35) {
      const direction = kickBallast(state.rigging.ballast);
      state.ballastCycles = (state.ballastCycles ?? 0) + 1;
      state.message = direction > 0 ? "Ballast pushed to starboard." : "Ballast pushed to port.";
      return;
    }
    const control = state.rigging.switches.find((item) =>
      Math.abs(point.x - item.x) < 44 && Math.abs(point.y - item.y) < 24,
    );
    if (control && toggleSwitch(state.rigging, control.id)) {
      state.message = `${control.label} toggled — connected mirror rotated exactly 45°.`;
      return;
    }
    state.message = "Click a brass switch to rotate its mirror.";
  },
  key(key) {
    if ((key === "enter" || key === " ") && state.level === 1
      && state.tutorialStep < TUTORIAL_STEPS.length) {
      state.tutorialStep += 1;
      return;
    }
    if (key === "r") state.message = "The expedition is ready to restart.";
  },
});
