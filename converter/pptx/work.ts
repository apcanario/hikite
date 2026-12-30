// The work, beside the page: reads the PPTX, and writes it as what a person chose. The presentation stays here between the two.
import { everything, letters, wordsOf } from '../../kit/doc.ts';
import { devicePen, loadPdfEngine, normalFace } from '../../kit/pdf-engine.ts';
import { foreign, writePdf } from '../../kit/pdf-write.ts';
import { html, markdownFile, picturesIn, plain } from '../docx/write.ts';
import { lookAt } from './picture.ts';
import { NoPptx, readPptx, type Facts, type Read, type Why } from './read.ts';
import type { Goal } from './words.ts';

export type Ask = { do: 'read'; file: Blob } | { do: 'make'; to: Goal; name: string };
/** What the new file must hold. */
export interface Must { letters: Map<string, number>; pictures: number }
export type Answer = { used: string } | { facts: Facts } | { step: number } | { done: Blob; must: Must } | { bad: Why | 'unread' | 'off' | 'failed' };

const tell = (answer: Answer) => postMessage(answer);
/** An engine that did not come, for there is no network. */
class Off extends Error {}
const off = () => { throw new Off(); };
const pen = devicePen();
let now: Read | null = null;

async function read(file: Blob): Promise<void> {
  now = null;
  const bytes = await file.arrayBuffer().catch(() => null);
  if (!bytes) return tell({ bad: 'unread' });
  const face = await normalFace().catch(off);
  now = await readPptx(new Blob([bytes]), lookAt);
  now.facts.drawn = foreign(now.doc, face);
  now.facts.missing = now.facts.drawn.filter(c => !pen.has(c));
  tell({ facts: now.facts });
}
async function make(to: Goal, name: string): Promise<void> {
  const { doc } = now!, must: Must = { letters: letters(wordsOf(everything(doc))), pictures: picturesIn(doc) };
  tell({ step: 1 });
  let done: Blob;
  if (to === 'application/pdf') {
    const engine = await loadPdfEngine().catch(off);
    const { bytes, pictures } = await writePdf(doc, engine, pen);
    done = new Blob([bytes], { type: to }); must.pictures = pictures;
    tell({ used: 'pdfmake' });
  } else {
    done = to === 'text/html' ? await html(doc, name) : to === 'text/markdown' ? await markdownFile(doc, name) : new Blob([plain(doc)], { type: to });
    if (to === 'text/plain') must.pictures = 0;
  }
  tell({ step: 2 });
  tell({ done, must });
}
onmessage = ({ data }: MessageEvent<Ask>) => void (data.do === 'read' ? read(data.file) : make(data.to, data.name)).catch((e: unknown) => tell({ bad: e instanceof NoPptx ? e.why : e instanceof Off ? 'off' : e instanceof RangeError ? 'large' : 'failed' }));
