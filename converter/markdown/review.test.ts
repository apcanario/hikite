// What a blind review of this tool found, one test for each finding (the numbers), and the rule behind most of them: words that go are named in "Lost".
import { expect, test } from 'vitest';
import { everything, inlines, type Block, type Doc } from '../../kit/doc.ts';
import { sizeOf } from '../../kit/doc-picture.ts';
import { html, markdown, plain } from '../../kit/doc-write.ts';
import { parse as parseXml } from '../../kit/xml.ts';
import { unzip } from '../../kit/zip.ts';
import { docx, docxHolds } from './docx.ts';
import * as parsers from './parsers/parsers.js';
import { PDF_MOST, readText, weight, type LookAt, type Read } from './read.ts';
import { writePdf, type Engine, type Pen } from '../../kit/pdf-write.ts';
import { about } from './words.ts';

// @ts-ignore: this repo has no types of Node
import { readFileSync } from 'node:fs';
const face = new Uint8Array(readFileSync(new URL('../../kit/pdfmake/LiberationSans-Regular.ttf', import.meta.url)));
const look: LookAt = async data => { const size = sizeOf(data); return size && data.length > 30 ? { data: new Blob([data]), type: data[0] === 0xff ? 'image/jpeg' : 'image/png', ...size } : { not: 'broken' }; };
const read = (text: string | Uint8Array, name = 'a.html') => readText(typeof text === 'string' ? new TextEncoder().encode(text) : text, name, parsers, look);
const txt = async (text: string, name?: string) => plain((await read(text, name)).doc);
const lost = (r: Read) => about(r.facts, 'text/markdown').lost.join(' | ');
const listsOf = (blocks: Block[]) => blocks.flatMap(b => b.is === 'list' ? [b] : []);

/** Each letter that is seen, with its look. */
const looks = (doc: Doc) => [...everything(doc)].flatMap(i => i.is === 'text' ? [...i.text].filter(c => c.trim()).map(c => `${c}${i.bold ? 'B' : ''}${i.italic ? 'I' : ''}${i.strike ? 'S' : ''}${i.sup ? '^' : ''}${i.sub ? '_' : ''}${i.code ? 'C' : ''}${i.link ?? ''}`) : []).join(' ');
/** The Markdown of a text, read back: the same letters with the same look. */
async function back(source: string, name = 'a.html') {
  const { doc } = await read(source, name), md = markdown(doc);
  expect(looks((await read(md, 'b.md')).doc), `${source}\n${md}`).toBe(looks(doc));
  return md;
}

