// XLSX in: the sheets, their texts and numbers, dates and zeros at the start. A formula is never run: the last saved value is taken.
import { LIMIT, noHas, asNumber, safeLink, type Book, type Cell, type Sheet } from './table.ts';
import { walk } from './xml.ts';
import { entries, unpack, Refused } from './zip-read.ts';

const escaped = (text: string) => text.includes('_x') ? text.replace(/_x([0-9a-fA-F]{4})_/g, (_, n) => String.fromCharCode(parseInt(n, 16))) : text;
/** "BC12" -> [11, 54]: row and column from 0. */
function placeOf(ref: string): [number, number] | null {
  const m = /^\$?([A-Z]{1,3})\$?([1-9]\d{0,6})/.exec(ref);
  if (!m) return null;
  let col = 0;
  for (const c of m[1]!) col = col * 26 + c.charCodeAt(0) - 64;
  return col <= 16_384 && +m[2]! <= 1_048_576 ? [+m[2]! - 1, col - 1] : null;
}

/** One section of a format of zeros: null is a place for a figure, a text is a fixed sign. */
type Mask = (string | null)[];
type Format = { kind: 'date'; time: boolean; day: boolean; elapsed: boolean; fraction: number } | { kind: 'zeros'; masks: (Mask | null)[] }
  | { kind: 'percent' | 'fixed'; decimals: number; signed: boolean } | { kind: 'other' } | null;

/** The sections of a code, split at each ";" that is not in quotes. */
const sectionsOf = (code: string) => code.match(/(?:"[^"]*"?|\\.|[^;"\\])+|(?<=;|^)(?=;|$)/g) ?? [''];
const uncoloured = (section: string) => section.replace(/^\[(?:black|blue|cyan|green|magenta|red|white|yellow|color\d+)\]/i, '');
/** The mask of a section of zeros and fixed signs, or null when there is something else in it. */
function maskOf(section: string): Mask | null {
  const out: Mask = [], one = /(0)|"([^"]*)"|\\(.)|_.|\*.|([$\-+\/():!^&'~{}<>= €£])/y;
  while (one.lastIndex < section.length) {
    const m = one.exec(section);
    if (!m) return null;
    const sign = m[2] ?? m[3] ?? m[4];
    if (m[1]) out.push(null); else if (sign) out.push(sign);
  }
  return out;
}
/** A whole number in the places of a mask; the figures that are too many stand in the first place. The space that only pads goes. */
function filled(value: number, mask: Mask): string {
  const places = mask.filter(s => s === null).length, figures = places ? String(value).padStart(places, '0') : '';
  let at = figures.length - places, first = true;
  return mask.map(s => {
    if (s !== null) return s;
    if (first) { first = false; return figures.slice(0, at + 1); }
    return figures[++at]!;
  }).join('').trim();
}

