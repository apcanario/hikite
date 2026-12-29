// BMP and PDF, written by hikite with no engine; and the picture out of such a PDF again, for the check.
const ROWS = 256;

/** A BMP of 24 bits for each dot, the kind that each program opens. It holds nothing that is see-through. */
export function writeBmp(width: number, height: number, take: (top: number, rows: number) => Uint8ClampedArray): Blob {
  const row = Math.ceil(width * 3 / 4) * 4, size = 54 + row * height, head = new DataView(new ArrayBuffer(54)), parts: Uint8Array<ArrayBuffer>[] = [];
  if (size > 0xffffffff) throw new Error('large');
  head.setUint16(0, 0x424d); head.setUint32(2, size, true); head.setUint32(10, 54, true); head.setUint32(14, 40, true);
  head.setInt32(18, width, true); head.setInt32(22, height, true); head.setUint16(26, 1, true); head.setUint16(28, 24, true);
  head.setUint32(34, row * height, true); head.setUint32(38, 2835, true); head.setUint32(42, 2835, true); // 72 dots for each inch
  // the lowest row stands first
  for (let end = height; end > 0; end -= ROWS) {
    const rows = Math.min(ROWS, end), data = take(end - rows, rows), out = new Uint8Array(row * rows);
    for (let y = 0; y < rows; y++) for (let x = 0, o = (rows - 1 - y) * row, i = y * width * 4; x < width; x++, i += 4) { out[o++] = data[i + 2]!; out[o++] = data[i + 1]!; out[o++] = data[i]!; }
    parts.push(out);
  }
  return new Blob([head, ...parts], { type: 'image/bmp' });
}

/** The long side of an A4 page, in points. */
const LONG = 842;
/** One page of the shape of the picture, and no larger than an A4 page. In it lies the JPEG as it is. */
export async function writePdf(picture: Blob, width: number, height: number): Promise<Blob> {
  const by = Math.min(1, LONG / Math.max(width, height)), [w, h] = [width, height].map(n => +Math.max(3, n * by).toFixed(2)), draw = `q ${w} 0 0 ${h} 0 0 cm /P Do Q`;
  const parts: (string | Blob)[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /P 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`,
    `4 0 obj\n<< /Length ${draw.length} >>\nstream\n${draw}\nendstream\nendobj\n`,
    `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${picture.size} >>\nstream\n`,
  ];
  const head = '%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n', letters = (s: string) => Uint8Array.from(s, c => c.charCodeAt(0)), places: number[] = [];
  let at = head.length;
  for (const p of parts) { places.push(at); at += (p as string).length; }
  const foot = '\nendstream\nendobj\n', table = at + picture.size + foot.length;
  const end = `xref\n0 6\n0000000000 65535 f \n${places.map(p => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`;
  return new Blob([letters(head), ...parts.map(p => letters(p as string)), picture, letters(foot + end)], { type: 'application/pdf' });
}
/** Follows a PDF of this tool from its end to its picture, as a reader does. null: something in it is not where it says. */
export async function pictureOf(pdf: Blob): Promise<{ picture: Blob; width: number; height: number } | null> {
  const read = async (from: number, to: number) => Array.from(new Uint8Array(await pdf.slice(from, to).arrayBuffer()), c => String.fromCharCode(c)).join('');
  const table = +(/startxref\n(\d+)\n%%EOF\n$/.exec(await read(Math.max(0, pdf.size - 60), pdf.size))?.[1] ?? -1), rows = (await read(table, pdf.size)).split('\n');
  if (table < 0 || rows[0] !== 'xref' || !(await read(0, 9)).startsWith('%PDF-1.4')) return null;
  const places = rows.slice(3, 8).map(r => +r.slice(0, 10)), all = await Promise.all(places.map(p => read(p, p + 400)));
  if (!all.every((o, i) => o.startsWith(`${i + 1} 0 obj\n`))) return null;
  const head = /^[^]*?stream\n/.exec(all[4]!)?.[0] ?? '', get = (name: string) => +(new RegExp(`/${name} (\\d+)`).exec(head)?.[1] ?? 0), from = places[4]! + head.length, end = from + get('Length');
  if (!head || await read(end, end + 11) !== '\nendstream\n') return null;
  return { picture: pdf.slice(from, end, 'image/jpeg'), width: get('Width'), height: get('Height') };
}
