import { createCanvasEngine } from "./engine.js";
import { drawWreck } from "./environment.js";
import { createGameState, resetLevel, showOutcome } from "./state.js";
import { attachInput } from "./input.js";
import { createRigging } from "./rigging.js";
import { drawLightSource, drawPrism, drawSpectrum, getLockLines, traceSpectrum } from "./optics.js";
import { drawLock, matchesAbsorptionLines } from "./locks.js";
import { drawMirror, drawSwitch, toggleSwitch } from "./mirrors.js";
import { getLevel } from "./levels.js";
import { drawTutorial, TUTORIAL_STEPS } from "./tutorial.js";
import { drawBallast, kickBallast, updateBallast } from "./ballast.js";
import { createAudio } from "./audio.js";
import { drawParticles, spawnBurst, updateParticles } from "./effects.js";
import { drawOutcome, outcomeButtonAt } from "./outcome.js";
import { getEducationalFeedback } from "./education.js";

const canvas = document.querySelector("#game-canvas");
const state = createGameState();
state.particles = [];
const audio = createAudio();
const levelNumber = document.querySelector("#level-number");
const objectiveText = document.querySelector("#objective-text");
const timerValue = document.querySelector("#timer-value");
const lockStatus = document.querySelector("#lock-status");
const statusMessage = document.querySelector("#status-message");
const educationNote = document.querySelector("#education-note");
const spectralIndicators = [...document.querySelectorAll("[data-band]")];

function startLevel(level) {
  resetLevel(state, level);
  state.rigging = createRigging(state.level);
  state.tutorialStep = state.level === 1 ? 0 : TUTORIAL_STEPS.length;
  state.particles.length = 0;
  state.ballastCycles = 0;
  levelNumber.textContent = String(state.level).padStart(2, "0");
  objectiveText.textContent = getLevel(state.level).objective;
}

startLevel(1);

function render(context, delta, time) {
  updateBallast(state.rigging.ballast, delta, state.level);
  updateParticles(state.particles, delta);
  drawWreck(context, time);
  const rays = traceSpectrum(state.rigging);
  const lockLines = getLockLines(state.rigging.locks, rays);
  educationNote.textContent = getEducationalFeedback(state, rays, lockLines);
  if (state.scene === "playing") state.elapsed += delta;
  const remaining = Math.max(0, getLevel(state.level).duration - state.elapsed);
  if (state.scene === "playing" && remaining === 0) showOutcome(state, "lost");
  timerValue.textContent = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(Math.floor(remaining % 60)).padStart(2, "0")}`;
  const illuminated = new Set(rays.filter((ray) => ray.hitLock).map((ray) => ray.index));
  for (const indicator of spectralIndicators) {
    indicator.classList.toggle("active", illuminated.has(Number(indicator.dataset.band)));
  }
  const openCount = Object.values(state.solvedLocks).filter(Boolean).length;
  lockStatus.textContent = `${openCount} / ${state.rigging.locks.length} elemental locks aligned`;
  statusMessage.textContent = state.message;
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
    showOutcome(state, "won");
  }
  drawBallast(context, state.rigging.ballast, time);
  for (const mirror of state.rigging.mirrors) drawMirror(context, mirror);
  for (const control of state.rigging.switches) drawSwitch(context, control);
  drawParticles(context, state.particles);
  if (state.level === 1 && state.tutorialStep < TUTORIAL_STEPS.length) {
    drawTutorial(context, state.tutorialStep);
  }
  if (state.scene === "won" || state.scene === "lost") drawOutcome(context, state);
}

createCanvasEngine(canvas, render);
attachInput(canvas, {
  pointer(point) {
    audio.start();
    if (state.scene === "won" || state.scene === "lost") {
      const action = outcomeButtonAt(point, state);
      if (action === "next") startLevel(2);
      else if (action === "retry") startLevel(state.level);
      return;
    }
    if (state.level === 1 && point.x < 370 && point.y >= 110 && point.y <= 240
      && state.tutorialStep < TUTORIAL_STEPS.length) {
      state.tutorialStep += 1;
      state.message = "Lesson noted. Follow the light.";
      return;
    }
    const control = state.rigging.switches.find((item) =>
      Math.abs(point.x - item.x) < 44 && Math.abs(point.y - item.y) < 24,
    );
    if (control && toggleSwitch(state.rigging, control.id)) {
      audio.click();
      spawnBurst(state.particles, control.x, control.y, "#e7c77f");
      state.message = `${control.label} toggled — connected mirror rotated exactly 45°.`;
      return;
    }
    if (Math.abs(point.x - state.rigging.ballast.x) < 52 && Math.abs(point.y - state.rigging.ballast.y) < 35) {
      audio.click();
      const direction = kickBallast(state.rigging.ballast);
      state.ballastCycles = (state.ballastCycles ?? 0) + 1;
      state.message = direction > 0 ? "Ballast pushed to starboard." : "Ballast pushed to port.";
      return;
    }
    state.message = "Click a brass switch to rotate its mirror.";
  },
  key(key) {
    audio.start();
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
