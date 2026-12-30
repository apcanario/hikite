// The new file is read again: the letters that it holds are those that were read from the PDF, each as often. Spaces and hyphens do not count, for lines were joined.
import type { Item } from './text.ts';
import { DOCX, type Kind } from './write.ts';

const letters = (s: string) => [...s.replace(/[\s\-\u2010\u00ad]/g, '')].sort().join('');
const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"' };
/** The words of the file, or null when it does not hold what it should. `xml`: the text of word/document.xml of a DOCX. */
export async function check(made: Blob, kind: Kind, pages: Item[][], xml: (made: Blob) => Promise<string>): Promise<number | null> {
  let text: string;
  if (kind === DOCX) {
    const doc = await xml(made);
    if (!doc.endsWith('</w:body></w:document>')) return null;
    text = doc.replace(/<\/w:p>|<w:br\/>/g, '\n').replace(/<[^>]*>/g, '').replace(/&(amp|lt|gt|quot);/g, (_, e: string) => entities[e]!);
  } else {
    text = new TextDecoder('utf-8', { fatal: true }).decode(await made.arrayBuffer());
    if (kind === 'text/markdown') text = text.replace(/\\\n/g, '\n').replace(/\\([!-/:-@[-`{-~])/g, '$1');
  }
  return letters(text) === letters(pages.flatMap(p => p.map(i => i.s)).join('')) ? text.split(/\s+/).filter(Boolean).length : null;
}
