// What the text of an SVG says, with no page and no DOM: how it is read, what stands before the drawing, how large it is, and what in a style goes outside.

/** Why a file is not taken. */
export type Why = 'empty' | 'file' | 'packed' | 'broken' | 'other' | 'grow' | 'entity' | 'many' | 'unseen' | 'size';
export class Refused extends Error { why: Why; constructor(why: Why) { super(why); this.why = why; } }

/** The largest file, in bytes, and the longest text after its short names are written out. */
export const MOST_FILE = 15_000_000, MOST_TEXT = 20_000_000;
/** The most elements in a file, and the most that are drawn when each copy counts. */
export const MOST_ELEMENTS = 50_000, MOST_DRAWN = 200_000;
/** The largest picture: each side, and all its dots. */
export const MOST_SIDE = 8192, MOST_AREA = 32_000_000;

/** The bytes as text, by the mark at the start or the line `<?xml ... encoding=...?>`. */
export function decode(bytes: Uint8Array): string {
  if (!bytes.length) throw new Refused('empty');
  if (bytes.length > MOST_FILE) throw new Refused('file');
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) throw new Refused('packed');
  let label = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8';
  if (label === 'utf-8') label = /^[^>]*?encoding\s*=\s*["']([\w.-]+)["']/.exec(new TextDecoder('latin1').decode(bytes.subarray(0, 200)))?.[1] ?? label;
  try { return new TextDecoder(label).decode(bytes); } catch { return new TextDecoder().decode(bytes); }
}

/** The text with no DOCTYPE, with each short name of it written out. A short name that holds another one, or lies outside, is refused: that is how a small file grows without end.
    `outside`: how many addresses the part before the drawing named. */
