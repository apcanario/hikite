// From the pieces of text of a page, each with its place, to blocks of lines in the order that a person reads them. No page and no engine in here.

/** A piece of text as it stands on the page as one sees it: `x` and `y` are the start of its base line, y downward, in points. `a`: the way it runs, in quarter turns. `r`: right to left. */
export interface Item { s: string; x: number; y: number; w: number; h: number; a: number; r: boolean; f: string }
/** A piece as pdf.js gives it. */
export interface Piece { str?: string; dir?: string; width: number; transform: number[]; fontName: string }
/** A piece as one sees it: the turn of the page, which `view` has, is in it. */
export function placed({ str, dir, width, transform, fontName }: Piece, view: number[]): Item {
  const [a, b, c, d, e, f] = transform as [number, number, number, number, number, number], [p, q, r, s, t, u] = view as [number, number, number, number, number, number];
  const dx = p * a + r * b, dy = q * a + s * b;
  return { s: str ?? '', x: p * e + r * f + t, y: q * e + s * f + u, w: width, h: Math.hypot(p * c + r * d, q * c + s * d) || 1, a: Math.round(Math.atan2(dy, dx) / (Math.PI / 2)) & 3, r: dir === 'rtl', f: fontName };
}
/** A block of a page. Its lines end where the PDF ends them on purpose. */
export interface Block { lines: string[]; rtl: boolean }

/** A sign that is kept for one that the file does not say. */
export const UNKNOWN = '�';
const DOTS: Record<string, string> = { '\uf0b7': '•', '\uf0a7': '▪', '\uf0d8': '➢', '\uf0fc': '✓' };
/** One letter for a sign of two or three (ﬁ), no sign that only a program reads. */
export const clean = (s: string): string => s.replace(/[\ufb00-\ufb06]/g, c => c.normalize('NFKC'))
  .replace(/[\t\n\r\u2028\u2029]+/g, ' ').replace(/[\p{Cc}\p{Cs}\ufffe\uffff]/gu, '')
  .replace(/\p{Co}/gu, c => DOTS[c] ?? UNKNOWN);

/** The pieces of a page that can be read, cleaned. A font whose pieces hold control codes has no table of Unicode: its "letters" are numbers of drawings, so none of them is kept. */
export function readable(items: Item[], bad: ReadonlySet<string>): Item[] {
  const seen = new Map<string, Item>(), out: Item[] = [];
  for (const item of items) {
    const s = bad.has(item.f) ? '' : clean(item.s);
    if (!s.trim()) continue;
    // bold that is made by writing a word twice, a little beside itself
    const near = Math.max(.5, item.h * .08), x = Math.round(item.x / near), y = Math.round(item.y / near), at = (dx: number, dy: number) => `${item.a}|${x + dx}|${y + dy}|${s}`;
    if ([-1, 0, 1].some(dx => [-1, 0, 1].some(dy => { const was = seen.get(at(dx, dy)); return !!was && Math.abs(was.x - item.x) < near && Math.abs(was.y - item.y) < near; }))) continue;
    seen.set(at(0, 0), item);
    out.push({ ...item, s });
  }
  return out;
}
/** The fonts, by their name, that give control codes: 2 of 100 signs or more. */
export function unmapped(pages: Item[][]): Set<string> {
  const of = new Map<string, [number, number]>();
  for (const page of pages) for (const { s, f } of page) {
    const n = of.get(f) ?? [0, 0];
    n[0] += s.match(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g)?.length ?? 0; n[1] += s.length;
    of.set(f, n);
  }
  return new Set([...of].filter(([, [odd, all]]) => odd && odd >= all * .02).map(([f]) => f));
}

/** A piece of a line, between two wide gaps. */
interface Part { x0: number; x1: number; y: number; h: number; s: string; rtl: boolean }
interface Line extends Part { parts: number }

const RTL = /[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}]/gu, LTR = /(?![\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}])\p{L}/gu;
const count = (s: string, re: RegExp) => s.match(re)?.length ?? 0;
const median = (all: number[]) => all.sort((a, b) => a - b)[all.length >> 1] ?? 0;

