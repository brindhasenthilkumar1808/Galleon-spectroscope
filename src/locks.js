export function matchesAbsorptionLines(requiredLines, observedLines) {
  if (requiredLines.length !== observedLines.length) return false;
  const required = new Set(requiredLines);
  const observed = new Set(observedLines);
  return required.size === observed.size && observed.size === observedLines.length
    && observedLines.every((line) => required.has(line));
}

export function identifyElement(lines, locks) {
  return locks.find((lock) => matchesAbsorptionLines(lock.lines, lines))?.element ?? null;
}

export function getAbsorptionMask(requiredLines, illuminatedLines) {
  const illuminated = new Set(illuminatedLines);
  return requiredLines.filter((line) => illuminated.has(line));
}

export function validateLockPatterns(locks, illuminatedByLock) {
  return Object.fromEntries(locks.map((lock) => [
    lock.id,
    matchesAbsorptionLines(lock.lines, illuminatedByLock[lock.id] ?? []),
  ]));
}

export function drawLock(context, lock, open = false, illuminated = []) {
  const width = 112;
  const height = 68;
  context.save();
  context.translate(lock.x, lock.y);
  context.shadowColor = open ? lock.color : "#0008";
  context.shadowBlur = open ? 22 : 4;
  context.fillStyle = open ? "#17392f" : "#182c30";
  context.strokeStyle = open ? lock.color : "#a18a62";
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(-width / 2, -height / 2, width, height, 7);
  context.fill();
  context.stroke();
  context.shadowBlur = 0;

  context.fillStyle = open ? "#f5e1ad" : "#d5c9a9";
  context.font = "bold 11px Trebuchet MS, sans-serif";
  context.textAlign = "center";
  context.fillText(open ? `${lock.element} · OPEN` : lock.element, 0, -13);

  const spacing = 15;
  const first = -((lock.lines.length - 1) * spacing) / 2;
  lock.lines.forEach((line, index) => {
    const active = illuminated.includes(line);
    context.strokeStyle = active ? lock.color : "#617276";
    context.lineWidth = active ? 3 : 2;
    context.shadowColor = lock.color;
    context.shadowBlur = active ? 8 : 0;
    context.beginPath();
    context.moveTo(first + index * spacing, 1);
    context.lineTo(first + index * spacing, active ? 18 : 13);
    context.stroke();
  });
  context.restore();
}
