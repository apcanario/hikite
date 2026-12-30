// Reads a PPTX into the text of kit/doc.ts: slide after slide, in the order of the show. On a slide the title comes first, then the rest by its place.
// Only what stands on a slide is read: what the design (layout, master) says, as "Click to add title", never comes out. Dates, footers and slide numbers are left out.
// No page in here: it runs in a worker, and in a unit test.
import { everything, letters, missing, safeLink, wordsOf, type Block, type Cell, type Doc, type Inline, type Look, type Picture } from '../../kit/doc.ts';
import { all, BadXml, child, el, isEl, parse, type El } from '../../kit/xml.ts';
import { BadZip, openZip, type OpenZip } from '../../kit/zip-read.ts';

export type Why = 'empty' | 'blank' | 'locked' | 'broken' | 'large' | 'old' | 'other' | 'none';
/** `other`: a ZIP that is no presentation. `none`: no ZIP at all. `blank`: nothing on its slides. */
export class NoPptx extends Error { why: Why; constructor(why: Why) { super(why); this.why = why; } }

/** What a person must know of this file before the work. The numbers say how many. */
export interface Facts {
  slides: number; words: number; pictures: number; hidden: number; /** Slides with notes of the speaker. */ notes: number; comments: number;
  charts: number; /** Charts with no numbers in the file. */ bare: number; diagrams: number; /** Pictures that a diagram holds: they stay out. */ inside: number; /** A list counts in letters or Roman numbers. */ numbers: boolean; tables: number; joined: boolean;
  /** Pictures that stay out: not in the file, of a kind that no browser draws (its name), broken, too large. */
  away: number; kinds: Record<string, number>; broken: number;
  /** Charts and diagrams that a limit cuts. */ cut: number; cutDiagrams: number; /** Labels that were typed on a chart by hand. */ labels: number; media: number; files: number; shapes: number; links: number; signs: number; formulas: number; macros: boolean; /** Words that stand in the design and not on a slide. */ design: boolean;
  /** Letters that did not come through, beside all of the above. */ letters: number;
  /** Letters that Liberation Sans does not have, and those of them that this device does not have too. Filled in by work.ts. */
  drawn: string[]; missing: string[];
}
export interface Read { doc: Doc; facts: Facts }
/** The part of a picture that a slide does not show, from each side: 0 to 1. */
export interface Crop { left: number; top: number; right: number; bottom: number }
/** Opens a picture and cuts it. `not`: why it stays out. */
export type LookAt = (data: Uint8Array<ArrayBuffer>, crop?: Crop) => Promise<Picture | { not: string }>;

/** The most bytes of one part, of all parts of text, and the most of what comes out. */
export const MOST = { part: 32 * 2 ** 20, text: 96 * 2 ** 20, slides: 2000, pictures: 2000, cells: 100_000, points: 5000, series: 250 };
const EMU = 12_700, ROW = 228_600; // a quarter of an inch: as high as a box is taken to be when the file does not say it