/** The pieces on one base line, put together. In a line from right to left, pieces that run from left to right (a number, a name) keep their own order. */
function join(parts: { x0: number; x1: number; h: number; s: string; rtl: boolean }[], mirrored: boolean): string {
  parts.sort((a, b) => a.x0 - b.x0);
  if (mirrored) for (let i = 0, j = 0; i < parts.length; i = j + 1) {
    for (j = i; j < parts.length && !parts[j]!.rtl; j++);
    if (j - i > 1) parts.splice(i, j - i, ...parts.slice(i, j).reverse());
  }
  let out = '', last: (typeof parts)[number] | undefined;
  for (const p of parts) {
    const gap = last ? Math.max(p.x0 - last.x1, last.x0 - p.x1) : 0;
    out += (last && gap > p.h * .15 && !out.endsWith(' ') && !p.s.startsWith(' ') ? ' ' : '') + p.s;
    last = p;
  }
  return out.replace(/ +/g, ' ').trim();
}
/** Base lines, and in each the parts that a gap of more than one letter size divides: two columns stand on the same base line. */
function parts(items: Item[], mirrored: boolean): Part[] {
  const rows: Item[][] = [];
  for (const item of [...items].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const row = rows.at(-1), first = row?.[0];
    if (first && item.y - first.y < Math.max(first.h, item.h) * .45) row!.push(item); else rows.push([item]);
  }
  return rows.flatMap(row => {
    const all: { x0: number; x1: number; h: number; s: string; rtl: boolean }[][] = [];
    let end = -Infinity;
    for (const i of row.map(i => ({ x0: i.x, x1: i.x + i.w, h: i.h, s: i.s, rtl: i.r })).sort((a, b) => a.x0 - b.x0)) {
      if (i.x0 - end > i.h) all.push([i]); else all.at(-1)!.push(i);
      end = Math.max(end, i.x1);
    }
    const y = row[0]!.y;
    return all.map(group => ({ x0: Math.min(...group.map(g => g.x0)), x1: Math.max(...group.map(g => g.x1)), h: Math.max(...group.map(g => g.h)), y, rtl: mirrored, s: join(group, mirrored) }));
  });
}

/** Columns: a place where few parts cross, with prose on both sides of it. What crosses (a title, a line over both) divides the page into bands. Returns the runs of parts that are read one after the other. */
function columns(all: Part[], depth = 0): Part[][] {
  if (all.length < 6 || depth > 3) return [all];
  const h = median(all.map(p => p.h)), edges = [...new Set(all.map(p => Math.ceil(p.x1 / 4) * 4))].sort((a, b) => a - b), step = Math.max(1, Math.ceil(edges.length / 200));
  let best: { score: number; left: Part[]; right: Part[]; cross: Part[] } | undefined;
  for (let e = 0; e < edges.length; e += step) {
    const at = edges[e]!, left: Part[] = [], right: Part[] = [], cross: Part[] = [];
    for (const p of all) (p.x1 <= at ? left : p.x0 >= at + h * .5 ? right : cross).push(p);
    if (left.length < 3 || right.length < 3 || cross.length > all.length * .25) continue;
    const wide = (side: Part[]) => median(side.map(p => p.x1 - p.x0));
    // cells of a table and the two sides of a form are narrow: their rows stay rows
    if (wide(left) < h * 8 || wide(right) < h * 8) continue;
    const top = (side: Part[]) => Math.min(...side.map(p => p.y)), foot = (side: Part[]) => Math.max(...side.map(p => p.y));
    if (Math.min(foot(left), foot(right)) - Math.max(top(left), top(right)) < h) continue;
    const score = Math.min(left.length, right.length) - cross.length * 2;
    if (!best || score > best.score) best = { score, left, right, cross };
  }
  if (!best) return [all];
  const { left, right, cross } = best, runs: Part[][] = [];
  let from = -Infinity;
  for (const y of [...[...new Set(cross.map(p => p.y))].sort((a, b) => a - b), Infinity]) {
    const band = (side: Part[]) => side.filter(p => p.y > from && p.y < y);
    for (const side of [band(left), band(right)]) if (side.length) runs.push(...columns(side, depth + 1));
    const over = [...cross, ...left, ...right].filter(p => p.y === y);
    if (over.length) runs.push(over);
    from = y;
  }
  return runs;
}

