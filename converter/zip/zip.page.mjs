// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
// What the tool makes is checked by unzip and by python, not by its own reader.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sumOf, zip } from '../../kit/zip.ts';

const sample = name => readFileSync(new URL(`samples/${name}`, import.meta.url));
const photo = readFileSync(new URL('../pictures/samples/photo.jpg', import.meta.url));
const zipOf = async files => Buffer.from(await (await zip(files.map(([name, text]) => ({ name, data: new Blob([text]) })))).arrayBuffer());
/** The folder window of the system cannot be pressed by a test: a folder of the private storage of the browser stands in for it. */
const FOLDER = () => { window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('picked', { create: true }); };

export default ({ test, expect, serve, room, longer, shorter }) => test.describe('converter/zip', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());

  /** `worker`: code that runs in the worker before its own, to play a folder that is slow or that refuses. */
  async function open(browser, { folder = true, worker = '', ...more } = {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block', ...more });
    await context.addInitScript(folder ? FOLDER : () => { delete window.showDirectoryPicker; });
    if (worker) await context.route('**/work-*.js', async route => { const r = await route.fetch(); await route.fulfill({ response: r, body: worker + await r.text() }); });
    const page = await context.newPage(), asked = [], errors = [], saved = [];
    page.on('request', r => asked.push(r.url())); page.on('pageerror', e => errors.push(e.message)); page.on('download', d => saved.push(d));
    await page.goto(`${site.origin}/zip/`);
    await expect(page.locator('#main')).toBeVisible();
    const at = now => expect(page.locator('main')).toHaveAttribute('data-now', now, { timeout: 25_000 });
    return {
      page, asked, errors, saved, at, main: page.locator('#main'), note: page.locator('#note'), rows: page.locator('#list li'),
      give: (name, buffer) => page.locator('#pick').setInputFiles({ name, buffer, mimeType: '' }),
      choose: files => page.locator('#files').setInputFiles(files.map(([name, text]) => ({ name, buffer: Buffer.from(text), mimeType: '' }))),
      async save() { const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /^Save/ }).click()]); return { name: d.suggestedFilename(), bytes: readFileSync(await d.path()) }; },
      /** What stands in the chosen folder: path -> text. */
      folder: () => page.evaluate(async () => {
        const found = {}, walk = async (dir, above) => { for await (const [name, one] of dir.entries()) if (one.kind === 'directory') { found[`${above}${name}/`] = ''; await walk(one, `${above}${name}/`); } else found[above + name] = Array.from(new Uint8Array(await (await one.getFile()).arrayBuffer()), b => String.fromCharCode(b)).join(''); };
        await walk(await (await navigator.storage.getDirectory()).getDirectoryHandle('picked'), '');
        return found;
      }),
      close: () => context.close(),
    };
  }

  test('open a ZIP of the program zip: see it, take one file, take all into a new folder, and nothing leaves the device', async ({ browser }) => {
    const t = await open(browser), n = t.asked.length;
    await expect(t.page.locator('#have .formats > button')).toHaveCount(2);
    expect(await room(t.page)).toEqual([]);
    await t.give('sample.zip', sample('plain.zip'));
    await t.at('list');
    await expect(t.rows).toHaveCount(6);
    await expect(t.page.locator('#what')).toContainText('sample.zip · 4 files, 14 KB unpacked');
    await expect(t.note).toContainText('Lost when you take a file out: its date and its rights, and the comments in the ZIP.');
    await longer(t.page);
    expect(await room(t.page)).toEqual([]);
    await shorter(t.page);
    await t.page.getByRole('button', { name: /^photo\.jpg/ }).click();
    await t.at('result');
    await expect(t.page.locator('.result .said')).toContainText('Opened and checked. The original is not changed.');
    const one = await t.save();
    expect([one.name, one.bytes.equals(photo)]).toEqual(['photo.jpg', true]);
    await expect(t.page.locator('.result .steps button').first(), 'the file can go on to another tool').toBeVisible();
    await t.page.getByRole('button', { name: 'Back to the files' }).click();
    await t.at('list');
    await t.page.getByRole('button', { name: /all 4 files/ }).click();
    await expect(t.note).toContainText('4 files are in the new folder "sample", in the folder that you chose.');
    await t.page.getByRole('button', { name: /all 4 files/ }).click();
    await expect(t.note).toContainText('4 files are in the new folder "sample (2)"');
    const found = await t.folder();
    expect(Object.keys(found).filter(f => f.startsWith('sample/')).sort()).toEqual(['sample/', 'sample/letter.txt', 'sample/nested.zip', 'sample/photo.jpg', 'sample/sub/', 'sample/sub/empty/', 'sample/sub/notes.txt']);
    expect([found['sample/sub/notes.txt'], found['sample/photo.jpg'] === photo.toString('latin1')]).toEqual(['page two\n', true]);
    for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('make a ZIP from files: unzip and python read it, two with one name both stay, and it says what is lost', async ({ browser }) => {
    const t = await open(browser);
    await t.choose([['a.txt', 'one'], ['A.TXT', 'two'], ['café.txt', 'three'], ['out.txt', 'no'], ['empty', '']]);
    await t.at('make');
    await expect(t.rows.locator('.path')).toHaveText(['a.txt', 'A (2).TXT', 'café.txt', 'out.txt', 'empty']);
    await expect(t.note).toContainText('The files are not made smaller');
    await expect(t.note).toContainText('1 name was changed, so that no two are the same.');
    await t.page.getByRole('button', { name: 'Take out out.txt' }).click();
    await expect(t.rows).toHaveCount(4);
    await t.main.click(); await t.at('result');
    const { name, bytes } = await t.save(), box = mkdtempSync(join(tmpdir(), 'hikite-zip-'));
    try {
      expect(name).toBe('files.zip');
      const file = join(box, 'made.zip');
      (await import('node:fs')).writeFileSync(file, bytes);
      expect(execFileSync('unzip', ['-t', file]).toString()).toContain('No errors detected');
      const read = execFileSync('python3', ['-I', '-c', 'import sys,zipfile,json\nwith zipfile.ZipFile(sys.argv[1]) as z: print(json.dumps([[i.filename, z.read(i).decode()] for i in z.infolist()]))', file]);
      expect(JSON.parse(read.toString())).toEqual([['a.txt', 'one'], ['A (2).TXT', 'two'], ['café.txt', 'three'], ['empty', '']]);
    } finally { rmSync(box, { recursive: true, force: true }); }
    // and the tool opens what it made
    await t.page.getByRole('button', { name: 'Back to the files' }).click(); await t.at('make');
    await t.page.reload(); await expect(t.main).toBeVisible();
    await t.give(name, bytes); await t.at('list');
    await expect(t.rows.locator('.path')).toHaveText(['a.txt', 'A (2).TXT', 'café.txt', 'empty']);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a name that is changed to be safe gives that reason', async ({ browser }) => {
    const t = await open(browser);
    await t.choose([['a:b?.txt', 'one']]); await t.at('make');
    await expect(t.note).toContainText('1 name was changed to be safe on your device.');
    await expect(t.note).not.toContainText('no two are the same');
    await t.close();
  });

  test('a ZIP of a stranger: it says what is wrong and which file, names are only text, and a bad file is not saved', async ({ browser }) => {
    const t = await open(browser), leaf = t.page.locator('#leaf');
    const good = await zipOf([['a', 'x']]);
    for (const [name, buffer, says] of [['cut.zip', sample('plain.zip').subarray(0, 900), 'This ZIP is broken'], ['no.zip', Buffer.from('Dear Mr Almeida'), 'This is no ZIP.'], ['r.rar', Buffer.from('Rar!\x1a\x07\x01\x00', 'latin1'), 'Inside, this file is RAR'], ['none.zip', Buffer.alloc(0), 'This file is empty']]) {
      await t.give(name, buffer); await t.at('unread');
      await expect(leaf).toContainText(says);
      await expect(t.main).toHaveText('Choose another');
    }
    await t.give('empty.zip', await zipOf([])); await t.at('list');
    await expect(t.note).toContainText('This ZIP is empty.');
    await t.give('locked.zip', sample('password.zip')); await t.at('list');
    await expect(t.note).toContainText('This ZIP is locked with a password, and hikite cannot open it.');
    await expect(t.page.locator('#list button')).toHaveCount(0);
    await expect(t.main).toBeDisabled();
    await t.give('names.zip', sample('names.zip')); await t.at('list');
    await expect(t.rows.locator('.path').last()).toHaveText('_img src=x_.html');
    await expect(t.page.locator('#list img')).toHaveCount(0);
    await expect(t.note).toContainText('names were changed to be safe');
    // a wrong checksum, and a size that lies
    const bad = await zipOf([['good.txt', 'one'], ['bad.txt', 'two'], ['huge.bin', 'x']]), records = [];
    for (let i = 0; i + 4 <= bad.length; i++) if (bad.readUInt32LE(i) === 0x02014b50) records.push(i);
    bad.writeUInt32LE((sumOf(new TextEncoder().encode('two')) ^ 1) >>> 0, records[1] + 16);
    bad.writeUInt32LE(2_000_000_000, records[2] + 24);
    await t.give('bad.zip', bad); await t.at('list');
    await t.page.getByRole('button', { name: /^bad\.txt/ }).click();
    await expect(t.note).toContainText('bad.txt is damaged: its checksum is wrong. It is not saved.'); await t.at('list');
    await t.page.getByRole('button', { name: /^huge\.bin/ }).click();
    await expect(t.note).toContainText('huge.bin is too large');
    expect(t.saved).toEqual([]);
    await t.main.click();
    await expect(t.note).toContainText('1 file is in the new folder "bad"');
    await expect(t.note).toContainText('bad.txt is damaged');
    expect(await t.folder()).toEqual({ 'bad/': '', 'bad/good.txt': 'one' });
    await t.give('a.zip', good); await t.at('list'); await expect(t.rows).toHaveCount(1);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('more than a folder takes in all: the button is off before the start, and says why', async ({ browser }) => {
    const t = await open(browser), made = await zipOf(Array.from({ length: 100 }, (_, i) => [`${i}.bin`, 'x']));
    for (let i = 0; i + 4 <= made.length; i++) if (made.readUInt32LE(i) === 0x02014b50) made.writeUInt32LE(50_000_000, i + 24);
    await t.give('much.zip', made); await t.at('list');
    await expect(t.note).toContainText('Together these files unpack to 5 GB, and hikite unpacks 4 GB into a folder at one time.');
    await expect(t.main).toBeDisabled();
    await t.close();
  });

  // a folder that waits with each write until the page says something, and that refuses one name
  const HELD = `{ const write = FileSystemWritableFileStream.prototype.write; FileSystemWritableFileStream.prototype.write = function (d) { return new Promise(ok => addEventListener('message', () => ok(write.call(this, d)), { once: true })); }; }\n`;
  const REFUSES = `{ const own = FileSystemDirectoryHandle.prototype.getFileHandle; FileSystemDirectoryHandle.prototype.getFileHandle = function (name, how) { return name === 'x.lnk' && how?.create ? Promise.reject(new TypeError('Name is not allowed.')) : own.call(this, name, how); }; }\n`;

  test('Stop in the middle of a file leaves no half file in the folder', async ({ browser }) => {
    const t = await open(browser, { worker: HELD });
    await t.give('big.zip', await zipOf([['big.bin', 'a'], ['two.bin', 'b']])); await t.at('list');
    await t.main.click();
    await expect.poll(() => t.folder().then(Object.keys, () => [])).toContain('big/big.bin');
    await t.page.getByRole('button', { name: 'Stop' }).click();
    await t.at('list');
    await expect(t.note).toContainText('Stopped. The files that were ready stay in the new folder.');
    expect(await t.folder()).toEqual({ 'big/': '' });
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('a name that the browser does not write is said as that, and the others come out', async ({ browser }) => {
    const t = await open(browser, { worker: REFUSES });
    await t.give('l.zip', await zipOf([['x.lnk', 'a'], ['two.txt', 'b']])); await t.at('list');
    await t.main.click();
    await expect(t.note).toContainText('The browser could not write x.lnk into that folder.');
    expect(await t.folder()).toEqual({ 'l/': '', 'l/two.txt': 'b' });
    await t.close();
  });

  test('thousands of files come a part at a time; a browser that cannot save a folder downloads a few, and says so for many', async ({ browser }) => {
    const t = await open(browser, { folder: false });
    await t.give('many.zip', await zipOf(Array.from({ length: 3000 }, (_, i) => [`f/${i}.txt`, `${i}`]))); await t.at('list');
    await expect(t.rows).toHaveCount(300);
    await expect(t.main).toBeDisabled();
    await expect(t.note).toContainText('This browser cannot save a folder');
    await t.page.getByRole('button', { name: 'Show 300 more of 2,700' }).click();
    await expect(t.rows).toHaveCount(600);
    await t.give('two.zip', await zipOf([['d/1.txt', 'one'], ['2.txt', 'two']])); await t.at('list');
    await t.main.click();
    await expect(t.note).toContainText('2 files saved. Look in your downloads.');
    await expect.poll(() => t.saved.length).toBe(2);
    expect(t.saved.map(d => d.suggestedFilename()).sort()).toEqual(['2.txt', 'd - 1.txt']);
    // the page of the pair: only what goes in
    await t.page.goto(`${site.origin}/zip/zip-to-files/`);
    await expect(t.page.locator('#have .formats > button')).toHaveText('ZIP to files');
    expect(t.errors).toEqual([]);
    await t.close();
  });
});
