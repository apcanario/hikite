// Do two pictures show the same page? No page in here, so a unit test can run it. Each picture is 64 by 64 cells, four numbers for each.
const WORST = 8, FAR = 40;
/** What stands in a picture: how far its cells are from each other. 0: it is blank. */
const range = (a: Uint8ClampedArray): number => { let low = 255, high = 0; for (let i = 0; i < a.length; i++) if (i % 4 < 3) { low = Math.min(low, a[i]!); high = Math.max(high, a[i]!); } return high - low; };
/** How far cell `i` is from the nearest one at that place in `b`: a line may stand one cell away, for two engines round in their own way. */
function off(a: Uint8ClampedArray, b: Uint8ClampedArray, i: number, side: number): number {
  const x = i % side, y = Math.floor(i / side);
  let least = 255;
  for (let v = Math.max(0, y - 1); v <= Math.min(side - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(side - 1, x + 1); u++) {
    const from = i * 4, to = (v * side + u) * 4;
    least = Math.min(least, (Math.abs(a[from]! - b[to]!) + Math.abs(a[from + 1]! - b[to + 1]!) + Math.abs(a[from + 2]! - b[to + 2]!)) / 3);
  }
  return least;
}
/** The mean of a page says nothing of a line of words, so the worst cells count, and a page that had something must not be blank. `far`: how far the colours may be apart. */
export function isSame(must: Uint8ClampedArray, is: Uint8ClampedArray, far = FAR): boolean {
  if (range(must) > 8 && range(is) < range(must) / 4) return false;
  const side = Math.sqrt(must.length / 4), all: number[] = [];
  for (let i = 0; i < side * side; i++) all.push(Math.max(off(must, is, i, side), off(is, must, i, side)));
  return all.sort((a, b) => b - a).slice(0, WORST).reduce((n, v) => n + v, 0) / WORST <= far;
}
