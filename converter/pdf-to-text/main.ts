// The text of a PDF as DOCX, TXT or Markdown. The screens are kit/pages.ts; here is what is said and what is done.
import { Failed, pagesPage, Refused, type Job, type Leaf } from '../../kit/pages.ts';
import { count, newName, pagesOf } from '../../kit/pages-words.ts';
import { readPdf, type PdfSource } from '../../kit/pdf-source.ts';
import { resultPage, type Result } from '../../kit/result.ts';
import { unzip } from '../../kit/zip.ts';
import { check } from './check.ts';
import { textOf, TooMuch, TooSlow } from './read.ts';
import { blocks, readable, UNKNOWN, unmapped, type Item } from './text.ts';
import { about, END, NAME, type Found } from './words.ts';
import { DOCX, type Kind } from './write.ts';

interface TextSource extends PdfSource { items: Item[][]; found: Found[] }

async function read(file: File, off: AbortSignal): Promise<TextSource> {
  const pdf = await readPdf(file, off);
  try {
    const { items: raw, notes, doubted } = await textOf(file, off), bad = unmapped(raw), items = raw.map(page => readable(page, bad));
    // the order is read once here, to say before the start where it cannot be told
    let doubt = false;
    const unsure = items.map(page => { doubt = false; blocks(page, () => { doubt = true; }); return doubt; });
    const found = items.map((page, n): Found => ({ unsure: unsure[n]!, note: notes[n]!, doubted: raw[n]!.some(i => doubted.has(i.f) && !bad.has(i.f) && i.s.trim()), none: !page.length, unmapped: raw[n]!.some(i => bad.has(i.f) && i.s.trim()), signs: page.some(i => i.s.includes(UNKNOWN)), form: pdf.pdf.has.form }));
    return { ...pdf, items, found };
  } catch (e) {
    pdf.close();
    if (e instanceof TooMuch) throw new Refused('PDF', 'This PDF has more text than hikite takes at one time: 2,000,000 signs. Save a part of it as a new file in the program that you read it with.');
    if (e instanceof TooSlow) throw new Refused('PDF', 'The text of this PDF does not come out in a minute, so hikite stopped. Print it as a new PDF in the program that you read it with, and give that one.');
    off.throwIfAborted();
    throw new Refused('PDF', 'The text of this PDF cannot be read: a part of it is broken. Print it as a new PDF in the program that you read it with, and give that one.');
  }
}
const facts = (leaves: Leaf<TextSource>[]) => leaves.map(l => ({ ticked: l.ticked, ...l.source.found[l.at]! }));

async function make({ goal, leaves, off, step }: Job<TextSource>): Promise<Result> {
  const kind = goal as Kind, ticked = leaves.filter(l => l.ticked), { source } = leaves[0]!, pages = (ticked.length ? ticked : leaves).map(l => source.items[l.at]!), name = source.file.name;
  const worker = new Worker(new URL('./work.ts', import.meta.url), { type: 'module' });
  let made: Blob;
  try {
    made = await new Promise<Blob>((ok, no) => {
      off.addEventListener('abort', () => no(off.reason), { once: true });
      worker.onmessage = ({ data }: MessageEvent<Blob | null>) => { if (data) ok(data); else no(new Failed('There is not enough room in this browser for this much text.')); };
      worker.onerror = () => no(new Failed('There is not enough room in this browser for this much text.'));
      worker.postMessage({ pages, kind });
    });
  } finally { worker.terminate(); }
  step(.6);
  // it is opened again: every letter that was read stands in it
  const words = await check(made, kind, pages, async blob => new TextDecoder().decode(unzip(new Uint8Array(await blob.arrayBuffer())).get('word/document.xml')));
  off.throwIfAborted();
  if (words === null) throw new Failed('The new file was not right when it was opened again, so nothing is kept.');
  step(1);
  return { file: new File([made], newName(name, '', END[kind]), { type: kind }), was: source.file, size: `${count(words)} ${words === 1 ? 'word' : 'words'} from ${pagesOf(pages.length)}`, lost: about(kind, facts(leaves)).lost, seen: false };
}

pagesPage<TextSource>({
  id: 'pdf-to-text', accept: 'application/pdf,.pdf', many: false, engines: ['pdfjs'], result: resultPage,
  words: { choose: 'Choose a PDF', more: 'Another file', hint: 'Give a PDF. The layout is lost: only text comes out. It stays on your device.', working: goal => `Writing the ${NAME[goal as Kind]}. It is opened once, to check it. The PDF stays as it is.` },
  goals: ([DOCX, 'text/plain', 'text/markdown'] as const).map(value => ({ value, name: NAME[value] })),
  read,
  about: (goal, leaves) => about(goal as Kind, facts(leaves)),
  make,
});
