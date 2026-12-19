export function nearestTouchDot(dots, transform, bounds, clientX, clientY) {
  let nearest = null;
  let distance = 18;
  for (const dot of dots) {
    const [x, y] = transform.apply(dot.point);
    const screenX = bounds.left + x * bounds.width / 960;
    const screenY = bounds.top + y * bounds.height / 600;
    if (screenX < bounds.left || screenX > bounds.right || screenY < bounds.top || screenY > bounds.bottom) continue;
    const candidate = Math.hypot(screenX - clientX, screenY - clientY);
    if (candidate <= distance) {
      nearest = dot;
      distance = candidate;
    }
  }
  return nearest;
}
