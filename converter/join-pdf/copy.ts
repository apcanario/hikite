// Pages of PDFs into a new PDF, by pdf-lib. What pdf-lib leaves to its user is done here: a page that is taken brings no other page with it, what is filled in stays to be read, and a hidden layer stays hidden.
// The engine is given, so that a unit test can run this with no worker.
import type { PDFArray, PDFContext, PDFDict, PDFDocument, PDFField, PDFNumber, PDFObject, PDFRef, PDFStream } from '../../kit/pdf-lib/pdf-lib.esm.min.js';
type Lib = typeof import('../../kit/pdf-lib/pdf-lib.esm.min.js');
/** Page `at` of file `source`, both from 0, with the turn that a person gave it. */
export interface Take { source: number; at: number; turned: number }

/** A field holds letters that the font of a form does not have, and its file has no drawing of them. */
export class NoLetters extends Error {}

/** Where a field was drawn here, on page `at`: the check of the result does not compare that place with the original, which may show nothing there. */
export interface Drawn { at: number; box: [number, number, number, number] }
const places = new WeakMap<PDFDocument, Drawn[]>();
export const drawnIn = (doc: PDFDocument): Drawn[] => places.get(doc) ?? [];

export async function open(lib: Lib, bytes: ArrayBuffer): Promise<PDFDocument> {
  const doc = await lib.PDFDocument.load(bytes, { updateMetadata: false });
  draw(lib, doc);
  await doc.flush(); // the font of the new drawings goes into the file only now
  settle(lib, doc);
  return doc;
}

/** The words in a form are often not drawn in the file, or the drawing is old and the reader has to make a new one. The form does not come with a page, so they are drawn here. */
function draw(lib: Lib, doc: PDFDocument): void {
  const { PDFName, PDFDict } = lib, N = (word: string) => PDFName.of(word), { context } = doc, own = context.lookup(doc.catalog.get(N('AcroForm')));
  if (!(own instanceof PDFDict)) return;
  const all = String(context.lookup(own.get(N('NeedAppearances')))) === 'true', form = doc.getForm(), here: Drawn[] = [], notes = doc.getPages().map(p => { const list = context.lookup(p.node.get(N('Annots'))); return list instanceof lib.PDFArray ? list.asArray().map(o => context.lookup(o)) : []; });
  places.set(doc, here);
  // pdf-lib reads the size of the letters only where it stands plainly, at the field: not "\\057Helv 12 Tf", and not that of the whole form
  const look = (dict: PDFDict | undefined): PDFObject | undefined => { const own = context.lookup(dict?.get(N('DA'))); if (own || !dict) return own; const up = context.lookup(dict.get(N('Parent'))); return up instanceof PDFDict ? look(up) : undefined; };
  const plain = (dict: PDFDict) => { const one = look(dict) ?? context.lookup(own.get(N('DA'))); if (one instanceof lib.PDFString || one instanceof lib.PDFHexString) dict.set(N('DA'), lib.PDFString.of(one.decodeText())); };
  /** Is there a drawing with words in it? */
  const isDrawn = (field: PDFField) => field.acroField.getWidgets().every(({ dict }) => {
    const box = context.lookup(dict.get(N('AP'))), one = box instanceof PDFDict ? context.lookup(box.get(N('N'))) : undefined;
    try { return one instanceof lib.PDFRawStream && /T[jJ]|\bDo\b/.test(latin(lib.decodePDFRawStream(one).decode())); } catch { return false; }
  });
  for (const field of form.getFields()) {
    const words = !!(field.getText || field.getSelected && 'addOptions' in field); // a list too; a box to tick has no words
    let value = '';
    try { value = [field.getText?.() ?? (words ? field.getSelected?.() : '') ?? ''].flat().join(''); } catch { continue; } // words with their own look: what is drawn stays
    if (field.isPassword?.() || !(all && words && value || field.needsAppearancesUpdate())) continue;
    const boxes = field.acroField.getWidgets().map(w => w.dict);
    for (const dict of [field.acroField.dict, ...boxes]) plain(dict);
    try {
      field.defaultUpdateAppearances(form.getDefaultFont());
      if (value.trim()) for (const dict of boxes) { const at = notes.findIndex(all => all.includes(dict)), rect = context.lookup(dict.get(N('Rect'))); if (at >= 0 && rect instanceof lib.PDFArray) here.push({ at, box: rect.asArray().map(n => (context.lookup(n) as PDFNumber).asNumber()) as Drawn['box'] }); }
    } catch { if (value.trim() && !isDrawn(field)) throw new NoLetters(value); }
  }
}

