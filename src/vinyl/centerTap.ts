// Only a shortcut. Read access is checked by the statistics server.
export function countCenterTap(times: number[], now: number,
  disc: Pick<DOMRect, "left" | "top" | "width" | "height">, x: number, y: number) {
  const distance = Math.hypot(x - disc.left - disc.width/2, y - disc.top - disc.height/2);
  if (distance > Math.max(23, disc.width * 0.18)) {
    times.length = 0;
    return false;
  }
  while (times.length && now - times[0] > 4000) times.shift();
  times.push(now);
  if (times.length < 7) return false;
  times.length = 0;
  return true;
}
