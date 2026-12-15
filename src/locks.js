export function matchesAbsorptionLines(requiredLines, observedLines) {
  if (requiredLines.length !== observedLines.length) return false;
  const required = new Set(requiredLines);
  return required.size === observedLines.length && observedLines.every((line) => required.has(line));
}

export function identifyElement(lines, locks) {
  return locks.find((lock) => matchesAbsorptionLines(lock.lines, lines))?.element ?? null;
}

export function getAbsorptionMask(requiredLines, illuminatedLines) {
  const illuminated = new Set(illuminatedLines);
  return requiredLines.filter((line) => illuminated.has(line));
}