export function prolog(text: string): { text: string; outside: number } {
  let at = 0, outside = 0;
  const skip = /\s+|<!--[\s\S]*?-->|<\?[\s\S]*?\?>/y;
  for (skip.lastIndex = 0; skip.test(text); at = skip.lastIndex) if (text.startsWith('<?xml-stylesheet', at)) outside++;
  if (!text.startsWith('<!DOCTYPE', at)) return { text, outside };
  // to the > that ends it: a [ ] may hold more of them, and so may a text in quotes or a comment
  const token = /<!--[\s\S]*?-->|"[^"]*"|'[^']*'|[[\]>]/g;
  token.lastIndex = at + 9;
  let end = -1, depth = 0;
  for (let m; end < 0 && (m = token.exec(text));) if (m[0] === '[') depth++; else if (m[0] === ']') depth--; else if (m[0] === '>' && depth <= 0) end = token.lastIndex;
  if (end < 0) throw new Refused('broken');
  const type = text.slice(at, end).replace(/<!--[\s\S]*?-->/g, ''), names = new Map<string, string>(), far = new Set<string>();
  for (const m of type.matchAll(/<!ENTITY\s+(%\s+)?([^\s"']+)\s+(?:(SYSTEM|PUBLIC)\b[^>]*|"([^"]*)"|'([^']*)')\s*>/g)) {
    if (m[3]) { far.add(m[2]!); outside++; }
    else if (!m[1] && !names.has(m[2]!)) names.set(m[2]!, m[4] ?? m[5]!);
  }
  let long = text.length - (end - at);
  const rest = text.slice(end).replace(/&([^\s&;<#]+);/g, (all, name: string) => {
    if (far.has(name)) throw new Refused('entity');
    const is = names.get(name);
    if (is === undefined) return all;
    if (/[&<]/.test(is)) throw new Refused('grow');
    if ((long += is.length - all.length) > MOST_TEXT) throw new Refused('grow');
    return is;
  });
  return { text: text.slice(0, at) + rest, outside };
}

const UNITS: Record<string, number> = { '': 1, px: 1, pt: 4 / 3, pc: 16, in: 96, cm: 96 / 2.54, mm: 96 / 25.4, q: 96 / 101.6, em: 16, rem: 16, ex: 8 };
export interface Length { dots: number; unit: string }
/** A width or a height as dots, at 96 for an inch. Null: it says none, or a share of what is round it, which a file alone does not have. */
export function length(value: string | null): Length | null {
  const m = /^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([a-z]*)\s*$/i.exec(value ?? '');
  if (!m) return null;
  const unit = m[2]!.toLowerCase(), by = UNITS[unit], dots = Number(m[1]) * by!;
  if (by === undefined) return null;
  if (!(dots > 0)) return null;
  if (!Number.isFinite(dots) || dots > 1e9) throw new Refused('size');
  return { dots, unit: unit === 'px' ? '' : unit };
}
export type Box = [x: number, y: number, width: number, height: number];
export function viewBox(value: string | null): Box | null {
  const n = (value ?? '').trim().split(/[\s,]+/).map(Number);
  return n.length === 4 && n.every(v => Number.isFinite(v) && Math.abs(v) < 1e9) && n[2]! > 0 && n[3]! > 0 ? n as Box : null;
}
export interface Size { width: number; height: number; box: Box; from: 'file' | 'box' | 'drawing'; unit: string }
/** How large the file says it is, and what of it is seen. Null: it says neither, so what is drawn has to be measured. */
export function sizeOf(width: string | null, height: string | null, box: string | null): Size | null {
  const w = length(width), h = length(height), b = viewBox(box), unit = w?.unit || h?.unit || '';
  if (w && h) return { width: w.dots, height: h.dots, box: b ?? [0, 0, w.dots, h.dots], from: 'file', unit };
  if (!b) return null;
  if (w) return { width: w.dots, height: w.dots * b[3] / b[2], box: b, from: 'file', unit };
  if (h) return { width: h.dots * b[2] / b[3], height: h.dots, box: b, from: 'file', unit };
  return { width: b[2], height: b[3], box: b, from: 'box', unit: '' };
}
/** The dots of a picture that is `wide` dots wide, of a drawing of this shape: whole numbers, inside what a browser draws. */
export function dots(shape: { width: number; height: number }, wide: number): [number, number] {
  const ratio = shape.height / shape.width, most = Math.min(MOST_SIDE, MOST_SIDE / ratio, Math.sqrt(MOST_AREA / ratio));
  const width = Math.max(1, Math.floor(Math.min(most, Math.max(1, Math.round(wide) || 1))));
  return [width, Math.max(1, Math.min(MOST_SIDE, Math.round(width * ratio)))];
}
/** The width that a picture has when the person gives none: that of the file, or 4096 dots on its longest side when no browser draws that. */
export function ownWidth(shape: { width: number; height: number }): number {
  const { width, height } = shape, fits = width <= MOST_SIDE && height <= MOST_SIDE && width * height <= MOST_AREA;
  return dots(shape, fits ? width : width * 4096 / Math.max(width, height))[0];
}

const plain = (css: string) => css.replace(/\\(?:([0-9a-f]{1,6})\s?|(.))/gis, (_, hex: string, one: string) => hex ? String.fromCodePoint(Math.min(0x10ffff, parseInt(hex, 16)) || 0xfffd) : one);
const GOES = /url\s*\(|@import|image-set\s*\(|\bsrc\s*\(/i;
/** A style with no address outside the file: only `#name` in the file, and a picture or a font that is written into it. `outside`: how many it had. */
export function scrubCss(css: string): { css: string; outside: number } {
  let text = css.replace(/\/\*[\s\S]*?(\*\/|$)/g, ' '), outside = 0;
  // a name written with \ can hide one of these words: such a style goes as a whole
  if (text.includes('\\') && GOES.test(plain(text))) return { css: '', outside: 1 };
  text = text.replace(/@import\b(?:"[^"]*"|'[^']*'|[^;"'])*;?/gi, () => (outside++, ''))
    .replace(/url\s*\(\s*(?:"([^"]*)"|'([^']*)'|([^)"']*))\s*\)/gi, (all, a: string | undefined, b: string | undefined, c: string | undefined) => {
      const to = (a ?? b ?? c ?? '').trim();
      return to.startsWith('#') || /^data:(image\/(png|jpe?g|gif|webp)|font\/|application\/(x-)?font)/i.test(to) ? all : (outside++, 'url(#none)');
    });
  // what is left of url( is not closed, and the two other words name a picture by its text
  return /image-set\s*\(|\bsrc\s*\(|@import|url\s*\((?!\s*["']?\s*(#|data:))/i.test(text) ? { css: '', outside: outside + 1 } : { css: text, outside };
}
/** The families that a style asks for, and those that the file brings with it. */
export function families(css: string): { asked: string[]; brought: string[] } {
  const faces = css.match(/@font-face\s*\{[^}]*\}/gi) ?? [], brought = faces.filter(f => /url\(\s*["']?data:/i.test(f)).flatMap(f => names(/font-family\s*:\s*([^;}]+)/i.exec(f)?.[1] ?? ''));
  const rest = css.replace(/@font-face\s*\{[^}]*\}/gi, '');
  return { asked: [...rest.matchAll(/(?<![\w-])font-family\s*:\s*([^;}]+)/gi)].flatMap(m => names(m[1]!)), brought };
}
/** The names of one list `font-family`. */
export const names = (list: string): string[] => list.replace(/!\s*important/i, '').split(',').map(n => n.trim().replace(/^(["'])(.*)\1$/, '$2').trim()).filter(n => n && !/^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[\w-]+|math|emoji|fangsong|inherit|initial|unset|revert)$/i.test(n));
