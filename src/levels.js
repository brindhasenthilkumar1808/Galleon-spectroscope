export const LEVELS = Object.freeze({
  1: {
    name: "Tutorial Room",
    objective: "Align the light and unlock COPPER",
    duration: 105,
    ballastSpeed: 26,
    introduction: "The Sable Galleon · Room I",
  },
  2: {
    name: "High-Pressure Finale",
    objective: "Open IRON and SALT before the keel shifts",
    duration: 125,
    ballastSpeed: 45,
    introduction: "The Sable Galleon · Deep Hold",
  },
});

export function getLevel(level) {
  return LEVELS[level] ?? LEVELS[1];
}
