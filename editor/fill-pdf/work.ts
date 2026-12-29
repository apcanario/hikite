// The writer, in a worker: the page stays quick, and Stop ends it at once. It gets a copy of the bytes and never the original.
import engineAt from '../../kit/pdf-lib/pdf-lib.esm.min.js?url';
import { face } from './face.ts';
import { open, says, write, type Plan, type Says } from './write.ts';

export type Ask = { do: 'look'; file: Blob } | { do: 'write'; file: Blob; plan: Plan; letters: ArrayBuffer };
export type Answer = { says: Says } | { done: Uint8Array<ArrayBuffer> } | { bad: string };

onmessage = async ({ data }: MessageEvent<Ask>) => {
  try {
    const lib = await import(/* @vite-ignore */ new URL(engineAt, self.location.href).href) as typeof import('../../kit/pdf-lib/pdf-lib.esm.min.js'), bytes = new Uint8Array(await data.file.arrayBuffer());
    if (data.do === 'look') return postMessage({ says: says(lib, await open(lib, bytes)) } satisfies Answer);
    const done = await write(lib, bytes, data.plan, face(new Uint8Array(data.letters))) as Uint8Array<ArrayBuffer>;
    postMessage({ done } satisfies Answer, { transfer: [done.buffer] });
  } catch (e) { postMessage({ bad: String(e) } satisfies Answer); }
};
