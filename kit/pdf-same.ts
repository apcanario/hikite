// Do two pictures of the same size show the same page? No page in here, so a unit test can run it.
export interface Dots { data: Uint8ClampedArray; width: number; height: number }
/** The picture is cut into 64 by 64 cells, and the worst eight count: the mean of a page says nothing of one line of words. */
const CELLS = 64, WORST = 8, FAR = 20;
/** How far the dots of a picture are from each other. 0: it is blank. */
const range = ({ data }: Dots): number => { let low = 255, high = 0; for (let i = 0; i < data.length; i++) if (i % 4 < 3) { const v = data[i]!; if (v < low) low = v; if (v > high) high = v; } return high - low; };
/** How far `a` is from `b` in each cell. Two engines round in their own way, and a hard edge can stand one dot away: so a dot counts by how far it lies outside all that stands there in `b`, one dot around. */
function off(a: Dots, b: Dots, sums: Float64Array): void {
  const { width, height } = a, many = new Uint32Array(sums.length), own = new Float64Array(sums.length);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4, cell = Math.floor(y * CELLS / height) * CELLS + Math.floor(x * CELLS / width);
    for (let c = 0; c < 3; c++) {
      const is = a.data[i + c]!;
      let low = 255, high = 0;
      for (let v = y ? y - 1 : 0; v <= y + 1 && v < height; v++) for (let u = x ? x - 1 : 0; u <= x + 1 && u < width; u++) { const n = b.data[(v * width + u) * 4 + c]!; if (n < low) low = n; if (n > high) high = n; }
      own[cell]! += is < low ? low - is : is > high ? is - high : 0; many[cell]!++;
    }
  }
  for (let i = 0; i < sums.length; i++) if (many[i]) sums[i] = Math.max(sums[i]!, own[i]! / many[i]!);
}
/** `far`: how far the colours may be apart. A page that had something must not be blank. */
export function isSame(must: Dots, is: Dots, far = FAR): boolean {
  if (must.width !== is.width || must.height !== is.height) return false;
  if (range(must) > 8 && range(is) < range(must) / 4) return false;
  const cells = new Float64Array(CELLS * CELLS);
  off(must, is, cells); off(is, must, cells);
  return cells.sort().slice(-WORST).reduce((n, v) => n + v, 0) / WORST <= far;
}