/** What a number format of a cell asks for. */
export function formatOf(id: number, code: string | undefined): Format {
  if (code === undefined) {
    const date = (day: boolean, time: boolean, elapsed = false, fraction = 0): Format => ({ kind: 'date', day, time, elapsed, fraction });
    if (id === 0) return null;
    if (id >= 14 && id <= 17 || id >= 27 && id <= 36 || id >= 50 && id <= 58) return date(true, false);
    if (id === 22) return date(true, true);
    if (id >= 18 && id <= 21 || id === 45) return date(false, true);
    if (id === 46) return date(false, true, true);
    if (id === 47) return date(false, true, false, 1);
    code = ({ 1: '0', 2: '0.00', 9: '0%', 10: '0.00%' } as Record<number, string>)[id];
    if (code === undefined) return { kind: 'other' };
  }
  if (/^general$/i.test(code) || code === '@') return null;
  const sections = sectionsOf(code).map(uncoloured), first = sections[0]!;
  // what stands in quotes, after a backslash or in brackets (colours, lands) is no part of the pattern
  const bare = first.replace(/"[^"]*"|\\.|\[(?!h|m|s)[^\]]*\]|_.|\*./gi, '');
  if (/[ymdhs]/i.test(bare) && !/[0#?]/.test(bare.replace(/s\.0+/i, 's'))) {
    const time = /[hs]/i.test(bare), day = /[yd]/i.test(bare) || /m/i.test(bare) && !time;
    return { kind: 'date', day, time, elapsed: /\[(h+|m+|s+)\]/i.test(bare), fraction: Math.min(3, /s\.(0+)/i.exec(bare)?.[1]!.length ?? 0) };
  }
  // a second section other than the first with a "-" shows a number below zero in another way
  const signed = sections.length > 1 && sections[1] !== `-${first}`;
  const percent = /^0(?:\.(0+))?%$/.exec(first);
  if (percent) return { kind: 'percent', decimals: percent[1]?.length ?? 0, signed };
  const fixed = /^0\.(0+)$/.exec(first);
  if (fixed) return { kind: 'fixed', decimals: fixed[1]!.length, signed };
  // Excel takes no code of more than 255 signs
  const masks = code.length > 255 ? [] : sections.slice(0, 3).map(maskOf);
  return masks[0]?.includes(null) ? { kind: 'zeros', masks } : { kind: 'other' };
}

/** A serial number of a date as ISO words. 1900: Excel counts a 29 February 1900 that was not there. `elapsed`: a length of time, its hours go over 24. */
export function dateOf(serial: number, day: boolean, time: boolean, from1904: boolean, elapsed = false, fraction = 0): string | null {
  if (!(serial >= 0 && serial < 2_958_466)) return null;
  const unit = 10 ** fraction;
  let days = Math.floor(serial), ticks = Math.round((serial - days) * 86_400 * unit);
  if (ticks === 86_400 * unit) { days++; ticks = 0; }
  const seconds = Math.floor(ticks / unit);
  const two = (n: number) => String(n).padStart(2, '0');
  const clock = (hours: number) => `${two(hours)}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}${fraction ? `.${String(ticks % unit).padStart(fraction, '0')}` : ''}`;
  if (!day) return clock((elapsed ? days * 24 : 0) + Math.floor(seconds / 3600));
  let date: string;
  if (!from1904 && days === 60) date = '1900-02-29';
  else {
    const at = new Date(from1904 ? Date.UTC(1904, 0, 1) + days * 864e5 : Date.UTC(1899, 11, days < 60 ? 31 : 30) + days * 864e5);
    date = `${at.getUTCFullYear()}-${two(at.getUTCMonth() + 1)}-${two(at.getUTCDate())}`;
  }
  return time || seconds ? `${date} ${clock(Math.floor(seconds / 3600))}` : date;
}

/** The cell of a number as the file stores it. `changed`: its format shows it in another way, which is not taken. */
export function numberCell(raw: string, format: Format, from1904: boolean): Cell {
  const value = Number(raw);
  if (raw.trim() === '' || !Number.isFinite(value)) return { text: raw };
  // 15 figures are what Excel holds and shows: 0.30000000000000004 is 0.3. A long whole number stays as it is written
  const whole = /^-?\d+$/.test(raw), short = whole ? raw : String(Number(value.toPrecision(15)));
  const stored: Cell = { text: short, ...whole ? asNumber(short) : { number: Number(short) } }, other: Cell = { ...stored, changed: true };
  if (!format) return stored;
  if (format.kind === 'date') { const text = dateOf(value, format.day, format.time, from1904, format.elapsed, format.fraction); return text === null ? other : { text }; }
  if (format.kind === 'zeros') {
    const { masks } = format, below = value < 0, mask = below && masks.length > 1 ? masks[1] : value === 0 && masks.length > 2 ? masks[2] : masks[0];
    if (!mask || !Number.isSafeInteger(value)) return other;
    const text = (below && masks.length < 2 ? '-' : '') + filled(Math.abs(value), mask);
    return text === short ? stored : { text };
  }
  if (format.kind === 'other' || format.signed && value < 0) return other;
  if (format.kind === 'percent') {
    // the figures of the format, or all of them when it would cut some
    const hundred = Number((value * 100).toPrecision(15)), cut = hundred.toFixed(Math.min(100, format.decimals));
    return { text: `${Number(cut) === hundred ? cut : String(hundred)}%` };
  }
  if (format.decimals <= 15 && Number(value.toFixed(format.decimals)) === Number(value.toPrecision(15))) return { text: value.toFixed(format.decimals), number: value, decimals: format.decimals };
  return stored;
}

export async function readXlsx(bytes: Uint8Array<ArrayBuffer>): Promise<Book> {
  const parts = entries(bytes), has = noHas();
  let room = LIMIT.unpacked;
  async function read(name: string): Promise<string | null> {
    const e = parts.get(name);
    if (!e) return null;
    const out = await unpack(bytes, e, room);
    room -= out.length;
    return new TextDecoder().decode(out);
  }
  /** Where each id of a part leads, from its file of relations. */
  async function relations(of: string): Promise<Map<string, { target: string; type: string }>> {
    const cut = of.lastIndexOf('/') + 1, xml = await read(`${of.slice(0, cut)}_rels/${of.slice(cut)}.rels`), out = new Map<string, { target: string; type: string }>();
    if (xml) walk(xml, { open(name, attributes) {
      if (name !== 'Relationship') return;
      const a = attributes(), external = a.TargetMode === 'External';
      let target = a.Target ?? '';
      if (!external) {
        const path: string[] = [];
        for (const step of (target.startsWith('/') ? target.slice(1) : of.slice(0, cut) + target).split('/')) if (step === '..') path.pop(); else if (step !== '.') path.push(step);
        target = path.join('/');
      }
      out.set(a.Id ?? '', { target, type: (a.Type ?? '').split('/').pop()! });
    } });
    return out;
  }

  const top = await relations(''), workbookAt = [...top.values()].find(r => r.type === 'officeDocument')?.target ?? 'xl/workbook.xml';
  const workbook = await read(workbookAt);
  if (workbook === null) throw new Refused([...parts.keys()].some(n => n.startsWith('word/') || n.startsWith('ppt/')) ? 'office' : parts.has('content.xml') ? 'ods' : 'zip');
  if (!/<(\w+:)?workbook[\s>]/.test(workbook)) throw new Refused('binary');
  let from1904 = false;
  const listed: { name: string; id: string; hidden: boolean }[] = [];
  walk(workbook, { open(name, attributes) {
    if (name === 'workbookPr') from1904 = /^(1|true)$/.test(attributes().date1904 ?? '');
    if (name === 'sheet') { const a = attributes(); listed.push({ name: escaped(a.name ?? ''), id: a['r:id'] ?? Object.entries(a).find(([k]) => k.endsWith(':id'))?.[1] ?? '', hidden: !!a.state && a.state !== 'visible' }); }
  } });
  if (listed.length > LIMIT.sheets) throw new Refused('large');
  const links = await relations(workbookAt), part = (type: string) => [...links.values()].find(r => r.type === type)?.target;
  has.macros = [...parts.keys()].some(n => n.endsWith('vbaProject.bin'));

  const shared: string[] = [];
  const sharedXml = await read(part('sharedStrings') ?? 'xl/sharedStrings.xml');
  if (sharedXml) {
    let text = '', inText = false, phonetic = false;
    walk(sharedXml, {
      open(name) { if (name === 'si') text = ''; else if (name === 'rPh') phonetic = true; else if (name === 't') inText = !phonetic; },
      close(name) { if (name === 'si') shared.push(escaped(text)); else if (name === 'rPh') phonetic = false; else if (name === 't') inText = false; },
      text(t) { if (inText) text += t; },
    });
  }

  const codes = new Map<number, string>(), styles: number[] = [];
  const styleXml = await read(part('styles') ?? 'xl/styles.xml');
  if (styleXml) {
    let cells = false;
    walk(styleXml, {
      open(name, attributes) {
        if (name === 'numFmt') { const a = attributes(); codes.set(+a.numFmtId!, a.formatCode ?? ''); }
        else if (name === 'cellXfs') cells = true;
        else if (name === 'xf' && cells) styles.push(+(attributes().numFmtId ?? 0));
      },
      close(name) { if (name === 'cellXfs') cells = false; },
    });
  }
  const formats = styles.map(id => formatOf(id, codes.get(id)));

  let places = 0, letters = 0;
  const sheets: Sheet[] = [];
  for (const one of listed) {
    const at = links.get(one.id);
    if (!at || at.type !== 'worksheet') { if (at?.type === 'chartsheet') { has.drawings = true; continue; } throw new Refused('broken'); }
    const xml = await read(at.target);
    if (xml === null) throw new Refused('broken');
    const own = await relations(at.target);
    for (const r of own.values()) { if (r.type === 'drawing') has.drawings = true; if (r.type === 'comments') has.comments = true; }
    const found = new Map<number, Map<number, Cell>>(), linked: { ref: string; url: string }[] = [];
    let row = -1, col = -1, type = '', style = 0, value = '', formula = false, into: 'v' | 't' | '' = '', inCell = false, sawValue = false, phonetic = false, height = 0, width = 0;
    walk(xml, {
      open(name, attributes) {
        if (name === 'row') { const a = attributes(); row = a.r ? +a.r - 1 : row + 1; col = -1; if (a.hidden === '1' || a.hidden === 'true') has.hiddenRows = true; }
        else if (name === 'c') {
          const a = attributes(), p = a.r ? placeOf(a.r) : null;
          if (p) [row, col] = p; else col++;
          type = a.t ?? 'n'; style = +(a.s ?? 0); value = ''; formula = false; sawValue = false; inCell = true;
          if (style) has.styles = true;
        } else if (inCell && name === 'v') { into = 'v'; sawValue = true; }
        else if (inCell && name === 't') { if (!phonetic) { into = 't'; sawValue = true; } }
        else if (name === 'rPh') phonetic = true;
        else if (inCell && name === 'f') formula = true;
        else if (name === 'mergeCell') has.merged = true;
        else if (name === 'col') { const a = attributes(); if (a.hidden === '1' || a.hidden === 'true') has.hiddenRows = true; }
        else if (name === 'hyperlink') {
          const a = attributes(), id = a['r:id'], url = id ? own.get(id)?.target ?? '' : '';
          if (!url) return; // a way inside the book
          const safe = safeLink(url);
          if (safe) linked.push({ ref: a.ref ?? '', url: safe }); else has.badLinks++;
        }
      },
      close(name) {
        if (name === 'v' || name === 't') into = '';
        else if (name === 'rPh') phonetic = false;
        else if (name === 'c') {
          inCell = false;
          if (formula) has.formulas++;
          if (formula && !sawValue) has.empty++;
          if (!sawValue) return;
          let cell: Cell;
          if (type === 's') { const s = shared[+value]; if (s === undefined) throw new Refused('broken'); cell = { text: s }; }
          else if (type === 'b') cell = { text: /^\s*(1|true)\s*$/i.test(value) ? 'TRUE' : 'FALSE' };
          else if (type === 'str' || type === 'inlineStr') cell = { text: escaped(value) };
          else if (type === 'e' || type === 'd') cell = { text: value };
          else cell = numberCell(value, formats[style] ?? null, from1904);
          if (cell.changed) has.formats++;
          if (cell.text === '') return;
          if (row < 0 || row >= 1_048_576 || col >= 16_384) throw new Refused('broken');
          if ((letters += cell.text.length) > LIMIT.letters) throw new Refused('large');
          let line = found.get(row);
          if (!line) found.set(row, line = new Map());
          line.set(col, cell);
          height = Math.max(height, row + 1); width = Math.max(width, col + 1);
          if (height * width + places > LIMIT.places) throw new Refused('large');
        }
      },
      text(t) { if (into) value += t; },
    });
    places += height * width;
    const rows = Array.from({ length: height }, (_, r) => Array.from({ length: width }, (_, c): Cell => found.get(r)?.get(c) ?? { text: '' }));
    for (const { ref, url } of linked) { const p = placeOf(ref); const cell = p && rows[p[0]]?.[p[1]]; if (cell) cell.link = url; }
    sheets.push({ name: one.name, rows, hidden: one.hidden });
  }
  if (!sheets.some(s => s.rows.length)) throw new Refused('empty');
  return { sheets, has };
}