const decode = (bytes: Uint8Array) => new TextDecoder(bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8').decode(bytes);
const join = (from: string, to: string) => { const at: string[] = to.startsWith('/') ? [] : from.split('/').slice(0, -1); for (const p of to.split('/')) if (p === '..') at.pop(); else if (p && p !== '.') at.push(p); return at.join('/'); };
const relsOf = (part: string) => part.replace(/([^/]*)$/, '_rels/$1.rels');
const textOf = (one: El): string => one.kids.map(k => isEl(k) ? textOf(k) : k).join('');
const kids = (one: El | undefined, name?: string): El[] => one?.kids.filter((k): k is El => isEl(k) && (!name || k.name === name)) ?? [];
const path = (one: El | undefined, ...names: string[]) => names.reduce(child, one);
const num = (text: string | undefined) => Number.isFinite(+(text ?? NaN)) ? +text! : 0;
const isOn = (value: string | undefined) => value === '1' || value === 'true';

export async function readPptx(file: Blob, look: LookAt, step: (done: number) => void = () => {}): Promise<Read> {
  if (!file.size) throw new NoPptx('empty');
  const start = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  // the old way of Office: a PPT, or a PPTX behind a password, which lies in such a file under this name
  if (start[0] === 0xd0 && start[1] === 0xcf) throw new NoPptx(new TextDecoder('utf-16le').decode(await file.slice(0, 2 ** 22).arrayBuffer()).includes('EncryptedPackage') ? 'locked' : 'old');
  if (start[0] !== 0x50 || start[1] !== 0x4b) throw new NoPptx('none');
  try { return await read(await openZip(file), look, step); } catch (e) {
    if (e instanceof NoPptx) throw e;
    if (e instanceof BadZip) throw new NoPptx(e.why);
    if (e instanceof RangeError) throw new NoPptx('large');
    if (e instanceof BadXml) throw new NoPptx(e.message === 'too long' ? 'large' : 'broken');
    throw e;
  }
}

interface Rel { to: string; type: string; out: boolean }
/** One thing on a slide: where it starts, and what it says. */
interface Item { x?: number; y?: number; w?: number; h?: number; title?: boolean; back?: boolean; blocks: Block[] }
/** A shape of the design that a slide can fill: where it stands and how its lists look. */
interface Holder { type: string; idx: string; at?: El; list?: El }
interface Design { holders: Holder[]; styles?: El; words: boolean }
/** What one slide is read with. */
interface Slide { rels: Map<string, Rel>; layout: Design; master: Design }

const phOf = (shape: El) => path(shape.kids.filter(isEl).find(k => /^p:nv\w+Pr$/.test(k.name)), 'p:nvPr', 'p:ph')?.attrs;
/** Title, body and the rest, as the design matches them. */
const kindOf = (type = 'obj') => type === 'ctrTitle' ? 'title' : type === 'obj' || type === 'subTitle' ? 'body' : type;
const LEFT_OUT = new Set(['dt', 'ftr', 'sldNum', 'hdr']);
/** A field that shows the number of the slide or the day. */
const passing = (field: El) => /^(slidenum|datetime)/i.test(field.attrs.type ?? '');
/** A paragraph that only shows the number of a slide or the day. */
const isPassing = (p: El) => kids(p, 'a:fld').some(passing) && !kids(p).some(k => (k.name === 'a:r' || k.name === 'a:fld' && !passing(k)) && /[\p{L}\p{N}]/u.test(textOf(child(k, 'a:t') ?? el(''))));
/** The signs of a typeface of signs have no meaning in another one. */
const SIGN = /\p{Co}/gu;

async function read(pack: OpenZip, look: LookAt, step: (done: number) => void): Promise<Read> {
  const facts: Facts = { slides: 0, words: 0, pictures: 0, hidden: 0, notes: 0, comments: 0, charts: 0, bare: 0, diagrams: 0, inside: 0, numbers: false, tables: 0, joined: false, away: 0, kinds: {}, broken: 0, cut: 0, cutDiagrams: 0, labels: 0, media: 0, files: 0, shapes: 0, links: 0, signs: 0, formulas: 0, macros: false, design: false, letters: 0, drawn: [], missing: [] };
  let read = 0, cells = 0;
  const parts = new Map<string, Promise<El | null>>();
  const part = (name: string) => {
    let one = parts.get(name);
    if (!one) parts.set(name, one = pack.read(name, MOST.part).then(b => { if (b && (read += b.length) > MOST.text) throw new NoPptx('large'); return b && parse(decode(b)); }));
    return one;
  };
  const relsFor = async (name: string) => new Map(kids(await part(relsOf(name)) ?? undefined).map(r => [r.attrs.Id ?? '', { to: r.attrs.TargetMode === 'External' ? r.attrs.Target ?? '' : join(name, r.attrs.Target ?? ''), type: (r.attrs.Type ?? '').split('/').pop()!, out: r.attrs.TargetMode === 'External' } satisfies Rel]));
  const oneOf = (rels: Map<string, Rel>, type: string) => [...rels.values()].find(r => r.type === type && !r.out)?.to;

  const top = [...(await relsFor('')).values()].find(r => r.type === 'officeDocument')?.to ?? 'ppt/presentation.xml';
  if (!pack.names.includes(top)) throw new NoPptx(pack.names.some(n => n.startsWith('ppt/')) ? 'broken' : 'other');
  const main = await part(top);
  if (main?.name !== 'p:presentation') throw new NoPptx('other');
  facts.macros = pack.names.some(n => /vbaProject\.bin$/i.test(n));
  const mainRels = await relsFor(top);

  // ---- the design: only where its places are and how its lists look
  const designs = new Map<string, Promise<Design>>();
  const design = (name: string | undefined) => {
    let one = designs.get(name ?? '');
    if (!one) designs.set(name ?? '', one = (async () => {
      const root = name ? await part(name) : null, holders: Holder[] = [];
      let words = false;
      for (const shape of root ? all(root, ['p:sp', 'p:pic', 'p:graphicFrame']) : []) {
        const ph = phOf(shape);
        if (ph) holders.push({ type: kindOf(ph.type), idx: ph.idx ?? '', at: path(shape, 'p:spPr', 'a:xfrm') ?? child(shape, 'p:xfrm'), list: path(shape, 'p:txBody', 'a:lstStyle') });
        else words ||= [...all(shape, ['a:r'])].some(r => /[\p{L}\p{N}]/u.test(textOf(r)));
      }
      return { holders, styles: root ? child(root, 'p:txStyles') : undefined, words };
    })());
    return one;
  };
  const holder = (d: Design, ph: Record<string, string>) => d.holders.find(h => ph.idx && h.idx === ph.idx) ?? d.holders.find(h => h.type === kindOf(ph.type));

  // ---- the words of a shape
  interface Para { line: Inline[]; level: number; mark: '' | 'ul' | 'ol'; start?: number; back: boolean }
  /** `lists`: where the shape and the design say how a list looks, the nearest first. */
  function paragraph(p: El, slide: Slide, lists: (El | undefined)[]): Para {
    const own = child(p, 'a:pPr'), level = Math.min(8, Math.max(0, num(own?.attrs.lvl))), line: Inline[] = [];
    let mark: Para['mark'] = '', start: number | undefined;
    for (const style of [own, ...lists.map(l => child(l, `a:lvl${level + 1}pPr`))]) {
      const is = kids(style).find(k => /^a:bu(None|Char|AutoNum|Blip)$/.test(k.name));
      if (!is) continue;
      if (is.name !== 'a:buNone') mark = is.name === 'a:buAutoNum' ? 'ol' : 'ul';
      facts.numbers ||= mark === 'ol' && !/^arabic/i.test(is.attrs.type ?? 'arabic');
      if (is.attrs.startAt) start = Math.max(0, Math.round(num(is.attrs.startAt)));
      break;
    }
    const words = (text: string, how: Look) => {
      const clean = text.replace(SIGN, () => { facts.signs++; return ''; }).replace(/\v/g, ' ');
      if (clean) line.push({ is: 'text', text: clean, ...how });
    };
    const run = (r: El, text: string) => {
      const is = child(r, 'a:rPr'), a = is?.attrs ?? {}, base = num(a.baseline), press = child(is, 'a:hlinkClick'), rel = slide.rels.get(press?.attrs['r:id'] ?? '');
      const link = rel?.out ? safeLink(rel.to) : undefined;
      if (press?.attrs['r:id'] && !link || press?.attrs.action && !press.attrs['r:id']) facts.links++;
      words(text, { ...isOn(a.b) && { bold: true }, ...isOn(a.i) && { italic: true }, ...a.u && a.u !== 'none' && !link && { under: true }, ...a.strike && a.strike !== 'noStrike' && { strike: true }, ...base > 0 && { sup: true }, ...base < 0 && { sub: true }, ...link && { link } });
    };
    const walk = (list: El[]) => {
      for (const k of list) {
        if (k.name === 'a:r' || k.name === 'a:fld') run(k, textOf(child(k, 'a:t') ?? el('')));
        else if (k.name === 'a:br') line.push({ is: 'break' });
        else if (k.name === 'm:oMath') { facts.formulas++; words([...all(k, ['m:t'])].map(textOf).join(''), {}); }
        else if (k.name === 'mc:AlternateContent') {
          const before = line.length;
          walk(kids(child(k, 'mc:Choice')));
          if (line.length === before) walk(kids(child(k, 'mc:Fallback')));
        } else if (k.name === 'a14:m' || k.name === 'm:oMathPara') walk(kids(k));
      }
    };
    walk(kids(p));
    return { line, level, mark, start, back: isOn(own?.attrs.rtl) };
  }
  /** Paragraphs, and those with a mark as lists in lists by their step. */
  function blocksOf(paras: Para[]): Block[] {
    const out: Block[] = [], open: { level: number; list: Block & { is: 'list' } }[] = [];
    for (const p of paras) {
      if (!p.line.some(i => i.is === 'text' && i.text.trim())) continue;
      if (!p.mark) { open.length = 0; out.push({ is: 'text', text: p.line }); continue; }
      while (open.length && open.at(-1)!.level > p.level) open.pop();
      let here = open.at(-1);
      if (here && here.level === p.level && here.list.ordered !== (p.mark === 'ol')) { open.pop(); here = open.at(-1); }
      if (!here || here.level < p.level) {
        const list: Block & { is: 'list' } = { is: 'list', ordered: p.mark === 'ol', ...p.start !== undefined && { start: p.start }, items: [] };
        if (here) here.list.items.at(-1)!.push(list); else out.push(list);
        open.push(here = { level: p.level, list });
      }
      here.list.items.push([{ is: 'text', text: p.line }]);
    }
    return out;
  }
  const parasOf = (body: El | undefined, slide: Slide, lists: (El | undefined)[]) => kids(body, 'a:p').filter(p => !isPassing(p)).map(p => paragraph(p, slide, [child(body, 'a:lstStyle'), ...lists]));

  // ---- pictures: kept as places, opened after all slides
  const places: { part: string; crop?: Crop; wide?: number; alt: string; link?: string }[] = [];
  function picture(fill: El | undefined, rels: Map<string, Rel>, wide: number, alt: string, link?: string): Block[] {
    const blip = child(fill, 'a:blip');
    if (!blip) return [];
    const rel = rels.get(blip.attrs['r:embed'] ?? '');
    if (!rel || rel.out || !pack.names.includes(rel.to)) { facts.away++; return []; }
    if (places.length >= MOST.pictures) throw new NoPptx('large');
    const cut = child(fill, 'a:srcRect')?.attrs, side = (v: string | undefined) => Math.min(.99, Math.max(0, num(v) / 100_000));
    const crop = cut && { left: side(cut.l), top: side(cut.t), right: side(cut.r), bottom: side(cut.b) };
    places.push({ part: rel.to, crop: crop && Object.values(crop).some(v => v > 0) ? crop : undefined, wide: wide > 1 && wide < 5000 ? wide : undefined, alt, link });
    return [{ is: 'text', text: [{ is: 'picture', at: places.length - 1, alt, ...link && { link } }] }];
  }

  /** The picture of a file in the file, as an older PowerPoint keeps it: in a drawing beside the slide. */
  async function drawn(spid: string | undefined, rels: Map<string, Rel>, wide: number, alt: string): Promise<Block[]> {
    const name = oneOf(rels, 'vmlDrawing');
    if (!spid || !name) return [];
    // this kind of drawing is not always good XML: then there is no picture, and the file is not broken for it
    const root = await part(name).catch(e => { if (e instanceof BadXml) return null; throw e; });
    const shape = [...all(root ?? el(''), ['v:shape'])].find(v => v.attrs.id === spid || v.attrs['o:spid'] === spid), id = child(shape, 'v:imagedata')?.attrs['o:relid'];
    return id ? picture(el('', {}, el('a:blip', { 'r:embed': id })), await relsFor(name), wide, alt) : [];
  }

  // ---- a table of a slide, and tables made here
  const room = (n: number) => { if ((cells += n) > MOST.cells) throw new NoPptx('large'); };
  const cellOf = (blocks: Block[]): Cell => ({ blocks, cols: 1, rows: 1 });
  const textCell = (text: string, bold?: boolean): Cell => cellOf(text ? [{ is: 'text', text: [{ is: 'text', text, ...bold && { bold } }] }] : []);
  function table(tbl: El, slide: Slide): Block[] {
    const lines = kids(tbl, 'a:tr'), wide = Math.min(200, Math.max(1, kids(child(tbl, 'a:tblGrid'), 'a:gridCol').length));
    room(lines.length * wide);
    const rows = lines.map((tr, y) => kids(tr, 'a:tc').flatMap((tc, x): Cell[] => {
      if (x >= wide || isOn(tc.attrs.hMerge) || isOn(tc.attrs.vMerge)) return [];
      const cols = Math.min(wide - x, Math.max(1, num(tc.attrs.gridSpan))), high = Math.min(lines.length - y, Math.max(1, num(tc.attrs.rowSpan)));
      facts.joined ||= cols > 1 || high > 1;
      return [{ blocks: blocksOf(parasOf(child(tc, 'a:txBody'), slide, [])), cols, rows: high }];
    }));
    if (!rows.length) return [];
    facts.tables++;
    return [{ is: 'table', head: isOn(child(tbl, 'a:tblPr')?.attrs.firstRow) ? 1 : 0, rows }];
  }

  // ---- a chart: its numbers as a table. The file keeps a copy of them beside the drawing
  interface Series { name: string; keys: Map<number, string>; values: Map<number, string>; /** Its points stand by their own X. */ apart?: boolean }
  /** A number as a person reads it: without the tail of the computer, a part of hundred as %, a day as a day. */
  /** `late`: the chart counts its days from 1904, as old files of a Mac do. */
  function shown(value: string, format: string, late = false): string {
    const n = value.trim() === '' ? NaN : +value;
    if (!Number.isFinite(n)) return value;
    // what a format only writes beside the number says nothing of its kind: words in quotes, a signed letter, a space as wide as a letter (_d), a letter that fills (*s)
    const plain = format.split(';')[0]!.replace(/"[^"]*"|\\.|_.|\*./g, ''), bare = plain.replace(/\[[^\]]*\]/g, ''), past = /\[(h+|m+|s+)\]/i.test(plain);
    const day = /[yd]|mmm/i.test(bare), time = past || /[hs]/i.test(bare);
    if ((day || time || /^[^0#?]*m[^0#?]*$/i.test(bare)) && n >= 0 && n < 2_958_466) {
      const [date, clock] = new Date(Math.round((n + (late ? 1462 : 0) - 25_569) * 86_400) * 1000).toISOString().split('T') as [string, string];
      // hours that go on past a day, as a length of time
      const length = () => `${Math.floor(Math.round(n * 1440) / 60)}:${String(Math.round(n * 1440) % 60).padStart(2, '0')}`;
      return past ? length() : !time ? date : day ? `${date} ${clock.slice(0, 5)}` : clock.slice(0, 5);
    }
    if (bare.includes('%')) return `${+(n * 100).toFixed((/\.(0+)/.exec(bare)?.[1]!.length) ?? 0)}%`;
    return String(+n.toPrecision(12));
  }
  /** The points of one list of a chart, by their place. */
  function points(one: El | undefined, late = false, cut?: () => void): Map<number, string> {
    const out = new Map<number, string>();
    if (!one) return out;
    const cache = [...all(one, ['c:strCache', 'c:numCache', 'c:strLit', 'c:numLit', 'c:multiLvlStrCache'])][0];
    if (!cache) { const v = child(one, 'c:v'); if (v) out.set(0, textOf(v)); return out; }
    const format = textOf(child(cache, 'c:formatCode') ?? el('')), levels = cache.name === 'c:multiLvlStrCache' ? kids(cache, 'c:lvl') : [cache];
    // names in steps, as a year over its months: the outer one stands first, and goes on until the next one
    for (const [depth, level] of levels.entries()) {
      const list = kids(level, 'c:pt');
      if (list.length > MOST.points) cut?.();
      // a point with nothing in it is as one that is not there
      const own = new Map(list.slice(0, MOST.points).map((p): [number, string] => [num(p.attrs.idx), shown(textOf(child(p, 'c:v') ?? el('')), textOf(child(p, 'c:formatCode') ?? el('')) || format, late)]).filter(([, v]) => v !== '' && v !== 'NaN'));
      if (!depth) for (const [at, v] of own) out.set(at, v);
      else { let last = ''; for (const at of [...out.keys()].sort((a, b) => a - b)) { last = own.get(at) ?? last; out.set(at, `${last} ${out.get(at)}`.trim()); } }
    }
    return out;
  }
  const titleOf = (one: El | undefined) => one ? [...all(one, ['a:p'])].map(p => [...all(p, ['a:t'])].map(textOf).join('')).join(' ').trim() || [...points(path(one, 'c:tx')).values()].join(' ').trim() : '';
  /** A table of names at the left and one column for each row of numbers. */
  function sheet(corner: string, series: Series[], cut?: () => void): Block {
    const every = [...new Set(series.flatMap(s => [...s.values.keys(), ...s.keys.keys()]))].sort((a, b) => a - b), places = every.slice(0, MOST.points);
    if (every.length > places.length) cut?.();
    room((places.length + 1) * (series.length + 1));
    const names = new Map(series.flatMap(s => [...s.keys]));
    return { is: 'table', head: 1, rows: [[textCell(corner, true), ...series.map(s => textCell(s.name, true))], ...places.map(at => [textCell(names.get(at) ?? (names.size ? '' : String(at + 1))), ...series.map(s => textCell(s.values.get(at) ?? ''))])] };
  }
  function chart(root: El): Block[] {
    const whole = child(root, 'c:chart'), area = child(whole, 'c:plotArea'), series: Series[] = [];
    const since = child(root, 'c:date1904'), late = !!since && !/^(0|false)$/.test(since.attrs.val ?? '1');
    let cut = false;
    const over = () => { cut = true; }, of = (one: El | undefined) => points(one, late, over);
    const plots = kids(area).filter(k => /Chart$/.test(k.name)).flatMap(plot => kids(plot, 'c:ser').map(ser => ({ ser, apart: plot.name === 'c:scatterChart' || plot.name === 'c:bubbleChart' })));
    if (plots.length > MOST.series) over();
    for (const { ser, apart } of plots.slice(0, MOST.series)) {
      const name = [...of(child(ser, 'c:tx')).values()].join(' '), size = child(ser, 'c:bubbleSize');
      const values = of(child(ser, 'c:val') ?? child(ser, 'c:yVal')), at = child(ser, 'c:cat') ?? child(ser, 'c:xVal');
      // points by X with no X at all are counted 1, 2, 3, as the program does
      const keys = apart && !at ? new Map([...values.keys()].map(i => [i, String(i + 1)])) : of(at);
      series.push({ name, keys, values, apart });
      if (size) series.push({ name: `${name} (size)`.trim(), keys, values: of(size), apart });
    }
    facts.labels += [...all(area ?? el(''), ['c:dLbl'])].filter(l => [...all(child(l, 'c:tx') ?? el(''), ['a:r'])].some(r => textOf(child(r, 'a:t') ?? el('')).trim())).length;
    if (!series.some(s => s.values.size)) return [];
    const axis = (names: string[]) => kids(area).filter(k => names.includes(k.name)).map(k => titleOf(child(k, 'c:title'))).filter(Boolean);
    const title = titleOf(child(whole, 'c:title')), under = axis(['c:catAx', 'c:dateAx']), values = axis(['c:valAx']);
    const head = [title, ...under, ...values].filter(Boolean).join(' · ');
    // rows of numbers that have other names at their side get a table of their own
    // names of categories agree where both have one. Points by X agree only where both have the same X, or both have nothing
    const groups: { own: Series[]; keys: Map<number, string>; used: Set<number> }[] = [];
    for (const s of series) {
      const used = new Set([...s.keys.keys(), ...s.values.keys()]);
      let fits = groups.find(g => g.own.length < 60 && g.own[0]!.apart === s.apart && (s.apart ? [...used].every(at => !g.used.has(at) || g.keys.get(at) === s.keys.get(at)) : [...s.keys].every(([at, k]) => (g.keys.get(at) ?? k) === k)));
      if (!fits) groups.push(fits = { own: [], keys: new Map(), used: new Set() });
      fits.own.push(s);
      for (const [at, k] of s.keys) fits.keys.set(at, k);
      for (const at of used) fits.used.add(at);
    }
    const tables = groups.map(g => sheet('', g.own, over));
    if (cut) facts.cut++;
    return [{ is: 'text', text: [{ is: 'text', text: head ? `Chart: ${head}` : 'Chart', bold: true }] }, ...tables];
  }
  /** The newer kinds of charts, as a waterfall or a funnel. */
  function newChart(root: El): Block[] {
    const data = new Map(kids(path(root, 'cx:chartData'), 'cx:data').map(d => [d.attrs.id, d])), space = child(root, 'cx:chart'), tables: Block[] = [];
    let cut = false;
    const level = (dim: El | undefined) => {
      const list = kids(kids(dim, 'cx:lvl')[0], 'cx:pt');
      cut ||= list.length > MOST.points;
      return new Map(list.slice(0, MOST.points).map(p => [num(p.attrs.idx), shown(textOf(p), kids(dim, 'cx:lvl')[0]?.attrs.formatCode ?? '')]));
    };
    const every = [...all(space ?? el(''), ['cx:series'])];
    cut ||= every.length > MOST.series;
    for (const ser of every.slice(0, MOST.series)) {
      const d = data.get(child(ser, 'cx:dataId')?.attrs.val ?? '');
      if (!d) continue;
      const keys = level(kids(d, 'cx:strDim')[0]), values = level(kids(d, 'cx:numDim')[0]);
      if (values.size) tables.push(sheet('', [{ name: [...all(child(ser, 'cx:tx') ?? el(''), ['cx:v', 'a:t'])].map(textOf).join(' ').trim(), keys, values }]));
    }
    if (!tables.length) return [];
    if (cut) facts.cut++;
    const title = [...all(child(space, 'cx:title') ?? el(''), ['a:t'])].map(textOf).join('').trim();
    return [{ is: 'text', text: [{ is: 'text', text: title ? `Chart: ${title}` : 'Chart', bold: true }] }, ...tables];
  }

  // ---- a diagram (SmartArt): its words as lists, one in the other as the diagram holds them
  function diagram(root: El, rels: Map<string, Rel>): Block[] {
    let cut = false;
    const nodes = new Map<string, { type: string; line: Inline[] }>(), under = new Map<string, { to: string; at: number; by: string[] }[]>(), seen = new Set<string>(), none: Slide = { rels, layout: { holders: [], words: false }, master: { holders: [], words: false } };
    const boxes = kids(path(root, 'dgm:ptLst'), 'dgm:pt'), lines = kids(path(root, 'dgm:cxnLst'), 'dgm:cxn');
    cut ||= boxes.length > MOST.points || lines.length > MOST.points * 4;
    for (const pt of boxes.slice(0, MOST.points)) {
      const line: Inline[] = [];
      for (const p of kids(child(pt, 'dgm:t'), 'a:p')) { const own = paragraph(p, none, []).line; if (own.length && line.length) line.push({ is: 'break' }); line.push(...own); }
      nodes.set(pt.attrs.modelId ?? '', { type: pt.attrs.type ?? 'node', line: line.some(i => i.is === 'text' && i.text.trim()) ? line : [] });
    }
    for (const c of lines.slice(0, MOST.points * 4)) {
      if ((c.attrs.type ?? 'parOf') !== 'parOf') continue;
      const list = under.get(c.attrs.srcId ?? '') ?? [];
      list.push({ to: c.attrs.destId ?? '', at: num(c.attrs.srcOrd), by: [c.attrs.parTransId ?? '', c.attrs.sibTransId ?? ''] });
      under.set(c.attrs.srcId ?? '', list);
    }
    const item = (line: Inline[]): Block[] => [{ is: 'text', text: line }];
    /** `deep`: a ring of nodes, or a chain without end, stops here. */
    function walk(id: string, deep: number): Block[][] {
      // what is deeper than this stays for the end, so no words are lost
      if (seen.has(id) || deep > 40) return [];
      seen.add(id);
      return (under.get(id) ?? []).sort((a, b) => a.at - b.at).flatMap(c => {
        const node = nodes.get(c.to);
        if (!node || node.type === 'pres' || seen.has(c.to)) return [];
        const inner = walk(c.to, deep + 1), own = node.line.length ? item(node.line) : [];
        // words on a line between two boxes come after the box
        const labels = c.by.flatMap(t => { const n = nodes.get(t); if (!n?.line.length || seen.has(t)) return []; seen.add(t); return [item(n.line)]; });
        return [...own.length ? [inner.length ? [...own, { is: 'list', ordered: false, items: inner } as Block] : own] : inner, ...labels];
      });
    }
    const items = [...nodes].filter(([, n]) => n.type === 'doc').flatMap(([id]) => walk(id, 0));
    // words that no line leads to stand at the end: nothing of the diagram is left out
    for (const [id, n] of nodes) if (!seen.has(id) && n.type !== 'pres' && n.line.length) items.push(item(n.line));
    if (cut) facts.cutDiagrams++;
    return items.length ? [{ is: 'list', ordered: false, items }] : [];
  }

  // ---- what stands on a slide
  async function shapes(tree: El[], slide: Slide): Promise<Item[]> {
    const out: Item[] = [];
    for (const shape of tree) {
      if (shape.name === 'mc:AlternateContent') {
        const choice = kids(child(shape, 'mc:Choice')), was = { ...facts, kinds: { ...facts.kinds } }, high = places.length;
        const now = await shapes(choice, slide);
        // the new form says more. Where it gives nothing here, as for ink, the old one has a picture of it; a newer chart that gives nothing has there only a text that says so
        if (now.some(i => i.blocks.length) || !child(shape, 'mc:Fallback') || [...all(el('', {}, ...choice), ['cx:chart'])].length) out.push(...now);
        else { Object.assign(facts, was); places.length = high; out.push(...await shapes(kids(child(shape, 'mc:Fallback')), slide)); }
        continue;
      }
      if (!['p:sp', 'p:grpSp', 'p:graphicFrame', 'p:pic', 'p:cxnSp', 'p:contentPart'].includes(shape.name)) continue;
      const ph = phOf(shape), own = shape.kids.filter(isEl).find(k => /^p:nv\w+Pr$/.test(k.name)), about = child(own, 'p:cNvPr');
      if (ph?.type && LEFT_OUT.has(ph.type) || isOn(about?.attrs.hidden)) continue;
      const layout = ph && holder(slide.layout, ph), master = ph && holder(slide.master, ph);
      const xfrm = path(shape, 'p:spPr', 'a:xfrm') ?? path(shape, 'p:grpSpPr', 'a:xfrm') ?? child(shape, 'p:xfrm'), off = child(xfrm, 'a:off') ?? child(layout?.at, 'a:off') ?? child(master?.at, 'a:off'), ext = child(xfrm, 'a:ext') ?? child(layout?.at, 'a:ext') ?? child(master?.at, 'a:ext');
      const item: Item = { x: off && num(off.attrs.x), y: off && num(off.attrs.y), w: num(ext?.attrs.cx), h: num(ext?.attrs.cy), title: !!ph && kindOf(ph.type) === 'title', blocks: [] };
      const wide = num(child(xfrm, 'a:ext')?.attrs.cx) / EMU, alt = about?.attrs.descr ?? '';
      if (shape.name === 'p:grpSp') {
        // one group is one thing: its parts stand among each other as they stand in it
        item.blocks = order(await shapes(shape.kids.filter(isEl), slide)).flatMap(i => i.blocks);
      } else if (shape.name === 'p:sp') {
        const press = child(about, 'a:hlinkClick'), kind = ph && kindOf(ph.type), styles = slide.master.styles;
        const style = child(styles, !ph ? 'p:otherStyle' : kind === 'title' ? 'p:titleStyle' : 'p:bodyStyle');
        const paras = parasOf(child(shape, 'p:txBody'), slide, [layout?.list, master?.list, style]);
        item.back = paras.some(p => p.back);
        if (item.title) {
          const line = paras.filter(p => p.line.length).flatMap((p, i) => [...i ? [{ is: 'text', text: ' ' } as Inline] : [], ...p.line]).map(i => i.is === 'break' ? { is: 'text', text: ' ' } as Inline : i);
          item.blocks = line.some(i => i.is === 'text' && i.text.trim()) ? [{ is: 'heading', level: ph!.type === 'ctrTitle' ? 1 : 2, text: line }] : [];
        } else item.blocks = blocksOf(paras);
        const link = linkOf(press, slide), fill = picture(path(shape, 'p:spPr', 'a:blipFill'), slide.rels, wide, alt, link);
        if (!item.blocks.length && !fill.length && !ph) facts.shapes++;
        if (link) linked(item.blocks, link);
        item.blocks = [...fill, ...item.blocks];
      } else if (shape.name === 'p:pic') {
        const media = [...all(own ?? el(''), ['a:videoFile', 'a:audioFile', 'a:wavAudioFile', 'a:quickTimeFile', 'a:audioCd'])].length;
        if (media) { facts.media++; continue; }
        item.blocks = picture(child(shape, 'p:blipFill'), slide.rels, wide, alt, linkOf(child(about, 'a:hlinkClick'), slide));
      } else if (shape.name === 'p:graphicFrame') {
        const data = path(shape, 'a:graphic', 'a:graphicData'), inside = kids(data);
        for (const one of inside) {
          if (one.name === 'a:tbl') item.blocks.push(...table(one, slide));
          else if (one.name === 'c:chart' || one.name === 'cx:chart') {
            const rel = slide.rels.get(one.attrs['r:id'] ?? ''), root = rel && !rel.out ? await part(rel.to) : null;
            const blocks = root ? one.name === 'c:chart' ? chart(root) : newChart(root) : [];
            if (blocks.length) facts.charts++; else facts.bare++;
            item.blocks.push(...blocks);
          } else if (one.name === 'dgm:relIds') {
            const rel = slide.rels.get(one.attrs['r:dm'] ?? ''), root = rel && !rel.out ? await part(rel.to) : null;
            if (!root) throw new NoPptx('broken');
            facts.diagrams++;
            const own = await relsFor(rel!.to);
            facts.inside += [...own.values()].filter(r => r.type === 'image').length;
            item.blocks.push(...diagram(root, own));
          }
        }
        // a file in the file, as a sheet: its picture stays
        const object = [...all(data ?? el(''), ['p:oleObj'])];
        if (object.length) {
          facts.files++;
          const shown = object.flatMap(o => [...all(o, ['p:blipFill'])])[0];
          item.blocks.push(...shown ? picture(shown, slide.rels, wide, alt) : await drawn(object[0]!.attrs.spid, slide.rels, wide, alt));
        }
      } else facts.shapes++;
      out.push(item);
    }
    return out;
  }
  const linkOf = (press: El | undefined, slide: Slide) => {
    const rel = slide.rels.get(press?.attrs['r:id'] ?? ''), link = rel?.out ? safeLink(rel.to) : undefined;
    if (press?.attrs['r:id'] && !link || press?.attrs.action && !press.attrs['r:id']) facts.links++;
    return link;
  };
  /** A link of a whole box lies on each of its words that has none of its own. */
  function linked(blocks: Block[], link: string): void {
    for (const b of blocks) {
      if (b.is === 'text' || b.is === 'heading') for (const i of b.text) { if (i.is === 'text') i.link ??= link; }
      else if (b.is === 'list') for (const item of b.items) linked(item, link);
    }
  }
  /** The title first. Then from the top: what stands side by side is one row, from the left, or from the right where that is how one reads.
      Where the boxes stand in two clear columns, the one column is read to its end, then the other; a box over both of them parts what is over it from what is under it. */
  function order(items: Item[]): Item[] {
    // what has no place of its own stays behind the one before it
    let y = 0, x = 0;
    const placed = items.filter(i => !i.title).map((i, n) => ({ i, n, x: x = i.x ?? x, y: y = i.y ?? y, w: i.w ?? 0, h: i.h || ROW })).sort((a, b) => a.y - b.y || a.n - b.n);
    type Placed = (typeof placed)[number];
    const shared = (a: number, long: number, b: number, other: number) => Math.min(a + long, b + other) - Math.max(a, b);
    const beside = (a: Placed, b: Placed) => shared(a.x, a.w, b.x, b.w) <= Math.min(a.w, b.w) / 2;
    const back = (list: Placed[]) => list.every(o => o.i.back) ? -1 : 1;
    function rows(list: Placed[]): Placed[] {
      const out: Placed[][] = [];
      for (const one of list) {
        const row = out.at(-1), first = row?.[0];
        if (row && first && shared(first.y, first.h, one.y, one.h) > Math.min(first.h, one.h) * .15 && row.every(o => beside(o, one))) row.push(one); else out.push([one]);
      }
      return out.flatMap(row => { const way = back(row); return row.sort((a, b) => way * (a.x - b.x) || a.y - b.y || a.n - b.n); });
    }
    /** The boxes between two that go over all. */
    function columns(list: Placed[]): Placed[] {
      const sides: { from: number; to: number; own: Placed[] }[] = [];
      for (const one of [...list].sort((a, b) => a.x - b.x)) {
        const last = sides.at(-1);
        if (last && one.x < last.to) { last.own.push(one); last.to = Math.max(last.to, one.x + one.w); } else sides.push({ from: one.x, to: one.x + one.w, own: [one] });
      }
      if (sides.length !== 2 || sides.some(s => s.own.length < 2)) return rows(list);
      if (back(list) < 0) sides.reverse();
      return sides.flatMap(s => rows(s.own.sort((a, b) => a.y - b.y || a.n - b.n)));
    }
    const wide = placed.length ? (Math.max(...placed.map(o => o.x + o.w)) - Math.min(...placed.map(o => o.x))) * .6 : 0;
    const out: Placed[] = [];
    let band: Placed[] = [];
    for (const one of placed) if (one.w > wide) { out.push(...columns(band), one); band = []; } else band.push(one);
    out.push(...columns(band));
    return [...items.filter(i => i.title), ...out.map(o => o.i)];
  }

  // ---- the slides, in the order that the presentation says
  const ids = kids(child(main, 'p:sldIdLst'), 'p:sldId');
  if (ids.length > MOST.slides) throw new NoPptx('large');
  const names = [...new Set(ids.map(i => { const rel = mainRels.get(i.attrs['r:id'] ?? ''); if (!rel || rel.out || !pack.names.includes(rel.to)) throw new NoPptx('broken'); return rel.to; }))];
  const blocks: Block[] = [];
  let source = '';
  for (const [n, name] of names.entries()) {
    const root = await part(name);
    if (root?.name !== 'p:sld') throw new NoPptx('broken');
    if (root.attrs.show === '0' || root.attrs.show === 'false') { facts.hidden++; continue; }
    facts.slides++;
    const rels = await relsFor(name), layoutName = oneOf(rels, 'slideLayout'), masterName = layoutName ? oneOf(await relsFor(layoutName), 'slideMaster') : undefined;
    const slide: Slide = { rels, layout: await design(layoutName), master: await design(masterName) };
    facts.design ||= slide.layout.words || slide.master.words;
    const notes = oneOf(rels, 'notesSlide'), noted = notes && await part(notes);
    if (noted && [...all(noted, ['p:sp'])].some(s => phOf(s)?.type === 'body' && [...all(s, ['a:t'])].some(t => textOf(t).trim()))) facts.notes++;
    for (const r of rels.values()) if (r.type === 'comments' && !r.out) facts.comments += [...all(await part(r.to) ?? el(''), ['p:cm', 'p188:cm'])].length;
    const tree = path(root, 'p:cSld', 'p:spTree');
    const own = order(await shapes(tree?.kids.filter(isEl) ?? [], slide)).flatMap(i => i.blocks);
    if (own.length) { if (blocks.length) blocks.push({ is: 'rule' }); blocks.push(...own); }
    source += wordsOn(tree);
    step(n / names.length);
  }

  // ---- the pictures, each opened one time for each way it is cut
  const known = new Map<string, number | string>(), pictures: Picture[] = [], at: (number | null)[] = [];
  for (const [n, p] of places.entries()) {
    const key = JSON.stringify([p.part, p.crop]);
    if (!known.has(key)) {
      const data = await pack.read(p.part), is = data ? await look(data, p.crop) : { not: 'broken' };
      known.set(key, 'not' in is ? is.not : pictures.push(is) - 1);
    }
    const is = known.get(key)!;
    at[n] = typeof is === 'number' ? is : null;
    if (typeof is === 'number') facts.pictures++; else if (is === 'broken') facts.broken++; else facts.kinds[is] = (facts.kinds[is] ?? 0) + 1;
  }
  // a place becomes the picture that was opened; one that stays out takes its line with it
  const settle = (list: Block[]): Block[] => list.flatMap((b): Block[] => {
    if (b.is === 'text' || b.is === 'heading') {
      const text = b.text.flatMap((i): Inline[] => {
        if (i.is !== 'picture') return [i];
        const to = at[i.at], place = places[i.at]!;
        return to === null || to === undefined ? [] : [{ ...i, at: to, ...place.wide && { wide: place.wide } }];
      });
      return text.length ? [{ ...b, text }] : [];
    }
    if (b.is === 'list') return [{ ...b, items: b.items.map(settle) }];
    if (b.is === 'table') return [{ ...b, rows: b.rows.map(r => r.map(c => ({ ...c, blocks: settle(c.blocks) }))) }];
    return [b];
  });
  const doc: Doc = { title: '', blocks: settle(blocks), notes: [], pictures };
  while (doc.blocks[0]?.is === 'rule') doc.blocks.shift();
  while (doc.blocks.at(-1)?.is === 'rule') doc.blocks.pop();

  const title = await part('docProps/core.xml').then(c => textOf(child(c ?? undefined, 'dc:title') ?? el('')).trim(), () => '');
  const first = doc.blocks.find(b => b.is === 'heading');
  doc.title = title && title !== 'PowerPoint Presentation' ? title : first?.is === 'heading' ? wordsOf(first.text).trim() : '';
  const got = wordsOf(everything(doc)), only = /[\p{L}\p{N}]/u;
  facts.letters = missing(letters(source, only), letters(got, only));
  facts.words = got.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  if (!got.trim() && !facts.pictures) throw new NoPptx('blank');
  return { doc, facts };
}

/** All words that a slide has for a person, found by another way than the reader goes: what it does not bring is counted as lost. */
function wordsOn(one: El | undefined): string {
  let out = '';
  for (const k of kids(one)) {
    if (k.name === 'mc:AlternateContent') { out += wordsOn(child(k, 'mc:Choice') ?? child(k, 'mc:Fallback')); continue; }
    const ph = /^p:(sp|grpSp|graphicFrame|pic)$/.test(k.name) ? phOf(k) : undefined;
    if (ph?.type && LEFT_OUT.has(ph.type) || isOn(path(k.kids.filter(isEl).find(c => /^p:nv\w+Pr$/.test(c.name)), 'p:cNvPr')?.attrs.hidden)) continue;
    if (k.name === 'a:p' && isPassing(k)) continue;
    out += k.name === 'a:t' || k.name === 'm:t' ? textOf(k).replace(SIGN, '') : wordsOn(k);
  }
  return out;
}
