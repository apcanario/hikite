// The three files, from the blocks of each page. DOCX is a ZIP of XML: three parts, and no more.
import { zip } from '../../kit/zip.ts';
import type { Block } from './text.ts';

export const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
export type Kind = typeof DOCX | 'text/plain' | 'text/markdown';

export const toText = (pages: Block[][]): string => `${pages.flatMap(p => p.map(b => b.lines.join('\n'))).join('\n\n')}\n`;

/** Signs that Markdown reads as its own get a \ before them: what a person sees is the text of the PDF. */
export const escapeMd = (line: string): string => line.replace(/[\\`*_[\]<>&~|]/g, '\\$&').replace(/^([#+\-=:])/, '\\$1').replace(/^(\d{1,9})([.)])/, '$1\\$2');
export const toMarkdown = (pages: Block[][]): string => `${pages.flatMap(p => p.map(b => b.lines.map(escapeMd).join('\\\n'))).join('\n\n')}\n`;

/** XML allows not every sign: what it does not allow goes out, and what it reads as its own is named. */
export const escapeXml = (s: string): string => s.replace(/[^\t\n\r\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '').replace(/[&<>"]/g, c => `&${{ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot' }[c]};`);
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const TYPES = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${DOCX}.main+xml"/></Types>`;
const RELS = `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
export function documentXml(pages: Block[][]): string {
  const block = ({ lines, rtl }: Block) => `<w:p>${rtl ? '<w:pPr><w:bidi/></w:pPr>' : ''}<w:r>${rtl ? '<w:rPr><w:rtl/></w:rPr>' : ''}${lines.map(l => `<w:t xml:space="preserve">${escapeXml(l)}</w:t>`).join('<w:br/>')}</w:r></w:p>`;
  return `${HEAD}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${pages.flatMap(p => p.map(block)).join('')}</w:body></w:document>`;
}
export async function write(kind: Kind, pages: Block[][]): Promise<Blob> {
  if (kind !== DOCX) return new Blob([kind === 'text/plain' ? toText(pages) : toMarkdown(pages)], { type: kind });
  const parts = [['[Content_Types].xml', TYPES], ['_rels/.rels', RELS], ['word/document.xml', documentXml(pages)]] as const;
  return new Blob([await zip(parts.map(([name, data]) => ({ name, data: new Blob([data]) })))], { type: DOCX });
}
