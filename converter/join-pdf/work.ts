// The work, in a worker: the page stays quick, and Stop ends it at once. It gets copies of the files and never writes to an original.
import engineAt from '../../kit/pdf-lib/pdf-lib.esm.min.js?url&no-inline';
import { drawnIn, NoLetters, open, write, type Drawn, type Take } from './copy.ts';

export interface Ask { files: Blob[]; outputs: Take[][] }
/** One new file after the other, then `end`. `bad`: the engine cannot read or write it. `letters`: a form has words that it cannot draw. */
export type Answer = { made: Blob } | { end: true; /** Of each file: the fields that were drawn here. */ drawn: Drawn[][] } | { bad: string } | { letters: true };
const tell = (answer: Answer) => postMessage(answer);

onmessage = async ({ data }: MessageEvent<Ask>) => {
  try {
    const lib = await import(/* @vite-ignore */ new URL(engineAt, self.location.href).href) as typeof import('../../kit/pdf-lib/pdf-lib.esm.min.js');
    const docs = [];
    for (const file of data.files) docs.push(await open(lib, await file.arrayBuffer()));
    for (const pages of data.outputs) tell({ made: new Blob([(await write(lib, docs, pages)).slice()], { type: 'application/pdf' }) });
    tell({ end: true, drawn: docs.map(drawnIn) });
  } catch (e) { tell(e instanceof NoLetters ? { letters: true } : { bad: String(e) }); }
};