test('1: words inside a heading stay, also in a list, a quote, a table or another heading', async () => {
  for (const [source, words] of [['<h1><div><h2>Quarterly result</h2></div></h1><p>Body</p>', ['Quarterly result', 'Body']], ['<h2><ul><li>X</ul></h2>', ['X']], ['<h2>A<blockquote>B</blockquote>C</h2>', ['A', 'B', 'C']], ['<h3><table><tr><td>cell</td></tr></table></h3>', ['cell']], ['<h1>one<div>two</div>three</h1>', ['one two three']]] as const) {
    const out = await txt(source);
    for (const w of words) expect(out, source).toContain(w);
  }
});
test('2: a tag named in Markdown prose swallows nothing', async () => {
  for (const tag of ['template', 'select', 'dialog', 'noscript', 'video', 'canvas', 'svg', 'audio', 'object', 'iframe', 'textarea', 'script', 'style', 'frameset', 'math']) {
    for (const source of [`Put it in a <${tag}> tag. After it.\n\nThe last words.\n`, `<${tag}>\n\nThe last words.\n`, `<div>\n<${tag}>\n</div>\n\nThe last words.\n`]) expect(await txt(source, 'a.md'), source).toContain('The last words.');
    expect(await txt(`Put it in a <${tag}> tag. After it.\n`, 'a.md'), tag).toContain('tag. After it.');
  }
  // one that has its end is still what it is
  const r = await read('A <video>x</video> and <select><option>y</option></select> and <svg/> here.\n\n<template>\n\nhidden\n\n</template>\n', 'a.md');
  expect([plain(r.doc), r.facts.frames, r.facts.fields, r.facts.hidden]).toEqual(['A and and here.\n', 1, 1, 1]);
});
test('3: the Markdown of mixed looks has no stray star, and reads back with the same words and look', async () => {
  expect(await back('<p><i>Foo<span>bar</span></i></p>')).toBe('*Foobar*\n');
  for (const one of ['<i>H<sub>2</sub>O</i>', '<i>it<b>both</b></i>', '<b>x</b><i>y</i>', '<i>a</i><i>b</i> <b>c </b><b>d</b>', '<b><i>all</i></b> and <i><b>b</b> c</i>', 'a<i>(b)</i>c', '<i>ab<b>cd</b></i><b>ef</b>', '<b>a<i>b</i>c</b>', '<s>x<b>,y</b></s>z', '<i><a href="https://a.example/">in</a></i>to', '<b><code>c</code>d</b>e', '<i>a<br>-b</i>', '\\*<i>s</i>*', 'x<sup><i>1</i></sup><i>2</i>']) await back(`<p>${one}</p>`);
});
test('3: many mixed looks, made at random with a fixed seed, read back as they were', async () => {
  let seed = 7;
  const pick = <T>(all: readonly T[]) => all[(seed = (seed * 48271) % 2147483647) % all.length]!;
  const make = (deep: number): string => Array.from({ length: pick([1, 2, 3]) }, () => deep < 3 && pick([0, 1]) ? (([open, shut]) => `${open}${make(deep + 1)}${shut}`)(pick([['<b>', '</b>'], ['<i>', '</i>'], ['<s>', '</s>'], ['<sup>', '</sup>'], ['<a href="https://a.example/x">', '</a>'], ['<code>', '</code>'], ['<span>', '</span>']] as const)) : pick(['a', 'b2', ' ', ' c ', '.', '(d)', '*', '**', '~', '_', '`', '!', '[e]', '-', '1.', '&lt;', '\\', '# '])).join('');
  for (let n = 0; n < 1500; n++) {
    // one link in another one does not stay as it was written
    const source = `<p>w ${make(0)} z</p>`;
    if ((source.match(/<a /g)?.length ?? 0) < 2 && !/<code>(?:(?!<\/code>).)*<(?:code|a|b|i|s|sup)\b/.test(source)) await back(source);
  }
}, 60_000);
test('4: stars and waves in code and in an address are not taken away', async () => {
  expect(await back('<p><code>****1234</code> and <a href="https://a.b/****c">there</a> ~~~~x</p>')).toContain('`****1234` and [there](<https://a.b/****c>)');
  expect(await back('<p><b><code>a~~~~b</code></b></p>')).toContain('a~~~~b');
});
test('5: the words of one look go to the PDF engine as one piece, for each piece costs memory', async () => {
  let content: any;
  const stop = new Error('seen'), engine = { faces: { normal: face, bold: face, italics: face, bolditalics: face }, pdfmake: { addVirtualFileSystem() {}, setFonts() {}, setUrlAccessPolicy() {}, createPdf: (all: any) => { content = all.content; throw stop; } } } as unknown as Engine;
  const pen: Pen = { wide: () => 500, has: () => true, draw: async () => '' };
  await expect(writePdf((await read('<p>one two three <b>four five</b> six</p>')).doc, engine, pen)).rejects.toBe(stop);
  expect(content[0].text.map((r: any) => r.text)).toEqual(['one two three ', 'four five', ' six']);
});
test('5: a text that is too long for a PDF on a phone is known by its weight', async () => {
  const heavy = async (source: string) => weight((await read(source)).doc) > PDF_MOST;
  expect(await heavy(`<p>${'word '.repeat(150_000)}</p>`.repeat(2))).toBe(true);
  // many short lines cost more than their letters
  expect(await heavy('<p>a b</p>'.repeat(45_000))).toBe(true);
  expect(await heavy(`<p>${'word '.repeat(100)}</p>`.repeat(100))).toBe(false);
}, 30_000);
test('6: one bad byte does not turn a UTF-8 file into wrong letters, and it is counted', async () => {
  const bytes = new Uint8Array([...new TextEncoder().encode('# Olá coração '), 0xff, ...new TextEncoder().encode(' fim')]), r = await read(bytes, 'a.md');
  expect([plain(r.doc), r.facts.letters]).toEqual(['Olá coração \ufffd fim\n', 1]);
  expect((await read(new Uint8Array([0x63, 0x61, 0x66, 0xe9, 0x20, 0xe0]), 'a.md')).facts.letters).toBe(0);
});
test('7: what noscript and hidden rows and cells hold is counted, and nothing after it is lost', async () => {
  for (const [source, out, hidden] of [['<p>a</p><noscript>Turn it on</noscript>', 'a\n', 1], ['<noscript><p>x</noscript><p>AFTER</p>', 'AFTER\n', 1], ['<head><noscript>x</noscript></head><p>a', 'a\n', 1], ['<noscript><iframe src="//t"></iframe></noscript><p>a', 'a\n', 0], ['<table><tr hidden><td>no</td></tr><tr><td>yes</td></tr></table>', 'yes\n', 1], ['<table><tr><td hidden>no</td><td style="display: none">nor</td><td>yes</td></tr></table>', 'yes\n', 2], ['<table><tbody hidden><tr><td>no</td></tr></tbody><tr style="visibility:hidden"><td>nor</td></tr><tr><td>yes</td></tr></table>', 'yes\n', 2], ['<ul><li style="display:none">no</li><li>yes</li></ul>', '- yes\n', 1], ['<template><p>no</p></template><p>yes', 'yes\n', 1]] as const) {
    const r = await read(source);
    expect([plain(r.doc), r.facts.hidden], source).toEqual([out, hidden]);
  }
});
test('8: two lists beside each other stay two in Markdown', async () => {
  for (const source of ['<ul><li>a</ul><ul><li>b</ul><ul><li>c</ul>', '<ol><li>a</ol><ol><li>b</ol>', '<ul><li>a<ul><li>x</ul><ul><li>y</ul></ul>']) {
    const { doc } = await read(source), again = (await read(markdown(doc), 'b.md')).doc;
    const shape = (b: Block[]): unknown => listsOf(b).map(l => l.items.map(shape));
    expect(shape(again.blocks), markdown(doc)).toEqual(shape(doc.blocks));
  }
});
test('9: the numbers of a list stay, or "Lost" says that they do not', async () => {
  const r = await read('<ol><li>a<li value="4">b<li>c</ol><ol start="0"><li>z</ol>');
  expect(plain(r.doc)).toBe('1. a\n\n4. b\n5. c\n\n0. z\n');
  expect(markdown(r.doc)).toContain('4) b');
  expect(await (await html(r.doc, 'a')).text()).toContain('<ol start="0">');
  expect(lost(r)).not.toContain('numbering');
  for (const source of ['<ol reversed><li>a<li>b</ol>', '<ol type="a"><li>a</ol>', '<ol><li value="-2">a</ol>']) expect(lost(await read(source)), source).toContain('numbering of 1 list');
});
test('10: an aligned column of a table is named in "Lost"', async () => {
  for (const [source, name] of [['| a |\n| :-: |\n| b |\n', 'a.md'], ['<table><tr><td align="right">1</td></tr></table>', 'a.html'], ['<table><tr><th style="text-align: center">1</th></tr></table>', 'a.html']] as const) expect(lost(await read(source, name)), source).toContain('alignment');
  expect(lost(await read('| a |\n| --- |\n| b |\n', 'a.md'))).not.toContain('alignment');
});
test('11: a bare address is a link, a name of a file is none', async () => {
  const links = [...inlines((await read('See https://bare.example and www.bare.com, write a@bare.example. Not README.md or main.py.\n', 'a.md')).doc.blocks)].flatMap(i => i.is === 'text' && i.link ? [i.link] : []);
  expect(links).toEqual(['https://bare.example', 'http://www.bare.com', 'mailto:a@bare.example']);
});
test('12: a word in < > that is no tag of HTML stands as words', async () => {
  expect(await txt('A List<String> and a Map<K> of <T>.\n\n<Component>\nx\n</Component>\n', 'a.md')).toBe('A List<String> and a Map<K> of <T>.\n\n<Component> x </Component>\n');
});
test('13: the encoding that an XML file says is used, and a charset in a note is not', async () => {
  const bytes = (head: string) => new Uint8Array([...new TextEncoder().encode(`${head}<p>`), 0xcf, 0xf0, 0xe8, ...new TextEncoder().encode('</p>')]);
  expect(plain((await read(bytes('<?xml version="1.0" encoding="windows-1251"?><html xmlns="http://www.w3.org/1999/xhtml">'), 'a.xhtml')).doc)).toBe('При\n');
  expect(plain((await read(bytes('<!-- <meta charset="koi8-r"> --><meta charset="windows-1251">'), 'a.html')).doc)).toBe('При\n');
});
test('14: a footnote that is used two times has no empty twin in the DOCX', async () => {
  const { doc } = await read('a[^1] b[^1]\n\n[^1]: Note.\n', 'a.md'), parts = unzip(new Uint8Array(await (await docx(doc)).arrayBuffer())), body = new TextDecoder().decode(parts.get('word/document.xml'));
  parseXml(body);
  expect(body.match(/<w:footnoteReference /g)).toHaveLength(1);
  expect((await docxHolds(await docx(doc)))!.words).toBe('a b1 Note.');
});
test('15: lines of blocks inside code stay lines; pictures and links inside it are named', async () => {
  expect(await txt('<pre><div>l1</div><div>l2</div></pre>')).toBe('l1\nl2\n');
  const r = await read('<pre>run <a href="https://a.example/">here</a>\n<img src="x.png" alt="logo"></pre>');
  expect(plain(r.doc)).toBe('run here\n[Picture: logo]\n');
  expect(lost(r)).toContain('2 pictures or links inside code');
});
test('16: a footnote that no words point to is named', async () => {
  expect(lost(await read('a\n\n[^n]: Never used.\n', 'a.md'))).toContain('1 footnote that no words point to');
});