/** One line for each base line of a run. */
function lines(run: Part[], mirrored: boolean): Line[] {
  const rows = new Map<number, Part[]>();
  for (const p of run) { const row = rows.get(p.y); if (row) row.push(p); else rows.set(p.y, [p]); }
  return [...rows].sort((a, b) => a[0] - b[0]).map(([y, row]) => ({ y, parts: row.length, rtl: mirrored, h: Math.max(...row.map(p => p.h)), x0: Math.min(...row.map(p => p.x0)), x1: Math.max(...row.map(p => p.x1)), s: join(row.map(p => ({ ...p })), mirrored) }));
}

const CUT = /\p{L}[-\u2010]$/u, ENDS = /[.!?:;。！？…]["'”’)\]]*$/u, CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f]/u, MARK = /^(?:[•▪➢✓‣◦·*–—-]|\d{1,3}[.)]|[a-z][)])\s/u;
/** Two lines of one paragraph, as one. A word that was cut at the end of the first is whole again. */
export function glue(a: string, b: string): string {
  if (a.endsWith('\u00ad')) return a.slice(0, -1) + b;
  if (CUT.test(a) && /^\p{Ll}/u.test(b)) return a.slice(0, -1) + b;
  return `${a}${CJK.test(a.slice(-1)) && CJK.test(b[0] ?? '') ? '' : ' '}${b}`;
}

/** The blocks of one page, in the order in which they are read. */
export function blocks(items: Item[]): Block[] {
  const out: Block[] = [], turns = new Map<number, Item[]>();
  for (const i of items) { const all = turns.get(i.a); if (all) all.push(i); else turns.set(i.a, [i]); }
  // the way in which most of the text runs comes first
  for (const [turn, group] of [...turns].sort((a, b) => b[1].length - a[1].length)) {
    // each group is turned until its own letters stand upright
    const [cos, sin] = [[1, 0], [0, 1], [-1, 0], [0, -1]][turn]!, all = group.map(i => ({ ...i, x: i.x * cos! + i.y * sin!, y: i.y * cos! - i.x * sin! }));
    const text = all.map(i => i.s).join(''), mirrored = count(text, RTL) > count(text, LTR);
    // a page from right to left is read as its mirror: right is where a line begins
    if (mirrored) for (const i of all) i.x = -(i.x + i.w);
    let last: Line | undefined, block: Block | undefined;
    for (const run of columns(parts(all, mirrored))) {
      const set = lines(run, mirrored), pitch = median(set.slice(1).map((l, n) => l.y - set[n]!.y));
      for (const [n, line] of set.entries()) {
        const fresh = n === 0 && !!last;
        // the measure is that of the lines of one size: a large title over them is wider than they are
        const same = set.filter(l => Math.abs(l.h - line.h) <= line.h * .15), left = Math.min(...same.map(l => l.x0)), edge = Math.max(...same.map(l => l.x1));
        // a word goes on in the next column
        const over = fresh && (CUT.test(last!.s) || !ENDS.test(last!.s)) && /^\p{Ll}/u.test(line.s);
        let how: 'block' | 'line' | 'word' = 'word';
        if (!block || !last) how = 'block';
        else if (fresh) how = over ? 'word' : 'block';
        else {
          const gap = line.y - last.y, first = line.s.split(' ')[0]!, need = (line.x1 - line.x0) * (first.length + 1) / Math.max(1, line.s.length);
          if (gap > Math.max(line.h, last.h) * 2 || pitch && gap > pitch * 1.35 || Math.abs(line.h - last.h) > last.h * .15 || line.x0 - left > line.h && last.x0 - left < line.h * .5) how = 'block';
          // a short line, on which the next word had room: its end is meant
          else if (last.x1 + need < edge - last.h * .5 && last.x1 - left < (edge - left) * .75 && !CUT.test(last.s) || MARK.test(line.s) || line.parts > 1 || last.parts > 1) how = 'line';
        }
        if (how === 'block') out.push(block = { lines: [line.s], rtl: mirrored });
        else if (how === 'line') block!.lines.push(line.s);
        else block!.lines[block!.lines.length - 1] = glue(block!.lines.at(-1)!, line.s);
        last = line;
      }
    }
  }
  return out;
}
