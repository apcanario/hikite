// What a person reads: why a file does not go, what is lost, sizes, and the type that a name asks for.
import { METHODS, type Bad, type Entry, type Listing, type Why } from './read.ts';

/** The most that one take unpacks, in bytes: into the memory of the browser, and into a folder. */
export const ONE = 1_000_000_000, ALL = 4_000_000_000;
/** What one new ZIP or 7Z holds: what was tried, and what is read back. */
export const MADE = 5_000_000_000, MADE_FILES = 100_000;
export type Kind = 'ZIP' | '7Z';
/** With no way to write a folder, each file is a download of its own. */
export const DOWNLOADS = 20;

export const count = (n: number) => n.toLocaleString('en');
export const files = (n: number) => n === 1 ? '1 file' : `${count(n)} files`;
export function size(bytes: number): string {
  if (bytes < 1000) return `${bytes} B`;
  const at = Math.min(3, Math.floor(Math.log10(bytes) / 3));
  return `${(bytes / 1000 ** at).toLocaleString('en', { maximumFractionDigits: bytes / 1000 ** at < 10 ? 1 : 0 })} ${['B', 'KB', 'MB', 'GB'][at]}`;
}
/** A long name keeps its start and its end. */
export const short = (name: string) => name.length > 60 ? `${name.slice(0, 40)}…${name.slice(-18)}` : name;

const TYPES: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', heif: 'image/heif', tif: 'image/tiff', tiff: 'image/tiff', bmp: 'image/bmp', svg: 'image/svg+xml',
  pdf: 'application/pdf', txt: 'text/plain', md: 'text/markdown', csv: 'text/csv', html: 'text/html', htm: 'text/html', json: 'application/json', zip: 'application/zip',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  epub: 'application/epub+zip', mp3: 'audio/mpeg', mp4: 'video/mp4', mov: 'video/quicktime', wav: 'audio/wav',
};
/** By the end of the name only: what is inside is not looked at. An unknown end is called by itself. */
export function typeOf(name: string): string {
  const end = /\.([a-z0-9]{1,5})$/i.exec(name)?.[1]?.toLowerCase();
  return end ? TYPES[end] ?? `application/x-${end}` : 'application/x-file';
}

/** Why the ZIP itself does not open. `start`: its first letters. */
export function refusal(why: Why, bytes: number, start = ''): string {
  if (!bytes) return 'This file is empty. Copy it again from where it came.';
  if (why === 'no-zip') {
    const other = start.startsWith('Rar!') ? 'RAR' : start.startsWith('7z\xbc\xaf') ? '7Z' : '';
    return other ? `Inside, this file is ${other}. hikite does not open that yet. It opens ZIP.` : 'This is no ZIP.';
  }
  if (why === 'parts') return 'This is one part of a ZIP that was cut into many files. Join them in the program that made them.';
  if (why === 'many') return 'This ZIP holds more than 100,000 files. That is more than hikite lists.';
  if (why === 'unread') return 'The browser could not read this file. Try it again, or copy it to this device first.';
  return 'This ZIP is broken, or a part of it is missing. Copy it again from where it came.';
}
/** Why one file does not come out. */
export function problem(bad: Pick<Bad, 'why' | 'file'>, entry?: Entry, folder = false): string {
  const name = short(bad.file);
  switch (bad.why) {
    case 'sum': return `${name} is damaged: its checksum is wrong. It is not saved.`;
    case 'longer': return `${name} unpacks to more than the ZIP says, so it was stopped. It is not saved.`;
    case 'shorter': return `${name} is shorter than the ZIP says. It is not saved.`;
    case 'large': return folder ? `${name} is not taken out: hikite unpacks ${size(ALL)} into a folder at one time.` : `${name} is too large: hikite unpacks ${size(ONE)} into the browser at one time.`;
    case 'write': return `The browser could not write ${name} into that folder. It may not take that name, or there is no room.`;
    case 'locked': return `${name} is locked with a password. hikite cannot open that.`;
    case 'method': return `${name} is packed by ${METHODS[entry?.method ?? -1] ?? 'a way'} that hikite cannot unpack.`;
    case 'unread': return `The browser could not read ${name}. Try it again.`;
    default: return `${name} is broken in this ZIP. It is not saved.`;
  }
}
/** Why all files cannot be taken at one time: together they are more than the limit. Empty: they can. */
export function tooMuch(bytes: number, folder: boolean): string {
  const most = folder ? ALL : ONE;
  return bytes > most ? `Together these files unpack to ${size(bytes)}, and hikite unpacks ${size(most)} into ${folder ? 'a folder' : 'the browser'} at one time.` : '';
}
/** Why a file in the list cannot be taken, in a few words. Empty: it can. */
export const off = (e: Entry) => e.locked ? 'locked with a password' : e.method !== 0 && e.method !== 8 ? `packed by ${METHODS[e.method] ?? `way ${e.method}`}, which hikite cannot unpack` : '';

