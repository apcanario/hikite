import { expect, test } from 'vitest';
import { BadZip, openZip } from './zip-read.ts';
import { BadXml, parse, write } from './xml.ts';
import { zip } from './zip.ts';

/** A ZIP with one packed file that says it is `says` bytes long. */
async function packed(data: Uint8Array<ArrayBuffer>, says: number): Promise<Blob> {
  const body = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()), own = new DataView(new ArrayBuffer(31)), list = new DataView(new ArrayBuffer(47)), end = new DataView(new ArrayBuffer(22));
  own.setUint32(0, 0x04034b50, true); own.setUint16(8, 8, true); own.setUint32(18, body.length, true); own.setUint32(22, says, true); own.setUint16(26, 1, true); own.setUint8(30, 97);
  list.setUint32(0, 0x02014b50, true); list.setUint16(10, 8, true); list.setUint32(20, body.length, true); list.setUint32(24, says, true); list.setUint16(28, 1, true); list.setUint8(46, 97);
  end.setUint32(0, 0x06054b50, true); end.setUint16(10, 1, true); end.setUint32(12, 47, true); end.setUint32(16, 31 + body.length, true);
  return new Blob([own, body, list, end]);
}
const why = (what: Promise<unknown>) => what.then(() => 'read', e => e instanceof BadZip ? e.why : String(e));
test('a file comes out as it went in, packed or not', async () => {
  const words = new TextEncoder().encode('Dear all, '.repeat(500));
  expect(await (await openZip(await packed(words, words.length))).read('a')).toEqual(words);
  const plain = await openZip(await zip([{ name: 'ü/a.txt', data: new Blob(['Dear']) }]));
  expect(plain.names).toEqual(['ü/a.txt']); expect(new TextDecoder().decode((await plain.read('ü/a.txt'))!)).toBe('Dear'); expect(await plain.read('b')).toBeNull();
});
test('one that grows without end is stopped, whatever it says of its size', async () => {
  const bomb = await packed(new Uint8Array(30 * 2 ** 20), 10), limits = { files: 10, one: 2 ** 20, all: 3 * 2 ** 20 };
  expect(bomb.size).toBeLessThan(40_000);
  expect(await why((await openZip(bomb, limits)).read('a'))).toBe('large');
  // many that are each small enough: all of them together count
  const some = await openZip(await packed(new Uint8Array(2 ** 20), 1), limits);
  for (let i = 0; i < 3; i++) expect((await some.read('a'))!.length).toBe(2 ** 20);
  expect(await why(some.read('a'))).toBe('large');
  expect(await why(openZip(bomb, { ...limits, files: 0 }))).toBe('large');
});
test('one that is cut or no ZIP is broken', async () => {
  const good = await packed(new Uint8Array(1000), 1000);
  expect(await why(openZip(good.slice(0, good.size - 30)))).toBe('broken'); expect(await why(openZip(new Blob(['PK'])))).toBe('broken');
});
test('XML: words, marks and names come out as they went in, and what can grow or does not close is refused', () => {
  const text = '<a b="1 &gt; &quot;2&quot;"><c/>x &amp; &#233;<![CDATA[<y>]]></a>';
  expect(write(parse(`<?xml version="1.0"?><!-- no -->${text}`))).toBe('<a b="1 &gt; &quot;2&quot;"><c/>x &amp; é&lt;y&gt;</a>');
  for (const bad of ['<!DOCTYPE a [<!ENTITY b "c">]><a>&b;</a>', '<a><b></a>', '<a', '<a>', '', '<a>'.repeat(9999)]) expect(() => parse(bad), bad.slice(0, 20)).toThrow(BadXml);
});
