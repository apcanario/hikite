// The signatures that a person keeps on this device: only when they ask for it, and each one goes with one press. Nothing is sent.

/** The switch. false: the tool offers no keeping, reads nothing and writes nothing. It goes to true together with the sentence about it in src/privacy.html, which needs Pedro's yes (item 121). */
export const KEEPS: boolean = false;

/** As lib/signature.js gives it: `path` is in units of its paper, `words` is what was typed. */
export interface Kept { is: 'drawn' | 'typed'; words: string; path: string }
type Box = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const KEY = 'hikite.fill-pdf', MOST = 4; // a whole name and the first letters, for two persons

const good = (one: Partial<Kept> | null): one is Kept => !!one && typeof one.words === 'string' && typeof one.path === 'string' && (one.is === 'drawn' ? /^M[\d.]+ [\d.]+[MLQ\d .-]*$/.test(one.path) : one.is === 'typed' && !!one.words.trim());
const same = (a: Kept, b: Kept) => a.is === b.is && (a.is === 'drawn' ? a.path === b.path : a.words === b.words);

/** The newest stands first. What is no signature of ours is left out. */
export function kept(box: Box, on = KEEPS): Kept[] {
  if (!on) return [];
  try { const all = JSON.parse(box.getItem(KEY) ?? '{}').signatures; return Array.isArray(all) ? all.filter(good).slice(0, MOST) : []; } catch { return []; }
}
function write(box: Box, all: Kept[]): void { if (all.length) box.setItem(KEY, JSON.stringify({ signatures: all })); else box.removeItem(KEY); }
/** What keep() did: 'full' when there is no more room for one, and nothing was thrown away for it. */
export function keep(box: Box, { is, words, path }: Kept, on = KEEPS): 'kept' | 'full' | 'failed' {
  const one: Kept = { is, words: is === 'typed' ? words : '', path: is === 'drawn' ? path : '' };
  if (!on || !good(one)) return 'failed';
  const others = kept(box, on).filter(k => !same(k, one));
  if (others.length >= MOST) return 'full';
  try { write(box, [one, ...others]); return 'kept'; } catch { return 'failed'; }
}
/** This one goes from the device, for good. */
export function drop(box: Box, one: Kept, on = KEEPS): void { if (on) try { write(box, kept(box, on).filter(k => !same(k, one))); } catch { /* the list is read again and shows what is true */ } }