/** Makes each page stand alone. */
function settle(lib: Lib, doc: PDFDocument): void {
  const { PDFName, PDFDict, PDFArray, PDFStream } = lib, { context } = doc, N = (word: string) => PDFName.of(word);
  const dict = (o: PDFObject | undefined): PDFDict | undefined => { const one = context.lookup(o); return one instanceof PDFDict ? one : undefined; };
  const word = (o: PDFObject | undefined) => { const one = context.lookup(o); return one instanceof PDFName ? one.asString() : ''; };
  const seen = new Map<PDFObject, number>(), pages = doc.getPages();
  const drawings = (page: PDFDict) => dict(dict((page as unknown as { getInheritableAttribute(k: PDFObject): PDFObject | undefined }).getInheritableAttribute(N('Resources')))?.get(N('XObject')));
  for (const page of pages) { const own = drawings(page.node); if (own) seen.set(own, (seen.get(own) ?? 0) + 1); }
  for (const { node: page } of pages) {
    for (const key of ['B', 'StructParents', 'Tabs', 'AA', 'Metadata', 'PieceInfo', 'AF']) page.delete(N(key));
    const notes = context.lookup(page.get(N('Annots')));
    if (notes instanceof PDFArray) {
      const kept = notes.asArray().filter(ref => {
        const note = dict(ref);
        if (!note) return false;
        const kind = word(note.get(N('Subtype')));
        if (kind === '/Popup') return false; // the words are in the note that it belongs to
        if (kind === '/Link') {
          // a link to the web stays. One to another page would bring that page into the new file, unseen
          const does = dict(note.get(N('A')));
          if (word(does?.get(N('S'))) !== '/URI') return false;
          note.set(N('A'), context.obj({ S: 'URI', URI: does!.get(N('URI')) }));
        } else note.delete(N('A'));
        if (kind === '/Widget') {
          // the drawing of a field, without the field. A locked stamp is shown by each reader
          const drawn = dict(note.get(N('AP'))), now = drawn && context.lookup(drawn.get(N('N')));
          const state = now instanceof PDFDict ? now.get(note.get(N('AS')) as never ?? N('Off')) : drawn?.get(N('N'));
          if (!(context.lookup(state) instanceof PDFStream)) return false;
          for (const [key] of note.entries()) if (!['/Rect', '/F', '/BS', '/Border', '/OC', '/M', '/NM'].includes(key.asString())) note.delete(key);
          const flags = context.lookup(note.get(N('F')));
          note.set(N('Type'), N('Annot')); note.set(N('Subtype'), N('Stamp')); note.set(N('AP'), context.obj({ N: state }));
          note.set(N('F'), lib.PDFNumber.of((flags instanceof lib.PDFNumber ? flags.asNumber() : 4) | 0b11000000)); // read only, and locked
        }
        for (const key of ['P', 'Parent', 'AA', 'Dest', 'Popup', 'StructParent', 'IRT']) note.delete(N(key));
        return true;
      });
      if (kept.length) page.set(N('Annots'), context.obj(kept)); else page.delete(N('Annots'));
    }
    prune(page);
  }

  /** Some writers give all pages one list of pictures. A page would bring the pictures of the others, also of one that a person has deleted. So each page gets its own list, of what it draws. */
  function prune(page: PDFDict): void {
    const all = drawings(page), res = dict((page as unknown as { getInheritableAttribute(k: PDFObject): PDFObject | undefined }).getInheritableAttribute(N('Resources')));
    if (!all || !res || seen.get(all)! < 2) return;
    const body = context.lookup(page.get(N('Contents'))), streams = body instanceof PDFArray ? body.asArray().map(r => context.lookup(r)) : [body];
    let words = '';
    try { for (const s of streams) if (s instanceof lib.PDFRawStream) words += `${latin(lib.decodePDFRawStream(s).decode())}\n`; else if (s) return; } catch { return; } // not read: nothing is left out
    const named = new Set([...words.matchAll(/\/([^\s/()<>[\]{}%]+)\s+Do\b/g)].map(m => N(m[1]!)));
    const used = all.entries().filter(([key]) => named.has(key));
    // a drawing inside it with no list of its own takes from that of the page
    if (used.some(([, o]) => { const one = context.lookup(o) as PDFStream | undefined; return word(one?.dict?.get(N('Subtype'))) === '/Form' && !one!.dict.has(N('Resources')); })) return;
    const own = res.clone(context), list = context.obj({}) as PDFDict;
    for (const [key, o] of used) list.set(key, o);
    own.set(N('XObject'), list); page.set(N('Resources'), own);
  }
}
const latin = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return s; };

