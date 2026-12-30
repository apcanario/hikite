// Small words of the tools that work on pages. No page in here, so a unit test can run it.

/** The name of what is in the bytes. The name of the file and the type that the browser gives are not asked: both can lie. */
export function named(b: Uint8Array): string {
  const text = String.fromCharCode(...b.subarray(0, 1024)), of = text.slice(8, 32);
  if (text.startsWith('\xff\xd8\xff')) return 'JPEG';
  if (text.startsWith('\x89PNG\r\n\x1a\n')) return 'PNG';
  if (text.startsWith('RIFF') && text.slice(8, 12) === 'WEBP') return 'WebP';
  if (text.includes('%PDF-')) return 'PDF'; // some writers put a few bytes before it
  if (text.slice(4, 8) === 'ftyp') return /avif|avis/.test(of) ? 'AVIF' : /hei|hev|mif1|msf1/.test(of) ? 'HEIC' : 'MP4';
  for (const [start, name] of [['GIF8', 'GIF'], ['BM', 'BMP'], ['II*\0', 'TIFF'], ['MM\0*', 'TIFF'], ['8BPS', 'PSD'], ['PK\x03\x04', 'ZIP']] as const) if (text.startsWith(start)) return name;
  return /<svg[\s>]/i.test(text) ? 'SVG' : '';
}
export const count = (n: number) => n.toLocaleString('en');
/** "1 page", "12 pages". */
export const pagesOf = (n: number, one = 'page') => `${count(n)} ${one}${n === 1 ? '' : 's'}`;
/** The name of a new file: that of the first original, with `more` behind it. */
export const newName = (name: string, more: string, end: string) => `${name.replace(/\.[\p{L}\p{N}]{1,5}$/u, '') || 'file'}${more}.${end}`;
/** 7 of 120 is "007", so that a list of files stands in the order of the pages. */
export const numbered = (n: number, of: number) => String(n).padStart(String(of).length, '0');
