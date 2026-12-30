// Reads a DOCX. mammoth turns the text into HTML; before it, what it would leave out with no word is put in a form that it reads, and what is lost all the same is counted.
// No page in here: it runs in a worker, and in a unit test. The pictures are looked at in picture.ts.
import { letters, missing, safeLink, wordsOf, everything, type Block, type Cell, type Doc, type Inline, type Look, type Picture } from '../../kit/doc.ts';
import { all, BadXml, child, el, isEl, parse, write, type El, type Kid } from '../../kit/xml.ts';
import { BadZip, openZip, type OpenZip } from '../../kit/zip-read.ts';
import { zip } from '../../kit/zip.ts';

export type Why = 'empty' | 'locked' | 'broken' | 'large' | 'old' | 'other' | 'none';
/** `other`: a ZIP that is no text of Word. `none`: no ZIP at all. */
export class NoDocx extends Error { why: Why; constructor(why: Why) { super(why); this.why = why; } }

/** What a person must know of this file before the work. The numbers say how many. */
export interface Facts {
  words: number; pictures: number;
  /** Pictures that stay out: linked and not in the file, of a kind that no browser draws (its name), broken, too large. */
  away: number; kinds: Record<string, number>; broken: number;
  comments: number; struck: number; hidden: number; charts: number; diagrams: number; files: number; parts: number; macros: boolean;
  links: number; edge: boolean; formulas: number; numbers: boolean; boxes: number; notes: number; joined: boolean; tables: number;
  /** Letters that did not come through, beside all of the above. */
  letters: number;
  /** Letters that Liberation Sans does not have, and those of them that this device does not have too. Filled in by work.ts. */
  drawn: string[]; missing: string[];
}
type Mammoth = { convertToHtml(input: object, options: object): Promise<{ value: string; messages: { message: string }[] }>; images: { imgElement(f: (image: { altText?: string }) => object): unknown } };
export interface Read { doc: Doc; facts: Facts }
/** Opens a picture. `not`: why it stays out, `broken` or the name of a kind that no browser draws. */
export type LookAt = (data: Uint8Array<ArrayBuffer>) => Promise<Picture | { not: string }>;

const DRAWING = 'http://schemas.openxmlformats.org/drawingml/2006/', PIC = `${DRAWING}picture`, EMU = 12_700;
/** The names that the parts made here use, whatever the file itself says. */
const NAMES = { 'xmlns:wp': `${DRAWING}wordprocessingDrawing`, 'xmlns:a': `${DRAWING}main`, 'xmlns:pic': PIC, 'xmlns:r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships' };
const STYLES = ["p[style-name='Title'] => h1:fresh", "p[style-name='Subtitle'] => p:fresh", "p[style-name='Quote'] => blockquote > p:fresh", "p[style-name='Intense Quote'] => blockquote > p:fresh", 'u => u', 'strike => s', "r[style-name='Strong'] => strong", "r[style-name='Emphasis'] => em",
  // mammoth knows five steps of a list, Word nine
  ...[6, 7, 8, 9].flatMap(n => ['ul', 'ol'].map(kind => `p:${kind === 'ul' ? 'unordered' : 'ordered'}-list(${n}) => ${'ul|ol > li > '.repeat(n - 1)}${kind} > li:fresh`))];

const decode = (bytes: Uint8Array) => new TextDecoder(bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : 'utf-8').decode(bytes);
const join = (from: string, to: string) => { const at: string[] = to.startsWith('/') ? [] : from.split('/').slice(0, -1); for (const p of to.split('/')) if (p === '..') at.pop(); else if (p && p !== '.') at.push(p); return at.join('/'); };
const relsOf = (part: string) => part.replace(/([^/]+)$/, '_rels/$1.rels');

export async function readDocx(file: Blob, mammoth: Mammoth, look: LookAt, step: (done: number) => void = () => {}): Promise<Read> {
  const start = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (!file.size) throw new NoDocx('empty');
  // the old way of Office: a DOC, or a DOCX behind a password, which lies in such a file under this name
  if (start[0] === 0xd0 && start[1] === 0xcf) throw new NoDocx(new TextDecoder('utf-16le').decode(await file.slice(0, 2 ** 20).arrayBuffer()).includes('EncryptedPackage') ? 'locked' : 'old');
  if (start[0] !== 0x50 || start[1] !== 0x4b) throw new NoDocx('none');
  try { return await read(await openZip(file), mammoth, look, step); } catch (e) {
    if (e instanceof NoDocx) throw e;
    if (e instanceof BadZip) throw new NoDocx(e.why);
    if (e instanceof RangeError) throw new NoDocx('large');
    if (e instanceof BadXml) throw new NoDocx(e.message === 'too long' ? 'large' : 'broken');
    throw e;
  }
}

