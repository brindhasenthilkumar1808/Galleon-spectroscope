import { createCanvasEngine, WORLD } from "./engine.js";
import { drawWreck } from "./environment.js";
import { createGameState, resetLevel } from "./state.js";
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
const levelNumber = document.querySelector("#level-number");
const objectiveText = document.querySelector("#objective-text");

function startLevel(level) {
  resetLevel(state, level);
  state.rigging = createRigging(state.level);
  state.tutorialStep = state.level === 1 ? 0 : TUTORIAL_STEPS.length;
  levelNumber.textContent = String(state.level).padStart(2, "0");
  objectiveText.textContent = getLevel(state.level).objective;
}

state.rigging = createRigging(state.level);
levelNumber.textContent = String(state.level).padStart(2, "0");
objectiveText.textContent = getLevel(state.level).objective;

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
    if (key === "1" || key === "2") {
      startLevel(Number(key));
      return;
    }
    if ((key === "enter" || key === " ") && state.level === 1
      && state.tutorialStep < TUTORIAL_STEPS.length) {
      state.tutorialStep += 1;
      return;
    }
    if (key === "r") startLevel(state.level);
  },
});
