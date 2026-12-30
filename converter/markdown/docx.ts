// The text as a document of Word (DOCX): a ZIP of XML. And what such a file holds when it is opened again, by the XML reader of kit/, which did not write it. No page in here.
import { grid, type Block, type Cell, type Doc, type Inline } from '../../kit/doc.ts';
import { isBack } from '../../kit/pdf-write.ts';
import { all, parse, safe, type El } from '../../kit/xml.ts';
import { unzip, zip } from '../../kit/zip.ts';
import { DOCX } from './words.ts';

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const NS = `xmlns:w="${W}" xmlns:r="${R}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"`;
/** The width of the text on A4 with margins of 2.5 cm, in points and in the twentieths that Word counts. */
const WIDE = 451, TWIPS = WIDE * 20, EMU = 12_700;

const style = (id: string, name: string, p = '', r = '', type = 'paragraph') => `<w:style w:type="${type}" w:styleId="${id}"><w:name w:val="${name}"/>${type === 'paragraph' && id !== 'Normal' ? '<w:basedOn w:val="Normal"/><w:next w:val="Normal"/>' : ''}<w:qFormat/>${p && `<w:pPr>${p}</w:pPr>`}${r && `<w:rPr>${r}</w:rPr>`}</w:style>`;
const SIZES = [40, 32, 28, 25, 23, 22];
const STYLES = `${HEAD}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>${style('Normal', 'Normal')}${SIZES.map((s, i) => style(`Heading${i + 1}`, `heading ${i + 1}`, `<w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="${i}"/>`, `<w:b/><w:bCs/><w:sz w:val="${s}"/><w:szCs w:val="${s}"/>`)).join('')}${style('Quote', 'Quote', '', '<w:color w:val="555555"/>')}${style('Code', 'Code', '<w:shd w:val="clear" w:color="auto" w:fill="ECECEA"/><w:spacing w:line="240" w:lineRule="auto"/>', '<w:rFonts w:ascii="Courier New" w:hAnsi="Courier New" w:cs="Courier New"/><w:sz w:val="19"/><w:szCs w:val="19"/>')}${style('ListParagraph', 'List Paragraph', '<w:spacing w:after="40"/>')}${style('FootnoteText', 'footnote text', '<w:spacing w:after="0"/>', '<w:sz w:val="18"/>')}${style('Hyperlink', 'Hyperlink', '', '<w:color w:val="1F5FA8"/><w:u w:val="single"/>', 'character')}${style('FootnoteReference', 'footnote reference', '', '<w:vertAlign w:val="superscript"/>', 'character')}<w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="999999"/>`).join('')}</w:tblBorders><w:tblCellMar><w:left w:w="90" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;
const level = (i: number, format: string, text: string) => `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${format}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${(i + 1) * 500}" w:hanging="360"/></w:pPr></w:lvl>`;
const NINE = [...Array(9).keys()];
const ABSTRACT = `<w:abstractNum w:abstractNumId="0">${NINE.map(i => level(i, 'bullet', ['•', '◦', '▪'][i % 3]!)).join('')}</w:abstractNum><w:abstractNum w:abstractNumId="1">${NINE.map(i => level(i, ['decimal', 'lowerLetter', 'lowerRoman'][i % 3]!, `%${i + 1}.`)).join('')}</w:abstractNum>`;

