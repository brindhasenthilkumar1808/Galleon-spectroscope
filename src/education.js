import { matchesAbsorptionLines } from "./locks.js";

export function getEducationalFeedback(state, rays, lockLines) {
  if (state.scene === "won") {
    const elements = state.rigging.locks.map((lock) => lock.element).join(" and ");
    return `Element identified: ${elements}. Each lock matched its unique absorption-line fingerprint.`;
  }
  if (rays.some((ray) => ray.blocked)) {
    return "The moving cannon blocks the beam. Cycle its ballast, then read the surviving bands again.";
  }
  const matchedLock = state.rigging.locks.find((lock) =>
    matchesAbsorptionLines(lock.lines, lockLines[lock.id] ?? []),
  );
  if (matchedLock) {
    return `${matchedLock.element} is a match: its absorption pattern is the same set of spectral lines.`;
  }
  if (state.rigging.switches.some((control) => control.on)) {
    return "A mirror turns the ray by reflection. Its angle changes every time a linked switch moves.";
  }
  return "A prism separates wavelengths: long red light bends less than short violet light.";
}
