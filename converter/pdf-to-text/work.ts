// The work, off the page: the pieces of text of each page are put in order and written as one file.
import { blocks, type Item } from './text.ts';
import { write, type Kind } from './write.ts';

onmessage = async ({ data: { pages, kind } }: MessageEvent<{ pages: Item[][]; kind: Kind }>) => {
  try { postMessage(await write(kind, pages.map(page => blocks(page)))); } catch { postMessage(null); }
};