// The rule behind most of them: many small pieces, made by nesting tags at random with a fixed seed. Each word comes out, or "Lost" counts what held it.
const TAGS = ['div', 'p', 'span', 'h1', 'h2', 'ul', 'li', 'ol', 'blockquote', 'table', 'tr', 'td', 'th', 'thead', 'tbody', 'caption', 'pre', 'a', 'b', 'i', 'code', 'sup', 'dl', 'dt', 'dd', 'details', 'summary', 'form', 'button', 'label', 'nav', 'q', 'math', 'noscript', 'template', 'select', 'option', 'textarea', 'dialog', 'video', 'canvas', 'svg', 'object', 'iframe', 'title', 'colgroup'] as const;
const HOLDS: Record<string, 'hidden' | 'frames' | 'fields' | 'drawings' | 'scripts'> = { noscript: 'hidden', template: 'hidden', dialog: 'hidden', title: 'hidden', video: 'frames', canvas: 'frames', object: 'frames', iframe: 'frames', select: 'fields', textarea: 'fields', svg: 'drawings' };
test('each word of many small files comes out or is counted', async () => {
  let seed = 11, word = 0;
  const pick = <T>(all: readonly T[]) => all[(seed = (seed * 48271) % 2147483647) % all.length]!;
  const make = (deep: number): string => Array.from({ length: pick([1, 1, 2, 3]) }, () => {
    if (deep > 4 || !pick([0, 1, 2])) return ` w${++word}q `;
    const tag = pick(TAGS), more = pick(['', '', '', '', '', '', '', ' hidden', ' style="display:none"']);
    return `<${tag}${more}>${make(deep + 1)}${pick([1, 1, 1, 0]) ? `</${tag}>` : ''}`;
  }).join('');
  const failed: string[] = [];
  for (let n = 0; n < 4000; n++) {
    const md = n % 2 === 1, made = make(0), source = md ? made.replace(/(?<=>)(?= w)/g, () => pick(['', '', '\n', '\n\n'])) : made;
    const r = await read(source, md ? 'a.md' : 'a.html').catch(e => { if (e.why === 'bare') return null; throw e; });
    if (!r) continue;
    const out = `${plain(r.doc)} ${r.doc.title}`, again = plain((await read(`${markdown(r.doc)}\n\nzz\n`, 'b.md')).doc), here = [...source.matchAll(/w\d+q/g)].map(m => m[0]);
    const counted = r.facts.hidden + r.facts.frames + r.facts.fields + r.facts.drawings + r.facts.scripts;
    for (const w of here) {
      if (out.includes(w)) { if (!again.includes(w) && plain(r.doc).includes(w)) failed.push(`not in the Markdown: ${w} of ${JSON.stringify(source)}`); continue; }
      const before = source.slice(0, source.indexOf(w));
      const held = [...before.matchAll(/<([a-z0-9]+)( hidden| style="display:none")?>/g)].some(([, tag, more]) => more || HOLDS[tag!]);
      if (!held || !counted) failed.push(`${w} of ${JSON.stringify(source)}`);
    }
  }
  expect(failed.slice(0, 5)).toEqual([]);
}, 60_000);
