// The new file: what a person filled in goes into a copy of the PDF. No page and no worker here, so a test can call it.
// The fields stay fields: each gets its value and a picture of it (its appearance), so every reader shows the same. What stands beside the fields is drawn on the page.
import type { PDFDict, PDFDocument, PDFObject, PDFRef } from '../../kit/pdf-lib/pdf-lib.esm.min.js';
import type { Face } from './face.ts';
import { SHAPES, type Line } from './lay.ts';

type Lib = typeof import('../../kit/pdf-lib/pdf-lib.esm.min.js');
/** One place of a field. `ref`: its number in the file, as pdf.js says it. wide, high: as its text reads; turn: degrees. */
export interface Place { ref: string; wide: number; high: number; turn: number; colour: number[]; size: number; lines: Line[] }
export type Change =
  | { kind: 'text'; value: string; places: Place[] }
  | { kind: 'choice'; value: string[]; at: number[]; places: Place[] }
  | { kind: 'tick'; on: string | null; places: string[] };
/** What stands on a page beside the fields. x, y: its left upper corner, in points of the page as one sees it. */
export type Mark = { page: number; x: number; y: number } & ({ lines: Line[]; size: number } | { shape: keyof typeof SHAPES; wide: number } | { picture: Uint8Array; wide: number; high: number });
/** views: of each page with marks, how its own points become those that one sees (viewport.transform of pdf.js). */
export interface Plan { changes: Change[]; marks: Mark[]; views: Record<number, number[]> }
/** What the engine says of a file before the work. */
export interface Says { pages: number; locked: boolean; signed: boolean; second: boolean; draws: boolean }

/** A name that nothing on this page has yet. A form that hikite filled in before has its names already, and what is drawn with them stays as it is. */
function free(lib: Lib, node: PDFDict, list: string, name: string): string {
  const all = node.lookup(lib.PDFName.of('Resources')), own = all instanceof lib.PDFDict ? all.lookup(lib.PDFName.of(list)) : null;
  let i = 0, one = name;
  while (own instanceof lib.PDFDict && own.has(lib.PDFName.of(one))) one = `${name}${++i}`;
  return one;
}
const n = (v: number) => String(Math.round(v * 1000) / 1000 || 0);
const refOf = (lib: Lib, id: string) => { const [, number, generation] = id.match(/^(\d+)R(\d*)$/) ?? []; if (!number) throw new Error(`no such place: ${id}`); return lib.PDFRef.of(+number, +(generation || 0)); };

/** Opens it. A PDF that is locked opens too, but its words cannot be read. */
export const open = (lib: Lib, bytes: Uint8Array) => lib.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });

export function says(lib: Lib, doc: PDFDocument): Says {
  if (doc.isEncrypted) return { pages: 0, locked: true, signed: false, second: false, draws: false };
  const { PDFName, PDFDict } = lib, form = doc.catalog.lookup(PDFName.of('AcroForm')), own = form instanceof PDFDict ? form : null;
  let signed = false;
  for (const [, one] of doc.context.enumerateIndirectObjects()) if (one instanceof PDFDict && String(one.get(PDFName.of('FT'))) === '/Sig' && one.lookup(PDFName.of('V'))) signed = true;
  return { pages: doc.getPageCount(), locked: false, signed, second: !!own?.has(PDFName.of('XFA')), draws: String(own?.get(PDFName.of('NeedAppearances'))) === 'true' };
}