interface Where { /** Levels of lists, and twentieths from the left for quotes. */ list: number; left: number; style: string; bold?: boolean; wide: number }
export async function docx(doc: Doc): Promise<Blob> {
  const rels: string[] = [], links = new Map<string, string>(), media = new Map<number, string>(), nums: string[] = ['<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>'];
  let drawings = 0, marks = 0;
  const used = new Set<number>();
  const rel = (type: string, target: string, out = false) => { const id = `rId${rels.length + 1}`; rels.push(`<Relationship Id="${id}" Type="${R}/${type}" Target="${safe(target)}"${out ? ' TargetMode="External"' : ''}/>`); return id; };
  rel('styles', 'styles.xml'); rel('numbering', 'numbering.xml');
  if (doc.notes.length) rel('footnotes', 'footnotes.xml');
  /** Links and pictures of the notes stand in a list of their own. */
  const noteRels: string[] = [];
  let inNotes = false;
  const target = (type: string, to: string, out: boolean, known: Map<string, string>) => {
    const key = `${inNotes} ${to}`;
    if (!known.has(key)) {
      if (!inNotes) known.set(key, rel(type, to, out));
      else { const id = `rId${noteRels.length + 1}`; noteRels.push(`<Relationship Id="${id}" Type="${R}/${type}" Target="${safe(to)}"${out ? ' TargetMode="External"' : ''}/>`); known.set(key, id); }
    }
    return known.get(key)!;
  };
  const text = (words: string) => words.split('\t').map(t => t && `<w:t xml:space="preserve">${safe(t)}</w:t>`).join('<w:tab/>');
  function picture(i: Inline & { is: 'picture' }, wide: number): string {
    const p = doc.pictures[i.at];
    if (!p) return '';
    const name = `media/${i.at + 1}.${p.type === 'image/png' ? 'png' : 'jpg'}`;
    media.set(i.at, name);
    const w = i.wide ?? p.width * .75, part = Math.min(1, wide / w, 650 / (w * p.height / p.width)), cx = Math.max(1, Math.round(w * part * EMU)), cy = Math.max(1, Math.round(w * part * p.height / p.width * EMU)), n = ++drawings;
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Picture ${n}" descr="${safe(i.alt)}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="Picture ${n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${target('image', name, false, links)}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  }
  function runs(line: Inline[], where: Where, back: boolean): string {
    // the pieces of one link stand in one link
    const parts: { link?: string; xml: string }[] = [];
    for (const i of line) {
      let xml = '', link: string | undefined;
      if (i.is === 'break') xml = '<w:r><w:br/></w:r>';
      else if (i.is === 'anchor') { const id = ++marks; xml = `<w:bookmarkStart w:id="${id}" w:name="${safe(i.id)}"/><w:bookmarkEnd w:id="${id}"/>`; }
      // a footnote of Word has one place: a second sign for it is its number, as words
      else if (i.is === 'note') { xml = `<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr>${inNotes ? `<w:t>[${i.at + 1}]</w:t>` : used.has(i.at) ? `<w:t>${i.at + 1}</w:t>` : `<w:footnoteReference w:id="${i.at + 1}"/>`}</w:r>`; used.add(i.at); }
      else if (i.is === 'picture') { xml = picture(i, where.wide); link = i.link; }
      else {
        link = i.link;
        const look = `${link ? '<w:rStyle w:val="Hyperlink"/>' : ''}${i.code && where.style !== 'Code' ? '<w:rFonts w:ascii="Courier New" w:hAnsi="Courier New" w:cs="Courier New"/>' : ''}${i.bold || where.bold ? '<w:b/><w:bCs/>' : ''}${i.italic ? '<w:i/><w:iCs/>' : ''}${i.strike ? '<w:strike/>' : ''}${i.under ? '<w:u w:val="single"/>' : ''}${i.sup ? '<w:vertAlign w:val="superscript"/>' : i.sub ? '<w:vertAlign w:val="subscript"/>' : ''}${back ? '<w:rtl/>' : ''}`;
        xml = `<w:r>${look && `<w:rPr>${look}</w:rPr>`}${text(i.text)}</w:r>`;
      }
      const last = parts.at(-1);
      if (last && last.link === link) last.xml += xml; else parts.push({ link, xml });
    }
    return parts.map(({ link, xml }) => !link ? xml : link[0] === '#' ? `<w:hyperlink w:anchor="${safe(link.slice(1))}">${xml}</w:hyperlink>` : `<w:hyperlink r:id="${target('hyperlink', link, true, links)}">${xml}</w:hyperlink>`).join('');
  }
  function paragraph(line: Inline[], where: Where, num = '', more = ''): string {
    const back = isBack(line.map(i => i.is === 'text' ? i.text : '').join(''));
    const p = `${where.style ? `<w:pStyle w:val="${where.style}"/>` : ''}${num}${more}${back ? '<w:bidi/>' : ''}${!num && where.left ? `<w:ind w:left="${where.left}"/>` : ''}`;
    return `<w:p>${p && `<w:pPr>${p}</w:pPr>`}${runs(line, where, back)}</w:p>`;
  }
  function blocks(all: Block[], where: Where): string {
    return all.map(b => {
      if (b.is === 'rule') return '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="999999"/></w:pBdr></w:pPr></w:p>';
      if (b.is === 'text') return paragraph(b.text, b.pre ? { ...where, style: 'Code' } : where);
      if (b.is === 'heading') return paragraph(b.text, { ...where, style: `Heading${Math.min(6, Math.max(1, b.level))}` });
      if (b.is === 'quote') return blocks(b.blocks, { ...where, style: 'Quote', left: where.left + 500, wide: Math.max(72, where.wide - 25) });
      if (b.is === 'list') {
        const at = Math.min(8, where.list);
        let num = 1;
        if (b.ordered) { num = nums.length + 1; nums.push(`<w:num w:numId="${num}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="${at}"><w:startOverride w:val="${b.start ?? 1}"/></w:lvlOverride></w:num>`); }
        const inner: Where = { ...where, list: where.list + 1, left: where.left + (at + 1) * 500, style: 'ListParagraph', wide: Math.max(72, where.wide - 25) };
        return b.items.map(item => {
          const mark = `<w:numPr><w:ilvl w:val="${at}"/><w:numId w:val="${num}"/></w:numPr>`, [first, ...rest] = item;
          // the mark of the line stands at its first words; what else the line holds stands under them
          const top = first?.is === 'text' && !first.pre ? paragraph(first.text, { ...inner, left: 0 }, mark) : paragraph([], { ...inner, left: 0 }, mark);
          return top + blocks(first?.is === 'text' && !first.pre ? rest : item, inner);
        }).join('');
      }
      return table(b.rows, b.head, where);
    }).join('');
  }
  function table(rows: Cell[][], head: number, where: Where): string {
    const cells = grid(rows), n = cells[0]?.length ?? 0;
    if (!n) return '';
    // a column is as wide as its longest words ask, between a few letters and a line
    const room = Math.round(where.wide * 20), want = new Array<number>(n).fill(6);
    for (const row of cells) for (const [x, c] of row.entries()) if (c?.first && c.cell.cols === 1) want[x] = Math.min(40, Math.max(want[x]!, ...c.cell.blocks.map(b => b.is === 'text' || b.is === 'heading' ? b.text.reduce((sum, i) => sum + (i.is === 'text' ? i.text.length * (i.code ? 1.3 : 1) : i.is === 'picture' ? 20 : 0), 0) : 10)));
    const all = want.reduce((a, b) => a + b, 0), widths = want.map(w => Math.floor(room * w / all)), wideOf = (x: number, cols: number) => widths.slice(x, x + cols).reduce((a, b) => a + b, 0);
    const body = cells.map((row, y) => {
      let out = '';
      for (let x = 0; x < n;) {
        const c = row[x];
        if (!c) { out += `<w:tc><w:tcPr><w:tcW w:w="${widths[x]}" w:type="dxa"/></w:tcPr><w:p/></w:tc>`; x++; continue; }
        const cols = Math.min(c.cell.cols, n - x), start = c.first, under = !start && cells[y - 1]?.[x]?.cell === c.cell;
        const span = `${cols > 1 ? `<w:gridSpan w:val="${cols}"/>` : ''}`, merge = c.cell.rows > 1 ? start ? '<w:vMerge w:val="restart"/>' : under ? '<w:vMerge/>' : '' : '';
        let inner = start ? blocks(c.cell.blocks, { list: 0, left: 0, style: '', bold: y < head, wide: Math.max(20, wideOf(x, cols) / 20 - 9) }) : '';
        // a cell ends with a line of text, also after a table
        if (!inner.endsWith('</w:p>')) inner += '<w:p/>';
        out += `<w:tc><w:tcPr><w:tcW w:w="${wideOf(x, cols)}" w:type="dxa"/>${span}${merge}</w:tcPr>${inner}</w:tc>`;
        x += cols;
      }
      return `<w:tr>${y < head ? '<w:trPr><w:tblHeader/></w:trPr>' : ''}${out}</w:tr>`;
    }).join('');
    // the line after it keeps two tables apart
    return `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="${wideOf(0, n)}" w:type="dxa"/>${where.left ? `<w:tblInd w:w="${where.left}" w:type="dxa"/>` : ''}</w:tblPr><w:tblGrid>${widths.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${body}</w:tbl><w:p/>`;
  }
  const top: Where = { list: 0, left: 0, style: '', wide: WIDE };
  const body = blocks(doc.blocks, top);
  inNotes = true;
  const note = (n: Block[], i: number) => {
    const inner = blocks(n.length ? n : [{ is: 'text', text: [] }], { ...top, style: 'FootnoteText' });
    // the number of the note stands before its first words
    const mark = '<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteRef/></w:r><w:r><w:t xml:space="preserve"> </w:t></w:r>';
    const at = inner.startsWith('<w:p><w:pPr>') ? inner.indexOf('</w:pPr>') + 8 : inner.startsWith('<w:p>') ? 5 : -1;
    return `<w:footnote w:id="${i + 1}">${at < 0 ? `<w:p>${mark}</w:p>${inner}` : inner.slice(0, at) + mark + inner.slice(at)}</w:footnote>`;
  };
  const gap = (id: number, type: string) => `<w:footnote w:type="${type}" w:id="${id}"><w:p><w:r><w:${type}/></w:r></w:p></w:footnote>`;
  const notes = doc.notes.length ? `${HEAD}<w:footnotes ${NS}>${gap(-1, 'separator')}${gap(0, 'continuationSeparator')}${doc.notes.map(note).join('')}</w:footnotes>` : '';
  const relations = (list: string[]) => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.join('')}</Relationships>`;
  const part = (name: string, kind: string) => `<Override PartName="/${name}" ContentType="application/vnd.openxmlformats-${kind}+xml"/>`;
  const word = 'officedocument.wordprocessingml';
  const files: [string, BlobPart][] = [
    ['[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/>${part('word/document.xml', `${word}.document.main`)}${part('word/styles.xml', `${word}.styles`)}${part('word/numbering.xml', `${word}.numbering`)}${notes ? part('word/footnotes.xml', `${word}.footnotes`) : ''}${part('docProps/core.xml', 'package.core-properties')}</Types>`],
    ['_rels/.rels', relations([`<Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/>`, '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'])],
    ['docProps/core.xml', `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${safe(doc.title)}</dc:title></cp:coreProperties>`],
    ['word/document.xml', `${HEAD}<w:document ${NS}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="${(11906 - TWIPS) / 2}" w:bottom="1440" w:left="${(11906 - TWIPS) / 2}" w:header="700" w:footer="700" w:gutter="0"/></w:sectPr></w:body></w:document>`],
    ['word/styles.xml', STYLES],
    ['word/numbering.xml', `${HEAD}<w:numbering ${NS}>${ABSTRACT}${nums.join('')}</w:numbering>`],
    ...notes ? [['word/footnotes.xml', notes], ['word/_rels/footnotes.xml.rels', relations(noteRels)]] as [string, BlobPart][] : [],
    ['word/_rels/document.xml.rels', relations(rels)],
    ...[...media].map(([at, name]): [string, BlobPart] => [`word/${name}`, doc.pictures[at]!.data]),
  ];
  return new Blob([await zip(files.map(([name, what]) => ({ name, data: new Blob([what]) })))], { type: DOCX });
}

/** The words and the pictures of a DOCX that was made here, read from its parts. null: a part is not right XML, or a picture is not in it. */
export async function docxHolds(file: Blob): Promise<{ words: string; pictures: number } | null> {
  const parts = unzip(new Uint8Array(await file.arrayBuffer()));
  let words = '', pictures = 0;
  for (const name of ['word/document.xml', 'word/footnotes.xml']) {
    const bytes = parts.get(name);
    if (!bytes) { if (name === 'word/document.xml') return null; continue; }
    const top: El = parse(new TextDecoder().decode(bytes));
    for (const one of all(top, ['w:t', 'a:blip'])) if (one.name === 'w:t') words += one.kids.join(''); else pictures++;
  }
  return pictures && ![...parts].some(([n, b]) => n.startsWith('word/media/') && b.length) ? null : { words, pictures };
}
