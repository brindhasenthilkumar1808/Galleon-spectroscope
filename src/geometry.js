export function pointInRect(point, rect, padding = 0) {
  return point.x >= rect.x - padding && point.x <= rect.x + rect.width + padding
    && point.y >= rect.y - padding && point.y <= rect.y + rect.height + padding;
}

export function distanceSquared(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

export function raySegmentHit(origin, direction, start, end) {
  const sx = end.x - start.x;
  const sy = end.y - start.y;
  const denominator = direction.x * sy - direction.y * sx;
  if (Math.abs(denominator) < 1e-8) return null;

  const dx = start.x - origin.x;
  const dy = start.y - origin.y;
  const rayDistance = (dx * sy - dy * sx) / denominator;
  const segmentPosition = (dx * direction.y - dy * direction.x) / denominator;
  if (rayDistance < 0 || segmentPosition < 0 || segmentPosition > 1) return null;
  return {
    x: origin.x + direction.x * rayDistance,
    y: origin.y + direction.y * rayDistance,
    distance: rayDistance,
    segmentPosition,
  };
}

export function circleIntersectsSegment(circle, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared
    ? Math.max(0, Math.min(1, ((circle.x - start.x) * dx + (circle.y - start.y) * dy) / lengthSquared))
    : 0;
  const nearest = { x: start.x + t * dx, y: start.y + t * dy };
  return distanceSquared(circle, nearest) <= circle.radius * circle.radius;
}
