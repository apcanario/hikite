// The work, beside the page: reads the file, and writes it as what a person chose. The text stays here between the two.
import parsersAt from './parsers/parsers.js?url&no-inline';
import { everything, letters, wordsOf } from '../../kit/doc.ts';
import { lookAt } from '../../kit/doc-picture.ts';
import { epub, html, markdownFile, picturesIn, plain } from '../../kit/doc-write.ts';
import { devicePen, loadPdfEngine, normalFace } from '../../kit/pdf-engine.ts';
import { foreign, writePdf } from '../../kit/pdf-write.ts';
import { docx } from './docx.ts';
import { NoText, PDF_MOST, readText, weight, type Facts, type Parsers, type Read, type Why } from './read.ts';
import { DOCX, type Goal } from './words.ts';

export type Ask = { do: 'read'; file: Blob; name: string } | { do: 'make'; to: Goal; name: string };
export type Answer = { used: string } | { facts: Facts } | { step: number } | { done: Blob; must: { letters: Map<string, number>; pictures: number } } | { bad: Why | 'unread' | 'off' | 'failed' | 'heavy' };

const tell = (answer: Answer) => postMessage(answer);
/** An engine that did not come, for there is no network. */
class Off extends Error {}
const off = () => { throw new Off(); };
const pen = devicePen();
let now: Read | null = null;

async function read(file: Blob, name: string): Promise<void> {
  now = null;
  const bytes = await file.arrayBuffer().catch(() => null);
  if (!bytes) return tell({ bad: 'unread' });
  const [face, parsers] = await Promise.all([normalFace(), import(/* @vite-ignore */ new URL(parsersAt, self.location.href).href)]).catch(off) as [Uint8Array, Parsers];
  tell({ used: 'parsers' });
  now = await readText(new Uint8Array(bytes), name, parsers, lookAt);
  now.facts.drawn = foreign(now.doc, face);
  now.facts.missing = now.facts.drawn.filter(c => !pen.has(c));
  tell({ facts: now.facts });
}
async function make(to: Goal, name: string): Promise<void> {
  const { doc } = now!, must = { letters: letters(wordsOf(everything(doc))), pictures: picturesIn(doc) };
  tell({ step: 1 });
  let done: Blob;
  if (to === 'application/pdf') {
    // said at once: the engine would take the memory of the tab, and the page with it
    if (weight(doc) > PDF_MOST) return tell({ bad: 'heavy' });
    const engine = await loadPdfEngine().catch(off);
    const { bytes, pictures } = await writePdf(doc, engine, pen);
    done = new Blob([bytes], { type: to }); must.pictures = pictures;
    tell({ used: 'pdfmake' });
  } else {
    done = to === DOCX ? await docx(doc) : to === 'text/html' ? await html(doc, name) : to === 'text/markdown' ? await markdownFile(doc, name) : to === 'text/plain' ? new Blob([plain(doc)], { type: to }) : await epub(doc, name);
    if (to === 'text/plain') must.pictures = 0;
  }
  tell({ step: 2 });
  tell({ done, must });
}
onmessage = ({ data }: MessageEvent<Ask>) => void (data.do === 'read' ? read(data.file, data.name) : make(data.to, data.name)).catch((e: unknown) => tell({ bad: e instanceof NoText ? e.why : e instanceof Off ? 'off' : e instanceof RangeError ? 'large' : 'failed' }));