/** The typeface in the file, made when all letters are known. */
class Letters {
  readonly ref: PDFRef; private used = new Map<number, string>(); private lib: Lib; private doc: PDFDocument; private face: Face;
  constructor(lib: Lib, doc: PDFDocument, face: Face) { this.lib = lib; this.doc = doc; this.face = face; this.ref = doc.context.register(doc.context.obj({})); }
  /** The words of one line, for the operator Tj. */
  code(text: string): string {
    let out = '';
    for (const c of text) { const g = this.face.glyph(c.codePointAt(0)!); this.used.set(g, c); out += g.toString(16).padStart(4, '0'); }
    return `<${out}>`;
  }
  get any() { return this.used.size > 0; }
  write(): void {
    const { context } = this.doc, { face, lib } = this, all = [...this.used].sort(([a], [b]) => a - b), small = face.small(all.map(([g]) => g));
    // six letters before the name say that it is a part of the typeface; they come from the letters that are in it
    let seed = all.reduce((s, [g]) => (s * 31 + g) % 308915776, 7), tag = '';
    for (let i = 0; i < 6; i++) { tag += String.fromCharCode(65 + seed % 26); seed = Math.floor(seed / 26); }
    const name = `${tag}+LiberationSans`, hex = (c: string) => [...Array(c.length).keys()].map(i => c.charCodeAt(i).toString(16).padStart(4, '0')).join('');
    const map: string[] = [];
    for (let i = 0; i < all.length; i += 100) { const some = all.slice(i, i + 100); map.push(`${some.length} beginbfchar`, ...some.map(([g, c]) => `<${g.toString(16).padStart(4, '0')}> <${hex(c)}>`), 'endbfchar'); }
    const words = context.register(context.flateStream(`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <ffff>\nendcodespacerange\n${map.join('\n')}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`));
    const file = context.register(context.flateStream(small, { Length1: small.length }));
    const about = context.register(context.obj({ Type: 'FontDescriptor', FontName: name, Flags: 32, FontBBox: face.box, ItalicAngle: 0, Ascent: face.up, Descent: face.down, CapHeight: 688, StemV: 80, FontFile2: file }));
    const letters = context.register(context.obj({ Type: 'Font', Subtype: 'CIDFontType2', BaseFont: name, CIDSystemInfo: { Registry: lib.PDFString.of('Adobe'), Ordering: lib.PDFString.of('Identity'), Supplement: 0 }, FontDescriptor: about, CIDToGIDMap: 'Identity', DW: 1000, W: all.flatMap(([g]) => [g, [face.advance(g)]]) }));
    const own = context.lookup(this.ref) as PDFDict;
    for (const [key, value] of Object.entries({ Type: 'Font', Subtype: 'Type0', BaseFont: name, Encoding: 'Identity-H' })) own.set(lib.PDFName.of(key), lib.PDFName.of(value));
    own.set(lib.PDFName.of('DescendantFonts'), context.obj([letters]));
    own.set(lib.PDFName.of('ToUnicode'), words);
  }
}
const colour = (c: number[], stroke = false) => `${c.map(n).join(' ')} ${{ 1: stroke ? 'G' : 'g', 3: stroke ? 'RG' : 'rg', 4: stroke ? 'K' : 'k' }[c.length] ?? (stroke ? 'G' : 'g')}`;
const TURNS: Record<number, (w: number, h: number) => number[]> = { 90: w => [0, 1, -1, 0, w, 0], 180: (w, h) => [-1, 0, 0, -1, w, h], 270: (_, h) => [0, -1, 1, 0, 0, h] };

