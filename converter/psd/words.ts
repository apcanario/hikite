// What a person reads: what comes out, what is lost in it or can look different, why a file is refused, and the names of the new files.
import type { Head, Refused } from './file.ts';
import type { Differs } from './psd.ts';

export type Goal = 'picture' | 'layers';
export const NAME: Record<Goal, string> = { picture: 'Picture', layers: 'Layers' };
/** What the page knows of an open file. */
export interface Facts { head: Head; differs: Differs; layers: { name: string; hidden: boolean }[] }

export const count = (n: number) => n.toLocaleString('en');
const many = (n: number, one: string, more = `${one}s`) => `${count(n)} ${n === 1 ? one : more}`;

export interface About { good: string; lost: string[]; /** why this does not go for this file */ no: string }
export function about({ head, differs: d, layers }: Facts, goal: Goal): About {
  const lost: string[] = [];
  // the colours, for both
  const colours: string[] = [];
  if (head.mode === 'cmyk') colours.push('The colours of print: they can look different on a screen');
  if (head.mode === 'grey') colours.push('The profile of the greys, if there is one: they can look a little lighter or darker');
  if (head.depth > 8) colours.push(`The finest steps between colours: ${head.depth} bits become 8`);
  if (head.depth === 32) colours.push('The very bright parts of 32 bits: they stop at white, and the rest can look different');
  if (goal === 'picture') {
    const good = 'The whole picture as it was saved in the file, at full size.';
    if (head.flat === 'none') return { good, lost, no: 'This PSD has no flat picture: it was saved without one. Take its layers, or save it again with "Maximize compatibility".' };
    if (head.flat === 'packed') return { good, lost, no: 'The flat picture of this PSD is packed in a way that hikite does not read. Take its layers.' };
    if (layers.length) lost.push('The layers: they become one picture');
    return { good, lost: [...lost, ...colours, 'All notes in the file, as date and author'], no: '' };
  }
  const good = `A ZIP with ${many(layers.length, 'PNG')}, one for each layer, at its own size.`;
  if (!layers.length) return { good, lost, no: head.layers || d.empty ? 'No layer of this PSD has a picture of its own.' : 'This PSD has no layers, only its flat picture.' };
  lost.push('Where each layer lies in the whole picture');
  if (d.effects) lost.push(`Effects, as shadows: ${many(d.effects, 'layer')} can look different`);
  if (d.masks) lost.push(`Masks are not applied: ${many(d.masks, 'layer')} can show more`);
  if (d.clipping) lost.push(`Clipping is not applied: ${many(d.clipping, 'layer')} can show more`);
  if (d.blend) lost.push(`The way ${many(d.blend, 'layer mixes', 'layers mix')} with what is below`);
  if (d.see) lost.push(`The see-through setting of ${many(d.see, 'layer')}: each PNG is at full strength`);
  if (d.text) lost.push(`${many(d.text, 'text layer')}: a picture of the text as the file has it, which can be old`);
  if (d.smart) lost.push(`${many(d.smart, 'placed file')} (smart object): only its picture in the PSD`);
  if (d.groups) lost.push(`${many(d.groups, 'group')}: only its name stays, in the names of its layers`);
  if (d.empty) lost.push(`${many(d.empty, 'layer')} with no dots of its own, as an empty or adjustment layer: left out`);
  if (d.hidden) lost.push(`${many(d.hidden, 'hidden layer')}: in the ZIP too, with "hidden" in the name`);
  return { good, lost: [...lost, ...colours], no: '' };
}

/** A name of a layer as a part of a file name: no path, no sign that a system refuses, not too long. */
export function safe(name: string): string {
  const clean = name.replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/[/\\<>:"|?*]/g, ' ').replace(/\.{2,}/g, '.').replace(/\s+/g, ' ');
  return [...clean].slice(0, 60).join('').replace(/^[. ]+|[. ]+$/g, '') || 'layer';
}
/** The names in the ZIP. The number is the place from the top, so two layers with one name never overwrite each other. */
export const layerNames = (layers: { name: string; hidden: boolean }[]) => layers.map((l, i) =>
  `${String(i + 1).padStart(String(layers.length).length < 2 ? 2 : String(layers.length).length, '0')} ${safe(l.name)}${l.hidden ? ' (hidden)' : ''}.png`);
/** The name of the new file. It is never that of the original. */
export function newName(name: string, goal: Goal): string {
  const base = name.replace(/\.[\p{L}\p{N}]{1,5}$/u, '') || 'picture';
  return goal === 'layers' ? `${base}-layers.zip` : name.toLowerCase() === `${base}.png`.toLowerCase() ? `${base}-new.png` : `${base}.png`;
}
export function refusal(why: Refused['why'], says: string): string {
  if (why === 'empty') return 'This file is empty. Copy it again from where it came.';
  if (why === 'other') return 'This is no PSD. This tool reads the files of Photoshop: PSD and PSB.';
  if (why === 'broken') return 'This PSD is broken, or a part of it is missing. Copy it again from where it came.';
  if (why === 'mode') return `The colours of this PSD are ${says}, and hikite does not read that yet. Change it to RGB in the program that made it.`;
  if (why === 'layers' && says === 'records') return 'This PSD lists too many layers and groups for hikite. Merge some of them in the program that made it.';
  if (why === 'layers') return `This PSD has ${says} layers, and hikite takes 500. Merge some of them in the program that made it.`;
  if (says === 'file') return 'This file is larger than 1 GB. That is too much for a browser. Save a smaller copy in the program that made it.';
  if (says === 'layers') return 'The layers of this PSD are too large for a browser together. Merge some of them, or make it smaller.';
  return `This picture is too large for a browser: ${says}. Make it smaller in the program that made it.`;
}
