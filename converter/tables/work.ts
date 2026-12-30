// The work, in a worker: the page stays quick, and Stop ends it at once. Nothing of a file is run, and no address in it is fetched.
import { lookAt, open, turn } from './convert.ts';
import type { Goal, Look } from './words.ts';
import { Refused } from './zip-read.ts';

export type Ask = { do: 'look'; file: Blob } | { do: 'turn'; file: Blob; name: string; to: Goal };
/** step: how many of the three are done. bad: a key of WHY in words.ts. */
export type Answer = { says: Look } | { step: number } | { done: File } | { bad: string };
const tell = (answer: Answer) => postMessage(answer);

onmessage = async ({ data }: MessageEvent<Ask>) => {
  try {
    const bytes = new Uint8Array(await data.file.arrayBuffer().catch(() => { throw new Refused('unread'); }));
    if (data.do === 'turn') tell({ step: 1 });
    const { kind, book } = await open(bytes);
    if (data.do === 'look') return tell({ says: lookAt(kind, book) });
    tell({ step: 2 });
    const done = await turn(book, data.name, data.to);
    tell({ step: 3 });
    tell({ done });
  } catch (e) { tell({ bad: e instanceof Refused ? e.why : 'large' }); }
};