async function read(pack: OpenZip, mammoth: Mammoth, look: LookAt, step: (done: number) => void): Promise<Read> {
  const facts: Facts = { words: 0, pictures: 0, away: 0, kinds: {}, broken: 0, comments: 0, struck: 0, hidden: 0, charts: 0, diagrams: 0, files: 0, parts: 0, macros: false, links: 0, edge: false, formulas: 0, numbers: false, boxes: 0, notes: 0, joined: false, tables: 0, letters: 0, drawn: [], missing: [] };
  const part = async (name: string) => { const b = await pack.read(name); return b && parse(decode(b)); };
  interface Rel { to: string; type: string; out: boolean }
  const rels = async (name: string) => new Map((await part(relsOf(name)))?.kids.filter(isEl).map(r => [r.attrs.Id ?? '', { to: r.attrs.TargetMode === 'External' ? r.attrs.Target ?? '' : join(name, r.attrs.Target ?? ''), type: (r.attrs.Type ?? '').split('/').pop()!, out: r.attrs.TargetMode === 'External' } satisfies Rel]) ?? []);
  const top = [...(await rels('')).values()].find(r => r.type === 'officeDocument')?.to ?? 'word/document.xml';
  if (!pack.names.includes(top)) throw new NoDocx(pack.names.some(n => /^(xl|ppt)\//.test(n)) || !pack.names.some(n => n.startsWith('word/')) ? 'other' : 'broken');
  const main = await part(top);
  if (main?.name !== 'w:document') throw new NoDocx('other');
  const body = child(main, 'w:body');
  if (!body) throw new NoDocx('broken');
  facts.macros = pack.names.some(n => /vbaProject\.bin$/i.test(n));

  /** The pictures in the order in which they stand. The same one is kept one time. */
  const places: { part: string; wide?: number; alt: string }[] = [], source = { words: '' };
  // ---- one part of the text, in a form that mammoth reads. `mark` keeps the numbers of its links apart from those of the others
  function ready(one: El, own: Map<string, Rel>, mark: string): Kid[] {
    const words = (text: string): El => { source.words += text; return el('w:t', { 'xml:space': 'preserve' }, text); };
    const box = (...kids: Kid[]) => el('w:pict', {}, el('w:txbxContent', {}, ...kids));
    const picture = (id: string | undefined, wide: number | undefined, alt: string): El[] => {
      const rel = own.get(id ?? '');
      if (!rel || rel.out || !pack.names.includes(rel.to)) { facts.away++; return []; }
      places.push({ part: rel.to, wide: wide && wide > 1 && wide < 5000 ? wide : undefined, alt });
      return [el('w:drawing', {}, el('wp:inline', {}, el('wp:docPr', { descr: String(places.length - 1) }), el('a:graphic', {}, el('a:graphicData', { uri: PIC }, el('pic:pic', {}, el('pic:blipFill', {}, el('a:blip', { 'r:embed': 'picture' })))))))];
    };
    const turn = (kid: Kid): Kid[] => {
      if (!isEl(kid)) return [kid];
      const { name, attrs } = kid, inside = () => kid.kids.flatMap(turn);
      if (name === 'w:t') return [words(textOf(kid))];
      if (name === 'w:r') {
        const looks = child(kid, 'w:rPr'), hide = child(looks, 'w:vanish');
        if (hide && !/^(0|false|off)$/.test(hide.attrs['w:val'] ?? '')) { if (textOf(kid).trim()) facts.hidden++; return kid.kids.filter(k => isEl(k) && k.name === 'w:fldChar').length ? [el('w:r', {}, ...kid.kids.filter(k => isEl(k) && /fldChar|instrText/.test(k.name)))] : []; }
        return [el(name, attrs, ...inside())];
      }
      if (name === 'w:del' || name === 'w:moveFrom') { if ([...all(kid, ['w:delText', 'w:t'])].some(t => textOf(t).trim())) facts.struck++; return []; }
      if (name === 'w:commentReference') { facts.comments++; return []; }
      if (name === 'w:altChunk' || name === 'w:subDoc') { facts.parts++; return []; }
      if (name === 'mc:AlternateContent') {
        const old = child(kid, 'mc:Fallback'), now = child(kid, 'mc:Choice');
        // the new form says more: the old one has a picture of it, or nothing
        return (now ?? old)?.kids.flatMap(turn) ?? [];
      }
      if (name === 'w:drawing') {
        const wide = +([...all(kid, ['wp:extent'])][0]?.attrs.cx ?? 0) / EMU, about = [...all(kid, ['wp:docPr'])][0]?.attrs, alt = about?.descr || about?.title || '', out: Kid[] = [];
        for (const pic of all(kid, ['pic:pic'], ['w:txbxContent'])) {
          const own = [...all(pic, ['a:ext'])].find(x => x.attrs.cx)?.attrs.cx, many = [...all(kid, ['pic:pic'])].length > 1, blip = [...all(pic, ['a:blip'])][0], link = [...all(kid, ['a:hlinkClick'])][0]?.attrs['r:id'], one = picture(blip?.attrs['r:embed'], many && own ? +own / EMU : wide, alt || [...all(pic, ['pic:cNvPr'])][0]?.attrs.descr || '');
          if (link && one.length && ownLink(link)) { out.push(el('w:hyperlink', { 'r:id': `${mark}${link}` }, ...one)); continue; }
          out.push(...one);
        }
        for (const text of all(kid, ['w:txbxContent'], ['w:txbxContent'])) { facts.boxes++; out.push(box(...text.kids.flatMap(turn))); }
        if ([...all(kid, ['c:chart', 'cx:chart'])].length) facts.charts++;
        if ([...all(kid, ['dgm:relIds'])].length) facts.diagrams++;
        return out;
      }
      if (name === 'w:pict' || name === 'w:object') {
        const out: Kid[] = [];
        for (const image of all(kid, ['v:imagedata'], ['w:txbxContent'])) out.push(...picture(image.attrs['r:id'], undefined, image.attrs['o:title'] ?? ''));
        for (const text of all(kid, ['w:txbxContent'], ['w:txbxContent'])) { facts.boxes++; out.push(box(...text.kids.flatMap(turn))); }
        for (const art of all(kid, ['v:textpath'])) if (art.attrs.string) out.push(box(el('w:p', {}, el('w:r', {}, words(art.attrs.string)))));
        if (name === 'w:object' && [...all(kid, ['o:OLEObject'])].length) facts.files++;
        return out;
      }
      if (name === 'm:oMath') { facts.formulas++; return [el('w:r', {}, words(formula(kid)))]; }
      if (name === 'm:oMathPara') return [...all(kid, ['m:oMath'])].flatMap(turn);
      // small letters over a word, that say how it is read
      if (name === 'w:ruby') { const over = [...all(kid, ['w:rt'])].flatMap(r => [...all(r, ['w:t'])]).map(textOf).join(''); return [...[...all(kid, ['w:rubyBase'])].flatMap(b => [...all(b, ['w:t'])]).map(t => words(textOf(t))), ...over ? [words(` (${over})`)] : []]; }
      if (['w:fldSimple', 'w:dir', 'w:bdo', 'w:smartTag', 'w:customXml', 'w:ins', 'w:moveTo'].includes(name)) return inside();
      if (name === 'w:hyperlink' && attrs['r:id']) { if (!ownLink(attrs['r:id'])) { facts.links++; return inside(); } return [el(name, { ...attrs, 'r:id': `${mark}${attrs['r:id']}` }, ...inside())]; }
      if (name === 'w:sectPr' || name === 'w:pPrChange' || name === 'w:rPrChange') return [];
      return [el(name, attrs, ...inside())];
    };
    const ownLink = (id: string) => { const r = own.get(id); return !!r?.out && !!safeLink(r.to); };
    return one.kids.flatMap(turn);
  }

  // ---- what stands over and under the pages comes one time, before the text and after it
  const mainRels = await rels(top), links = new Map<string, Rel>(), rule = () => el('w:p', {}, el('w:r', {}, el('w:t', {}, RULE)));
  const take = (own: Map<string, Rel>, mark: string) => { for (const [id, r] of own) if (r.type === 'hyperlink' && r.out) links.set(mark + id, r); };
  const edge = async (kind: string): Promise<Kid[]> => {
    const out: Kid[] = [], seen = new Set<string>(), parts = new Set<string>();
    for (const [n, ref] of [...all(body, [`w:${kind}Reference`])].entries()) {
      const at = mainRels.get(ref.attrs['r:id'] ?? '')?.to;
      if (!at || parts.has(at) || !pack.names.includes(at)) continue;
      parts.add(at);
      const root = await part(at), own = await rels(at), mark = `${kind}${n}-`, was = { words: source.words, places: places.length, facts: { ...facts } };
      const kids = root ? ready(root, own, mark) : [], key = source.words.slice(was.words.length).trim() + places.slice(was.places).map(p => p.part).join();
      // the same words on the left and on the right pages stand one time
      if (!key || seen.has(key)) { source.words = was.words; places.length = was.places; Object.assign(facts, was.facts); continue; }
      seen.add(key); take(own, mark); out.push(...kids);
    }
    if (out.length) facts.edge = true;
    return out;
  };
  const over = await edge('header'), text = ready(body, mainRels, ''), under = await edge('footer');
  take(mainRels, '');
  main.kids = [el('w:body', {}, ...over, ...over.length ? [rule()] : [], ...text, ...under.length ? [rule()] : [], ...under)];

  // ---- a DOCX of only what mammoth needs
  const parts: { name: string; data: Blob }[] = [], put = (name: string, one: El) => { if (one.name.startsWith('w:')) Object.assign(one.attrs, NAMES); parts.push({ name, data: new Blob([write(one)]) }); }, folder = 'word/';
  const kinds: [string, string][] = [];
  const relation = (id: string, type: string, to: string, out = false) => el('Relationship', { Id: id, Type: `http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}`, Target: to, ...out && { TargetMode: 'External' } });
  const listed = (own: Map<string, Rel>) => [...own].map(([id, r]) => relation(id, 'hyperlink', safeLink(r.to) ?? '#', true));
  for (const type of ['styles', 'numbering', 'footnotes', 'endnotes']) {
    const at = [...mainRels.values()].find(r => r.type === type)?.to, one = at && await part(at);
    if (!one) continue;
    if (type === 'numbering') facts.numbers = [...all(one, ['w:numFmt'])].some(f => !['decimal', 'bullet', 'none'].includes(f.attrs['w:val'] ?? '')) || [...all(one, ['w:lvlText'])].some(t => /%\d.*%\d/.test(t.attrs['w:val'] ?? '')) || [...all(one, ['w:start', 'w:startOverride'])].some(s => !['0', '1'].includes(s.attrs['w:val'] ?? '1'));
    if (type.endsWith('notes')) {
      const own = await rels(at!), mine = new Map([...own].filter(([, r]) => r.type === 'hyperlink' && r.out));
      // the lines that part the notes from the text are no notes; a note that nothing points to is not shown by Word
      const asked = new Set([...all(main, [`w:${type.slice(0, -1)}Reference`])].map(r => r.attrs['w:id']));
      one.kids = one.kids.filter((k): k is El => isEl(k) && !k.attrs['w:type'] && asked.has(k.attrs['w:id'])).map(k => el(k.name, k.attrs, ...ready(k, own, '')));
      put(`word/_rels/${type}.xml.rels`, el('Relationships', { xmlns: 'http://schemas.openxmlformats.org/package/2006/relationships' }, relation('picture', 'image', 'media/none.png'), ...listed(mine)));
    }
    put(`word/${type}.xml`, one); kinds.push([type, `${type}.xml`]);
  }
  put('word/document.xml', main);
  const NS = 'http://schemas.openxmlformats.org/package/2006/';
  put('word/_rels/document.xml.rels', el('Relationships', { xmlns: `${NS}relationships` }, ...kinds.map(([type, to]) => relation(`own-${type}`, type, to)), relation('picture', 'image', 'media/none.png'), ...listed(links)));
  put('_rels/.rels', el('Relationships', { xmlns: `${NS}relationships` }, relation('r', 'officeDocument', `${folder}document.xml`)));
  put('[Content_Types].xml', el('Types', { xmlns: `${NS}content-types` }, el('Default', { Extension: 'png', ContentType: 'image/png' }), el('Default', { Extension: 'xml', ContentType: 'application/xml' })));
  parts.push({ name: 'word/media/none.png', data: new Blob([]) });
  step(1);
  const bytes = await (await zip(parts)).arrayBuffer(), { value } = await mammoth.convertToHtml({ arrayBuffer: bytes, buffer: bytes }, { styleMap: STYLES, idPrefix: '', convertImage: mammoth.images.imgElement(image => ({ src: `picture:${image.altText}` })) }).catch((e: unknown) => { if (e instanceof RangeError) throw e; throw new NoDocx('broken'); });
  step(2);

  // ---- the pictures, each opened one time
  const known = new Map<string, number | null>(), nots = new Map<string, string>(), pictures: Picture[] = [];
  for (const [n, { part }] of places.entries()) {
    if (!known.has(part)) {
      const data = await pack.read(part), is = data ? await look(data) : { not: 'broken' };
      if ('not' in is) known.set(part, null); else known.set(part, pictures.push(is) - 1);
      if ('not' in is) nots.set(part, is.not);
    }
    if (known.get(part) === null) { const not = nots.get(part)!; if (not === 'broken') facts.broken++; else facts.kinds[not] = (facts.kinds[not] ?? 0) + 1; } else facts.pictures++;
    if (n % 20 === 19) step(2 + n / places.length);
  }
  const doc = docOf(parse(`<html>${value}</html>`), places.map(p => ({ at: known.get(p.part) ?? null, alt: p.alt, wide: p.wide })), facts);
  doc.pictures = pictures;
  const size = [...all(body, ['w:pgSz'])].at(-1)?.attrs, width = +(size?.['w:w'] ?? 0) / 20, height = +(size?.['w:h'] ?? 0) / 20;
  if (width >= 200 && height >= 200 && width <= 2000 && height <= 2000) doc.paper = { width, height };
  const title = await part('docProps/core.xml').then(c => c && textOf(child(c, 'dc:title') ?? el('')), () => null);
  const first = doc.blocks.find(b => b.is === 'heading');
  doc.title = title?.trim() || (first?.is === 'heading' ? wordsOf(first.text).trim() : '');
  const got = wordsOf(everything(doc)), only = /[\p{L}\p{N}]/u;
  facts.letters = missing(letters(source.words, only), letters(got, only));
  facts.words = got.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  facts.notes = doc.notes.length;
  if (!got.trim() && !facts.pictures) throw new NoDocx('empty');
  return { doc, facts };
}
/** A line that parts the header from the text. Word gives this letter to nobody. */
const RULE = '\ue000hikite-rule';

function textOf(one: El): string { return one.kids.map(k => isEl(k) ? textOf(k) : k).join(''); }
/** A formula in one line: (a+b)/(c), x^(2), √(x). */
function formula(one: El): string {
  const of = (name: string) => { const kid = child(one, name); return kid ? formula(kid) : ''; }, tight = (t: string) => [...t].length > 1 ? `(${t})` : t;
  if (one.name === 'm:t') return textOf(one);
  if (one.name === 'm:f') return `${tight(of('m:num'))}/${tight(of('m:den'))}`;
  if (one.name === 'm:sSup') return `${of('m:e')}^${tight(of('m:sup'))}`;
  if (one.name === 'm:sSub') return `${of('m:e')}_${tight(of('m:sub'))}`;
  if (one.name === 'm:sSubSup') return `${of('m:e')}_${tight(of('m:sub'))}^${tight(of('m:sup'))}`;
  if (one.name === 'm:rad') return `${of('m:deg') && `${of('m:deg')} `}√(${of('m:e')})`;
  const mark = one.name === 'm:nary' ? child(child(one, 'm:naryPr'), 'm:chr')?.attrs['m:val'] ?? '∫' : '', kids = one.kids.filter(isEl).map(formula);
  if (one.name === 'm:d') return `(${kids.filter(Boolean).join(', ')})`;
  return one.name === 'm:mr' ? `${kids.join(' ')}; ` : mark + kids.join('');
}

/** The HTML of mammoth as our text. */
export function docOf(html: El, places: { at: number | null; alt: string; wide?: number }[], facts?: Pick<Facts, 'joined' | 'tables'>): Doc {
  const notes: Block[][] = [], numbers = new Map<string, number>(), number = (id: string) => { if (!numbers.has(id)) numbers.set(id, numbers.size); return numbers.get(id)!; };
  const LOOKS: Record<string, keyof Look> = { strong: 'bold', b: 'bold', em: 'italic', i: 'italic', u: 'under', s: 'strike', del: 'strike', sup: 'sup', sub: 'sub', code: 'code' };
  const BLOCK = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'table', 'blockquote', 'div']);
  function text(kids: Kid[], look: Look): Inline[] {
    return kids.flatMap((k): Inline[] => {
      if (!isEl(k)) return k ? [{ is: 'text', text: k, ...look }] : [];
      if (k.name === 'br') return [{ is: 'break' }];
      if (k.name === 'input') return [{ is: 'text', text: 'checked' in k.attrs ? '☒' : '☐', ...look }];
      if (k.name === 'img') { const p = places[+(k.attrs.src ?? '').replace('picture:', '')]; return p && p.at !== null ? [{ is: 'picture', at: p.at, alt: p.alt, ...p.wide && { wide: p.wide }, ...look.link && { link: look.link } }] : []; }
      if (k.name === 'a') {
        const own: Inline[] = k.attrs.id && !/^(foot|end)note-ref-/.test(k.attrs.id) ? [{ is: 'anchor', id: k.attrs.id }] : [], to = k.attrs.href ?? '';
        if (/^#(foot|end)note-ref-/.test(to)) return [];
        if (/^#(foot|end)note-\d/.test(to)) return [{ is: 'note', at: number(to.slice(1)) }];
        const link = safeLink(to);
        return [...own, ...text(k.kids, link ? { ...look, link } : look)];
      }
      const more = LOOKS[k.name];
      return text(k.kids, more ? { ...look, [more]: true } : look);
    });
  }
  function blocks(kids: Kid[]): Block[] {
    const out: Block[] = [];
    let run: Kid[] = [];
    const flush = () => { const t = text(run, {}); if (t.length) out.push({ is: 'text', text: t }); run = []; };
    for (const k of kids) {
      if (!isEl(k) || !BLOCK.has(k.name)) { run.push(k); continue; }
      flush();
      if (k.name === 'p') {
        if (textOf(k) === RULE) { out.push({ is: 'rule' }); continue; }
        const t = text(k.kids, {});
        if (t.length) out.push({ is: 'text', text: t });
      } else if (k.name === 'blockquote') out.push({ is: 'quote', blocks: blocks(k.kids) });
      else if (k.name === 'div') out.push(...blocks(k.kids));
      else if (k.name === 'ul' || k.name === 'ol') {
        const items = k.kids.filter(isEl), note = items.filter(i => /^(foot|end)note-\d/.test(i.attrs.id ?? ''));
        for (const n of note) notes[number(n.attrs.id!)] = blocks(n.kids);
        if (items.length > note.length) {
          const list = items.filter(i => !note.includes(i)).map(i => blocks(i.kids)), only = list.length === 1 && list[0]!.length === 1 ? list[0]![0]! : null;
          // a list that starts some steps deep: the empty ones around it say nothing
          out.push(only?.is === 'list' ? only : { is: 'list', ordered: k.name === 'ol', items: list });
        }
      } else if (k.name === 'table') {
        const row = (r: El): Cell[] => r.kids.filter(isEl).map(c => ({ blocks: blocks(c.kids), cols: Math.min(200, Math.max(1, +(c.attrs.colspan ?? 1) || 1)), rows: Math.min(5000, Math.max(1, +(c.attrs.rowspan ?? 1) || 1)) }));
        const head = child(k, 'thead')?.kids.filter(isEl) ?? [], rows = [...head, ...k.kids.filter(isEl).flatMap(b => b.name === 'tr' ? [b] : b.name === 'thead' ? [] : b.kids.filter(isEl))].map(row);
        if (facts) { facts.tables++; facts.joined ||= rows.some(r => r.some(c => c.cols > 1 || c.rows > 1)); }
        out.push({ is: 'table', head: head.length, rows });
      } else out.push({ is: 'heading', level: +k.name[1]!, text: text(k.kids, {}) });
    }
    flush();
    return out;
  }
  const own = blocks(html.kids);
  return { title: '', blocks: own, notes: Array.from({ length: numbers.size }, (_, i) => notes[i] ?? []), pictures: [] };
}