/** What stands above the list of an open ZIP: what to know before one takes a file. */
export function notes(l: Listing, folders: boolean): string[] {
  const out: string[] = [], all = l.entries.filter(e => !e.folder), locked = all.filter(e => e.locked).length, other = all.filter(e => !e.locked && e.method !== 0 && e.method !== 8).length;
  if (locked) out.push(locked === all.length ? 'This ZIP is locked with a password, and hikite cannot open it.' : `${files(locked)} locked with a password: hikite cannot open ${locked === 1 ? 'it' : 'them'}.`);
  if (other) out.push(`${files(other)} packed in a way that hikite cannot unpack.`);
  const renamed = l.entries.filter(e => e.was !== undefined).length;
  if (renamed) out.push(`${renamed === 1 ? '1 name was' : `${count(renamed)} names were`} changed to be safe on your device.`);
  if (l.guessed) out.push('Some names are in an old code of letters and can look wrong.');
  if (all.some(e => e.link)) out.push('A link in the ZIP comes out as a small text file.');
  out.push(`Lost when you take a file out: its date and its rights${l.comments ? ', and the comments in the ZIP' : ''}.${folders ? '' : ' This browser cannot save a folder, so folders are lost too.'}`);
  return out;
}
/** Why no archive was made. */
export function notMade(kind: Kind, answer: object): string {
  const { wrong, file } = answer as { wrong?: string; file?: string };
  if (wrong === 'engine') return 'The part of hikite that packs a 7Z did not load. Connect to the network and try it again, or make a ZIP.';
  if (wrong === 'unread' && file) return `The browser could not read ${short(file)}. It may be gone or changed. No ${kind} was made.`;
  if (wrong === 'sum' || wrong === 'broken' || wrong === 'longer' || wrong === 'shorter') return `The new ${kind} was not right when it was read back, so it is not kept.`;
  return `The ${kind} could not be made. There may not be enough room in this browser. Your files are not changed.`;
}
/** What the new archive does and what it does not keep, before the work. `key`: a folder came by the key, and there a browser says nothing of a folder with no file in it. */
export function madeNotes(kind: Kind, unsafe: number, same: number, key = false): string[] {
  const changed = (n: number) => n === 1 ? '1 name was changed' : `${count(n)} names were changed`;
  return [
    kind === 'ZIP' ? 'Opens on every device. Photos, films and PDFs do not get much smaller.' : 'Often smaller than a ZIP, and slower to make. Some devices need a program to open it.',
    'Lost: the date and the rights of each file. Each gets the time of now.',
    ...key ? ['Empty folders do not come along with this key. Drop the folder on this page to keep them.'] : [],
    ...unsafe ? [`${changed(unsafe)} to be safe on your device.`] : [],
    ...same ? [`${changed(same)}, so that no two are the same.`] : [],
  ];
}
