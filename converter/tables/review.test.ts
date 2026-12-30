// What the review of HK-18 found: each point with the case that showed it.
import { expect, test } from 'vitest';
import { lookAt, open } from './convert.ts';
import { runs, splitOf } from './csv.ts';
import { about, named, XLSX } from './words.ts';
import { writeXlsx } from './write.ts';
import { formatOf, numberCell } from './xlsx.ts';
import { plain } from './xml.ts';

const of = (text: string) => new TextEncoder().encode(text);
const cell = (raw: string, code: string, id = 164) => numberCell(raw, formatOf(id, code), false);

test('a time of day is no length of time: hours go over 24 only for [h], [m], [s] and the built-in 46', () => {
  for (const code of ['h:mm', 'h:mm:ss']) expect(cell('45000.5', code).text).toBe('12:00:00');
  expect(numberCell('45000.5', formatOf(20, undefined), false).text).toBe('12:00:00');
  expect(cell('1.125', '[h]:mm:ss').text).toBe('27:00:00');
  expect(cell('0.0625', '[mm]:ss').text).toBe('01:30:00');
  expect(numberCell('1.125', formatOf(46, undefined), false).text).toBe('27:00:00');
});

test('a format of zeros and fixed signs is applied: a code keeps its zeros and its signs', () => {
  expect(cell('12345', '000\\-000').text).toBe('012-345');
  expect(cell('1234567', '000-00-0000').text).toBe('001-23-4567');
  expect(cell('123', '00000;-00000').text).toBe('00123');
  expect(cell('-123', '00000;-00000').text).toBe('-00123');
  expect(cell('123', '"A"00000').text).toBe('A00123');
  expect(cell('123', '00000_)').text).toBe('00123');
  expect(cell('1234567', '000').text).toBe('1234567');
});

test('each other format that changes what is seen: the stored number is taken, and it is marked', () => {
  for (const [raw, code] of [['1234.5', '#,##0.00 "€"'], ['1.5', '0'], ['1.5', '00000'], ['-2', '0.00;(0.00)'], ['5', '# ?/?'], ['1234', '#,##0']]) expect(cell(raw!, code!), code).toMatchObject({ changed: true });
  for (const [raw, code] of [['5', 'General'], ['5', '0'], ['1.5', '0.00'], ['0.25', '0%']]) expect(cell(raw!, code!).changed, code).toBeUndefined();
});

test('a share and a part of a second keep their digits', () => {
  expect(cell('0.256', '0%').text).toBe('25.6%');
  expect(cell('0.12345', '0.0%').text).toBe('12.345%');
  expect(cell('0.25', '0%').text).toBe('25%');
  // 1 minute and 2.5 seconds
  expect(cell(String(62.5 / 86_400), 'mm:ss.00').text).toBe('00:01:02.50');
});

test('12,50;3,20 with no head is split at the semicolon', () => {
  expect(splitOf('12,50;3,20\n')).toBe(';');
  expect(splitOf('12,50;3,20\n1,00;2,00\n')).toBe(';');
  // a tie
  expect(splitOf('a,b;c\n')).toBe(';');
  expect(splitOf('name,tags\nbob,x;y\n')).toBe(',');
  expect(splitOf('1,2,3\n4,5,6\n')).toBe(',');
});

test('a boolean that is stored as "true" is TRUE', async () => {
  const made = new Uint8Array(await (await writeXlsx([{ name: 's', rows: [[{ text: 'x' }]] }])).arrayBuffer());
  // the same length, so the ZIP stays whole: it packs nothing
  const text = new TextDecoder('latin1').decode(made), from = '<c r="A1" t="inlineStr"><is><t xml:space="preserve">x</t></is></c>', to = '<c r="A1" t="b"><v>true</v></c>'.padEnd(from.length);
  expect(text).toContain(from);
  const { book } = await open(Uint8Array.from(text.replace(from, to), c => c.charCodeAt(0)));
  expect(book.sheets[0]!.rows[0]![0]!.text).toBe('TRUE');
});

test('a CSV that begins with the letters PK is a CSV', () => {
  expect(named(of('PK,name\n1,a\n'))).toEqual({ kind: 'text/csv' });
  expect(named(of('PK\x05\x06'))).toEqual({ no: 'zip' });
  expect(named(of('PK\x03\x04'))).toEqual({ kind: XLSX });
});

test('a number with a decimal comma stays words in an XLSX, and that is said', async () => {
  const { kind, book } = await open(of('a;b\n1,50;-1.234,5\n'));
  expect(about(lookAt(kind, book), XLSX).lost).toEqual(['2 numbers with a decimal comma stay words: a table program does not add them up']);
});

test('a name that no XML knows stays as it is, and -2+3 is more than a number', () => {
  expect(plain('&constructor; &toString; &amp;constructor;')).toBe('&constructor; &toString; &constructor;');
  expect(['-2+3', '+1-1', '-5-', '+2 + 3'].filter(t => !runs(t))).toEqual([]);
  expect(['-5', '+5', '-.5', '-12,5%', '-1 234,50 €', '-€ 5', '+351 912 345 678', '+1-800-555-1234', '+351 (21) 345-6789'].filter(runs)).toEqual([]);
});
