import { expect, test } from 'vitest';
import drawing from './samples/drawing-mm.svg?raw';
import grows from './samples/grows.svg?raw';
import hostile from './samples/hostile.svg?raw';
import { decode, dots, families, length, ownWidth, prolog, Refused, scrubCss, sizeOf, MOST_FILE } from './file.ts';

/** The bytes of a sample. */
const sample = (text: string) => new TextEncoder().encode(text);
const why = (run: () => unknown) => { try { run(); } catch (e) { return (e as Refused).why; } return null; };

test('empty, too large and packed files are not read', () => {
  expect(why(() => decode(new Uint8Array()))).toBe('empty');
  expect(why(() => decode(new Uint8Array(MOST_FILE + 1)))).toBe('file');
  expect(why(() => decode(Uint8Array.of(0x1f, 0x8b, 8)))).toBe('packed');
  expect(decode(Uint8Array.of(0xff, 0xfe, 0x41, 0))).toBe('A');
});

test('the short names of an Illustrator or Inkscape file are written out, and the DOCTYPE goes', () => {
  const { text } = prolog(decode(sample(drawing)));
  expect(text).not.toMatch(/DOCTYPE|ENTITY|&red;|&ns_svg;/);
  expect(text).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(text).toContain('fill:#eb6255"');
});

test('a small file whose names grow, or that takes a part from outside, is refused', () => {
  expect(why(() => prolog(decode(sample(grows))))).toBe('grow');
  expect(why(() => prolog('<!DOCTYPE svg [<!ENTITY x SYSTEM "file:///etc/passwd">]><svg>&x;</svg>'))).toBe('entity');
  expect(why(() => prolog(`<!DOCTYPE svg [<!ENTITY a "${'a'.repeat(100_000)}">]><svg>${'&a;'.repeat(500)}</svg>`))).toBe('grow');
  expect(why(() => prolog('<!DOCTYPE svg ['))).toBe('broken');
});

test('a sheet that the file names stands outside', () => expect(prolog(decode(sample(hostile))).outside).toBe(1));

test('units are dots at 96 for an inch; a share and nonsense say no size', () => {
  expect(length('1in')!.dots).toBe(96);
  expect(length('25.4mm')!.dots).toBeCloseTo(96);
  expect(length('72pt')!.dots).toBeCloseTo(96);
  for (const none of ['100%', 'wide', '', '0', '-4', null]) expect(length(none), String(none)).toBeNull();
  expect(why(() => length('1e40'))).toBe('size');
});

test('the size of a file: its own, from its viewBox, or none', () => {
  expect(sizeOf('50mm', '25mm', '0 0 50 25')).toMatchObject({ from: 'file', unit: 'mm', box: [0, 0, 50, 25] });
  expect(sizeOf('100%', '100%', '0 0 24 12')).toMatchObject({ width: 24, height: 12, from: 'box' });
  expect(sizeOf('48', null, '0 0 24 12')).toMatchObject({ width: 48, height: 24, from: 'file' });
  expect(sizeOf(null, null, null)).toBeNull();
  expect(sizeOf('10', null, null)).toBeNull();
  expect(sizeOf(null, null, '0 0 0 5')).toBeNull();
});

test('a picture stays inside what a browser draws', () => {
  expect(ownWidth({ width: 320, height: 240 })).toBe(320);
  expect(ownWidth({ width: 1_000_000, height: 500_000 })).toBe(4096);
  expect(dots({ width: 2, height: 1 }, 1e9)).toEqual([8000, 4000]);
  const [w, h] = dots({ width: 1, height: 1 }, 1e9);
  expect(w * h).toBeLessThanOrEqual(32_000_000);
  expect(dots({ width: 1, height: 1e6 }, 100)).toEqual([1, 8192]);
});

test('a style keeps only what is in the file', () => {
  const kept = 'a { fill: url(#g); src: url("data:font/woff2;base64,AA==") }';
  expect(scrubCss(kept)).toEqual({ css: kept, outside: 0 });
  for (const out of ['@import "http://a/b.css";', 'a{fill:url(http://a/b)}', "a{fill:url( '//a/b' )}", 'a{fill:u\\72l(http://a)}', 'a{background:image-set("http://a" 1x)}', 'a{fill:url(http://a', 'a{fill:url(data:image/svg+xml;base64,AA==)}']) {
    const { css, outside } = scrubCss(out);
    expect(css, out).not.toMatch(/http|\/\/a|svg\+xml/);
    expect(outside, out).toBeGreaterThan(0);
  }
  expect(families('@font-face{font-family:"Own";src:url(data:font/woff;base64,AA==)} text{font-family:\'Some Font\', serif}')).toEqual({ asked: [['Some Font']], brought: ['Own'] });
});

/** The work of `run` takes no more than a second: a file of a few kilobytes must not hold the page. */
const quick = (run: () => unknown) => { const from = performance.now(); try { run(); } catch (e) { if (!(e instanceof Refused)) throw e; } expect(performance.now() - from).toBeLessThan(1000); };

test('a tiny file made to be slow is read in one pass', () => {
  for (const css of ['url(' + ' '.repeat(20_000), 'url('.repeat(100_000), '@font-face{'.repeat(50_000), 'url(#' + ' '.repeat(100_000) + 'x']) { quick(() => scrubCss(css)); quick(() => families(css)); }
  quick(() => prolog('<!DOCTYPE svg [' + '<!--'.repeat(100_000)));
  quick(() => prolog('<!DOCTYPE svg [' + '<!ENTITY a SYSTEM '.repeat(30_000) + '>]><svg/>'));
  quick(() => length('1' + ' '.repeat(100_000) + '!'));
  quick(() => length('1'.repeat(100_000) + '!'));
  expect(why(() => prolog('<!DOCTYPE svg [<!--<!--'))).toBe('broken');
});

test('a backslash in a style does not take the style with it, and an escaped address outside still goes', () => {
  const chinese = 'text { font-family: "\\5FAE\\8F6F" } rect { fill: url(#g) }';
  expect(scrubCss(chinese)).toEqual({ css: chinese, outside: 0 });
  for (const out of ['a{fill:u\\72l(http://a)}', 'a{fill:\\75 rl(http://a)}', '@\\69mport "http://a";', 'a{fill:url(\\68ttp://a)}', 'a{font-family:"url(#"} b{fill:url(http://a)}', 'a{fill:url("#x\n) } b{fill:url(http://a)}']) {
    const { css, outside } = scrubCss(out);
    expect(css, out).not.toMatch(/http|ttp:/);
    expect(outside, out).toBeGreaterThan(0);
  }
});

test('a UTF-8 file with the label of UTF-16 is read', () => expect(decode(sample('<?xml version="1.0" encoding="utf-16"?><svg/>'))).toContain('<svg/>'));

test('a share of the window and no viewBox is 300 by 150, as a browser takes it', () => {
  expect(sizeOf('100%', '100%', null)).toMatchObject({ width: 300, height: 150, from: 'share' });
  expect(sizeOf('100%', '40', null)).toMatchObject({ width: 300, height: 40, from: 'share' });
});

test('the families: each list on its own, also from the short form `font`', () => {
  expect(families('text{font: bold 30px/1.2 "Nope Sans", Arial, serif}').asked).toEqual([['Nope Sans', 'Arial']]);
  expect(families('text{font-family: Arial, Nope; font-size: 3px}').asked).toEqual([['Arial', 'Nope']]);
});