export async function write(lib: Lib, bytes: Uint8Array, plan: Plan, face: Face): Promise<Uint8Array> {
  const { PDFName, PDFDict, PDFArray, PDFNumber, PDFHexString } = lib, doc = await open(lib, bytes), { context } = doc, key = PDFName.of, letters = new Letters(lib, doc, face), FONT = 'HikiteSans';
  const at = (id: string) => { const one = context.lookup(refOf(lib, id)); if (!(one instanceof PDFDict)) throw new Error(`no such place: ${id}`); return one; };
  /** The field of a place: the place itself, or the first one over it that has a name. */
  const fieldOf = (place: PDFDict) => { let one = place; for (let i = 0; i < 40 && !one.has(key('T')); i++) { const up = one.lookup(key('Parent')); if (!(up instanceof PDFDict)) break; one = up; } return one; };
  const numbers = (from: PDFObject | undefined) => from instanceof PDFArray ? from.asArray().map(v => context.lookup(v)).map(v => v instanceof PDFNumber ? v.asNumber() : 0) : [];
  /** The ground and the edge that the form gives to a place. */
  function box(place: PDFDict, wide: number, high: number): string {
    const looks = place.lookup(key('MK')), mk = looks instanceof PDFDict ? looks : null, ground = numbers(mk?.lookup(key('BG'))), edge = numbers(mk?.lookup(key('BC'))), style = place.lookup(key('BS')), old = numbers(place.lookup(key('Border')));
    const w = style instanceof PDFDict && style.lookup(key('W')) instanceof PDFNumber ? (style.lookup(key('W')) as InstanceType<Lib['PDFNumber']>).asNumber() : old[2] ?? 1;
    return `${ground.length ? `${colour(ground)} 0 0 ${n(wide)} ${n(high)} re f\n` : ''}${edge.length && w ? `${colour(edge, true)} ${n(w)} w ${n(w / 2)} ${n(w / 2)} ${n(wide - w)} ${n(high - w)} re S\n` : ''}`;
  }
  const picture = (content: string, wide: number, high: number, turn: number, more: Record<string, PDFDict> = {}) => context.register(context.flateStream(content, { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, wide, high], Matrix: TURNS[turn]?.(turn % 180 ? high : wide, turn % 180 ? wide : high) ?? [1, 0, 0, 1, 0, 0], Resources: more }));
  const words = (lines: Line[], size: number, y: (line: Line) => number, flip = '1', font = FONT) => lines.filter(l => l.text).map(l => `1 0 0 ${flip} ${n(l.x)} ${n(y(l))} Tm ${letters.code(l.text)} Tj`).join('\n').replace(/^(?=.)/, `/${font} ${n(size)} Tf\n`);

  for (const change of plan.changes) {
    if (change.kind === 'tick') {
      const nameOf = (place: PDFDict) => { const looks = place.lookup(key('AP')), normal = looks instanceof PDFDict ? looks.lookup(key('N')) : undefined; return normal instanceof PDFDict ? normal.keys().find(k => String(k) !== '/Off') : undefined; };
      const made = key('Yes');
      const on = change.on ? nameOf(at(change.on)) ?? made : key('Off');
      for (const id of change.places) {
        const place = at(id), own = nameOf(place);
        if (id === change.on && !own) { // the form has no picture of a tick: it gets one
          const [a = 0, b = 0, c = 0, d = 0] = numbers(place.lookup(key('Rect'))), wide = Math.abs(c - a), high = Math.abs(d - b), side = Math.min(wide, high);
          const empty = box(place, wide, high), tick = `${empty}q 0 G ${n(side * SHAPES.tick.thick)} w ${path('tick', (wide - side) / 2, (high + side) / 2, side, -1)} S Q`;
          place.set(key('AP'), context.obj({ N: { Yes: picture(tick, wide, high, 0), Off: picture(empty, wide, high, 0) } }));
        }
        fieldOf(place).set(key('V'), on);
        // places with one name are on together, as the form wants it; in a group of radio buttons each has its own
        place.set(key('AS'), (id === change.on || own && String(own) === String(on)) && change.on ? on : key('Off'));
      }
      continue;
    }
    for (const { ref, wide, high, turn, colour: ink, size, lines } of change.places) {
      const place = at(ref), field = fieldOf(place);
      const value = change.kind === 'text' ? PDFHexString.fromText(change.value) : change.value.length > 1 ? context.obj(change.value.map(v => PDFHexString.fromText(v))) : change.value.length ? PDFHexString.fromText(change.value[0]!) : null;
      if (value) field.set(key('V'), value); else field.delete(key('V'));
      for (const gone of ['RV', 'I', 'TI']) field.delete(key(gone));
      if (change.kind === 'choice' && change.at.length) field.set(key('I'), context.obj(change.at));
      const text = words(lines, size, l => high - l.y);
      const content = `${box(place, wide, high)}/Tx BMC\n${text ? `q 0 0 ${n(wide)} ${n(high)} re W n\nBT ${colour(ink)}\n${text}\nET Q\n` : ''}EMC`;
      place.set(key('AP'), context.obj({ N: picture(content, wide, high, turn, text ? { Font: context.obj({ [FONT]: letters.ref }) } : {}) }));
      place.delete(key('AS'));
    }
  }

  const pages = doc.getPages(), pictures = new Map<Uint8Array, PDFRef>();
  for (const m of plan.marks) if ('picture' in m && !pictures.has(m.picture)) pictures.set(m.picture, (await doc.embedPng(m.picture)).ref);
  for (const [page, view] of Object.entries(plan.views)) {
    const mine = plan.marks.filter(m => m.page === +page), node = pages[+page]?.node;
    if (!node || !mine.length) continue;
    // two pages can share one list of what is drawn: this one gets a list of its own, or the words come on both
    const drawn = node.lookup(key('Contents'));
    if (drawn instanceof PDFArray) node.set(key('Contents'), context.obj([...drawn.asArray()]));
    // the points that one sees, back into those of the page: then it stands right on a turned page too
    const [a = 1, b = 0, c = 0, d = 1, e = 0, f = 0] = view, det = a * d - b * c, back = [d / det, -b / det, -c / det, a / det, (c * f - d * e) / det, (b * e - a * f) / det];
    node.normalizedEntries(); // from here on its lists of letters and pictures stand on the page itself, also those that it had from above
    const font = free(lib, node, 'Font', FONT), names = new Map<Uint8Array, string>();
    for (const m of mine) if ('picture' in m && !names.has(m.picture)) { const name = free(lib, node, 'XObject', 'HikiteSign'); names.set(m.picture, name); node.setXObject(key(name), pictures.get(m.picture)!); }
    const content = mine.map(m => 'lines' in m ? `BT 0 g\n${words(m.lines.map(l => ({ ...l, x: l.x + m.x })), m.size, l => l.y + m.y, '-1', font)}\nET`
      : 'picture' in m ? `q ${n(m.wide)} 0 0 ${n(-m.high)} ${n(m.x)} ${n(m.y + m.high)} cm /${names.get(m.picture)} Do Q`
      : `0 G ${n(m.wide * SHAPES[m.shape].thick)} w ${path(m.shape, m.x, m.y, m.wide, 1)} S`).join('\n');
    node.addContentStream(context.register(context.flateStream(`q ${back.map(v => String(Math.round(v * 1e6) / 1e6)).join(' ')} cm\n${content}\nQ\n`)));
    if (mine.some(m => 'lines' in m)) node.setFontDictionary(key(font), letters.ref);
  }
  if (letters.any) letters.write();

  const form = doc.catalog.lookup(key('AcroForm'));
  if (form instanceof PDFDict) { form.delete(key('XFA')); form.delete(key('NeedAppearances')); }
  // the rights that a form gives to one reader hold for its old bytes only: with them left in, that reader closes the file for changes
  doc.catalog.delete(key('Perms')); doc.catalog.delete(key('NeedsRendering'));
  return doc.save({ updateFieldAppearances: false, addDefaultPage: false, objectsPerTick: Infinity });
}
/** A tick or a cross as a path. way: -1 when up is more. */
function path(shape: keyof typeof SHAPES, x: number, y: number, side: number, way: 1 | -1): string {
  return SHAPES[shape].strokes.map(points => points.map(([px, py], i) => `${n(x + px! * side)} ${n(y + way * py! * side)} ${i ? 'l' : 'm'}`).join(' ')).join(' ');
}
