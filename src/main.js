import { createCanvasEngine, WORLD } from "./engine.js";
import { drawWreck } from "./environment.js";
import { createGameState, resetLevel } from "./state.js";
import { attachInput } from "./input.js";
import { createRigging } from "./rigging.js";
import { drawLightSource, drawPrism, drawSpectrum, getLockLines, traceSpectrum } from "./optics.js";
import { drawLock, matchesAbsorptionLines } from "./locks.js";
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

startLevel(1);

function render(context, delta, time) {
  updateBallast(state.rigging.ballast, delta, state.level);
  drawWreck(context, time);
  const rays = traceSpectrum(state.rigging);
  const lockLines = getLockLines(state.rigging.locks, rays);
  drawSpectrum(context, state.rigging, time, rays);
  drawLightSource(context, state.rigging.source, time);
  drawPrism(context, state.rigging.prism);
  const interlockReleased = state.level === 1 || state.rigging.switches.every((control) => control.on);
  for (const lock of state.rigging.locks) {
    const solved = interlockReleased && matchesAbsorptionLines(lock.lines, lockLines[lock.id]);
    state.solvedLocks[lock.id] = solved;
    drawLock(context, lock, solved, lockLines[lock.id]);
  }
  if (state.scene === "playing" && state.rigging.locks.every((lock) => state.solvedLocks[lock.id])) {
    state.scene = "won";
    state.outcome = "won";
    state.message = "Every elemental lock is open.";
    state.messageTime = Infinity;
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