/** Writes one PDF of these pages, in this order. */
export async function write(lib: Lib, docs: PDFDocument[], pages: Take[]): Promise<Uint8Array> {
  const { PDFName, PDFDict, PDFNumber } = lib, N = (word: string) => PDFName.of(word), out = await lib.PDFDocument.create({ updateMetadata: false });
  // one copier for each file: what two pages share, as a font, comes one time
  const copiers = new Map(docs.map(doc => [doc, lib.PDFObjectCopier.for(doc.context, out.context)]));
  for (const { source, at, turned } of pages) {
    const doc = docs[source]!, from = doc.getPages()[at]!, node = copiers.get(doc)!.copy(from.node), page = lib.PDFPage.of(node, out.context.register(node), out);
    out.addPage(page);
    node.set(N('Rotate'), PDFNumber.of(((from.getRotation().angle + turned) % 360 + 360) % 360));
  }
  const used = [...new Set(pages.map(p => docs[p.source]!))], hidden = used.flatMap(doc => layers(doc)), ons = hidden.flatMap(h => h.all);
  if (ons.length) out.catalog.set(N('OCProperties'), out.context.obj({ OCGs: ons, D: { ON: ons.filter(o => !hidden.some(h => h.off.includes(o))), OFF: hidden.flatMap(h => h.off), Order: ons } }));
  return out.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false });

  /** The layers of a file, and which of them are off. Without this list a reader shows all of them. */
  function layers(doc: PDFDocument): { all: PDFRef[]; off: PDFRef[] } {
    const { context } = doc, copier = copiers.get(doc)!, list = (o: PDFObject | undefined, c: PDFContext = context) => { const one = c.lookup(o); return one instanceof lib.PDFArray ? (one as PDFArray).asArray() : []; };
    const all = context.lookup(doc.catalog.get(N('OCProperties')));
    if (!(all instanceof PDFDict)) return { all: [], off: [] };
    const now = context.lookup(all.get(N('D'))), state = now instanceof PDFDict ? now : undefined, none = context.lookup(state?.get(N('BaseState'))), on = list(state?.get(N('ON'))), groups = list(all.get(N('OCGs')));
    const off = none instanceof PDFName && none.asString() === '/OFF' ? groups.filter(g => !on.includes(g)) : list(state?.get(N('OFF')));
    return { all: groups.map(g => copier.copy(g) as PDFRef), off: off.map(g => copier.copy(g) as PDFRef) };
  }
}
