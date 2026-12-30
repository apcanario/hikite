// The names in a ZIP are words of a stranger. Here they become names that are safe to save: nothing goes above its folder, and no two are the same, also where big and small letters count as one.

/** The old code page of DOS, from 128 on: what a ZIP means when it says nothing of its letters. */
const CP437 = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ ';
export const cp437 = (bytes: Uint8Array): string => Array.from(bytes, b => b < 128 ? String.fromCharCode(b) : CP437[b - 128]!).join('');

/** Control letters, what Windows does not take, and the marks that turn the direction of letters ("gpj.exe" that reads as "exe.jpg"). */
const BAD = /[\u0000-\u001f\u007f-\u009f<>:"|?*\u061c\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g;
const DEVICE = /^(con|prn|aux|nul|com\d|lpt\d)(?=\.|$)/i;
/** The most bytes of one name in a folder. */
const LONG = 200, DEEP = 30;
const bytesOf = (text: string) => new TextEncoder().encode(text).length;
/** The name and its end: "a.tar" and ".gz". */
const split = (name: string): [string, string] => { const at = name.lastIndexOf('.'); return at > 0 && name.length - at <= 12 ? [name.slice(0, at), name.slice(at)] : [name, '']; };
function cut(name: string, room = LONG): string {
  if (bytesOf(name) <= room) return name;
  const [base, end] = split(name), letters = Array.from(base);
  while (letters.length && bytesOf(letters.join('') + end) > room) letters.pop();
  return letters.join('') + end;
}
/** A name that went through here once comes out the same the second time: a new ZIP is read back by its names. So what a cut leaves at the end is looked at again. */
function part(one: string): string {
  const tail = /[. ]+$/, safe = cut(one.replace(BAD, '_').replace(tail, '').replace(DEVICE, '_$1')).replace(tail, '');
  return safe.replace(DEVICE, '_$1') || '_';
}
/** The folders and the name of a file: "\\" counts as "/", and "..", "." and a start at the top are dropped. */
export function parts(raw: string): string[] {
  const all = raw.replace(/\\/g, '/').split('/').filter(p => p !== '' && p !== '.' && p !== '..').map(part);
  return all.length > DEEP ? [...all.slice(0, DEEP - 1), part(all.slice(DEEP - 1).join('_'))] : all;
}
/** Where big and small letters are one, and two ways to write "é" are one. */
const key = (path: string) => path.normalize('NFC').toLowerCase();

/** Gives each file and folder of one ZIP a safe path that no other one has. A folder keeps the letters of the first time. */
export function namer(): (raw: string, folder?: boolean) => string {
  // `folders`: by the name that was asked for. `given`: the paths that folders have, for one can have another name than it asked for
  const files = new Set<string>(), given = new Set<string>(), folders = new Map<string, string>(), next = new Map<string, number>();
  const free = (above: string, name: string, taken: (path: string) => boolean) => {
    const join = (n: string) => above ? `${above}/${n}` : n;
    if (!taken(key(join(name)))) return join(name);
    const [base, end] = split(name), at = key(join(name));
    for (let n = next.get(at) ?? 2; ; n++) {
      const other = join(cut(base, LONG - 12 - bytesOf(end)) + ` (${n})` + end);
      if (!taken(key(other))) { next.set(at, n + 1); return other; }
    }
  };
  return (raw, folder = false) => {
    const all = parts(raw);
    if (!all.length) all.push('_');
    const name = folder ? '' : all.pop()!;
    let above = '';
    for (const one of all) {
      const wanted = above ? `${above}/${one}` : one, known = folders.get(key(wanted));
      above = known ?? free(above, one, at => files.has(at) || given.has(at));
      folders.set(key(wanted), above); given.add(key(above));
    }
    if (folder) return above;
    const path = free(above, name, at => files.has(at) || folders.has(at) || given.has(at));
    files.add(key(path));
    return path;
  };
}
