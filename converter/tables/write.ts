// XLSX, HTML and Markdown out. CSV is in csv.ts.
import { safeLink, type Sheet } from './table.ts';
import { zip } from '../../kit/zip.ts';

// XML holds no control sign but tab and line ends; _x0041_ is how an XLSX writes one, so a text that looks like that is kept by writing its "_" so
const xml = (text: string) => text
  .replace(/_(?=x[0-9a-fA-F]{4}_)/g, '_x005F_')
  .replace(/[\x00-\x08\x0b\x0c\x0d\x0e-\x1f￾￿]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, c => `_x${c.charCodeAt(0).toString(16).padStart(4, '0').toUpperCase()}_`)
  .replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
export const column = (i: number): string => i < 26 ? String.fromCharCode(65 + i) : column(Math.floor(i / 26) - 1) + column(i % 26);
/** The longest text that a cell of Excel holds. */
export const CELL = 32_767;

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', RELS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PACKAGE = 'http://schemas.openxmlformats.org/package/2006', TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
/** A name of a sheet that Excel takes: 31 signs, without []:*?/\ */
const sheetName = (name: string, i: number) => name.replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31).replace(/^'|'$/g, '').trim() || `Sheet${i + 1}`;

/** Words are written as words, never as a formula. A number that lost nothing is a number, with its decimals. */
export async function writeXlsx(sheets: Sheet[]): Promise<Blob> {
  const decimals: number[] = [];
  const style = (d: number) => { if (!d) return ''; let i = decimals.indexOf(d); if (i < 0) i = decimals.push(d) - 1; return ` s="${i + 1}"`; };
  const names = sheets.map((s, i) => sheetName(s.name, i));
  const parts: [string, string][] = sheets.map((sheet, n) => [`xl/worksheets/sheet${n + 1}.xml`, `${HEAD}<worksheet xmlns="${MAIN}"><sheetData>${sheet.rows.map((row, r) => `<row r="${r + 1}">${row.map((cell, c) => {
    const at = `r="${column(c)}${r + 1}"`;
    if (cell.number !== undefined) return `<c ${at}${style(cell.decimals ?? 0)}><v>${cell.number}</v></c>`;
    return cell.text ? `<c ${at} t="inlineStr"><is><t xml:space="preserve">${xml(cell.text)}</t></is></c>` : '';
  }).join('')}</row>`).join('')}</sheetData></worksheet>`]);
  const rel = (id: string, type: string, target: string) => `<Relationship Id="${id}" Type="${RELS}/${type}" Target="${target}"/>`;
  const all: [string, string][] = [
    ['[Content_Types].xml', `${HEAD}<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${TYPE}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${TYPE}.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${TYPE}.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${HEAD}<Relationships xmlns="${PACKAGE}/relationships">${rel('rId1', 'officeDocument', 'xl/workbook.xml')}</Relationships>`],
    ['xl/workbook.xml', `${HEAD}<workbook xmlns="${MAIN}" xmlns:r="${RELS}"><sheets>${names.map((name, i) => `<sheet name="${xml(name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${HEAD}<Relationships xmlns="${PACKAGE}/relationships">${sheets.map((_, i) => rel(`rId${i + 1}`, 'worksheet', `worksheets/sheet${i + 1}.xml`)).join('')}${rel(`rId${sheets.length + 1}`, 'styles', 'styles.xml')}</Relationships>`],
    ['xl/styles.xml', `${HEAD}<styleSheet xmlns="${MAIN}">${decimals.length ? `<numFmts count="${decimals.length}">${decimals.map((d, i) => `<numFmt numFmtId="${164 + i}" formatCode="0.${'0'.repeat(d)}"/>`).join('')}</numFmts>` : ''}<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="${decimals.length + 1}"><xf/>${decimals.map((_, i) => `<xf numFmtId="${164 + i}" applyNumberFormat="1"/>`).join('')}</cellXfs></styleSheet>`],
    ...parts,
  ];
  const packed = await zip(all.map(([name, data]) => ({ name, data: new Blob([data]) })));
  return new Blob([packed], { type: `${TYPE}.sheet` });
}

const html = (text: string) => text.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** One page with no script. Its rule for content lets it fetch nothing. */
export function writeHtml(sheets: Sheet[], title: string): string {
  const cell = ({ text, link, number }: Sheet['rows'][number][number]) => {
    const words = html(text).replace(/\r\n|\r|\n/g, '<br>'), url = link && safeLink(link);
    return `<td${number === undefined ? '' : ' class="n"'}>${url ? `<a href="${html(url)}" rel="noreferrer">${words}</a>` : words}</td>`;
  };
  return `<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${html(title)}</title>\n<style>body{font-family:sans-serif}table{border-collapse:collapse}td{border:1px solid;padding:4px 8px;vertical-align:top;white-space:pre-wrap}.n{text-align:right}</style>\n</head>\n<body>\n${sheets.map(s => `<h2>${html(s.name)}</h2>\n<table>\n${s.rows.map(r => `<tr>${r.map(cell).join('')}</tr>\n`).join('')}</table>\n`).join('')}</body>\n</html>\n`;
}

const md = (text: string) => text.replace(/[\\`*_\[\]|#~]/g, '\\$&').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r\n|\r|\n/g, '<br>');
/** Tables of GitHub Markdown. The first row is the head, as GitHub asks for one. A name of a sheet comes before its table when there are more. */
export function writeMarkdown(sheets: Sheet[]): string {
  const cell = ({ text, link }: Sheet['rows'][number][number]) => {
    const url = link && safeLink(link);
    return url ? `[${md(text)}](${url.replace(/[()<>\\|]/g, c => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)})` : md(text);
  };
  return sheets.map(s => {
    const [head, ...rest] = s.rows.map(r => `| ${r.map(cell).join(' | ')} |`);
    const title = sheets.length > 1 ? `## ${md(s.name.replace(/\s+/g, ' '))}\n\n` : '';
    return title + (head ? [head, `|${' --- |'.repeat(s.rows[0]!.length)}`, ...rest].join('\n') + '\n' : '');
  }).join('\n');
}
