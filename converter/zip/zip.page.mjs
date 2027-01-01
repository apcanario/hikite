// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
// What the tool makes is checked by unzip and by python, not by its own reader.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { sumOf, zip } from '../../kit/zip.ts';

// a browser on Linux that knows no language cannot read a name with accents from the disk (EncodingError): this process starts it
if (!process.env.LC_ALL) process.env.LANG ||= 'C.UTF-8';

const sample = name => readFileSync(new URL(`samples/${name}`, import.meta.url));
const photo = readFileSync(new URL('../pictures/samples/photo.jpg', import.meta.url));
const zipOf = async files => Buffer.from(await (await zip(files.map(([name, text]) => ({ name, data: new Blob([text]) })))).arrayBuffer());
/** The folder window of the system cannot be pressed by a test: a folder of the private storage of the browser stands in for it. */
const FOLDER = () => { window.showDirectoryPicker = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('picked', { create: true }); };

/** What stands in a folder of the disk: path -> bytes, and a folder is path/ -> null. */
const walk = (dir, above = '') => Object.assign({}, ...readdirSync(dir).map(n => statSync(join(dir, n)).isDirectory() ? { [`${above}${n}/`]: null, ...walk(join(dir, n), `${above}${n}/`) } : { [above + n]: readFileSync(join(dir, n)) }));
const lay = (box, files) => { for (const [name, bytes] of Object.entries(files)) if (bytes === null) mkdirSync(join(box, name), { recursive: true }); else { mkdirSync(dirname(join(box, name)), { recursive: true }); writeFileSync(join(box, name), bytes); } };
const has7z = (() => { try { execFileSync('7z', ['i']); return true; } catch { return false; } })();
/** The programs that open an archive, each into a folder of its own. On GitHub 7z is there and has to be; on another machine without it, samples/made.7z and pack.test.ts stand for it. */
const openers = (file, seven) => [
  ...seven && !has7z && !process.env.CI ? [] : [['7z', out => execFileSync('7z', ['x', '-y', `-o${out}`, file])]],
  ...seven ? [] : [['unzip', out => execFileSync('unzip', ['-q', file, '-d', out])], ['python', out => execFileSync('python3', ['-I', '-c', 'import sys,zipfile\nwith zipfile.ZipFile(sys.argv[1]) as z:\n assert z.testzip() is None; z.extractall(sys.argv[2])', file, out])]],
];
/** Noise that nothing makes smaller, and text. */
const noise = n => { let x = 1; return Buffer.from(Uint8Array.from({ length: n }, () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return x; })); };
const letter = i => Buffer.from(`Letter ${i}: the tap in the kitchen is leaking.\n`.repeat(40 + i % 30));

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
    await expect(t.page.locator('#have .formats > button')).toHaveCount(3);
    await expect(t.main).toHaveText('Pack files');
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
    await expect(t.note).toContainText('Opens on every device.');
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

  /** Drops files or folders of the disk on the page, as a person does. */
  async function drop(page, files) {
    const cdp = await page.context().newCDPSession(page), data = { items: [], files, dragOperationsMask: 1 };
    for (const type of ['dragEnter', 'dragOver', 'drop']) await cdp.send('Input.dispatchDragEvent', { type, x: 150, y: 300, data });
  }
  /** Makes the archive, saves it, and opens it with the programs: the same names and bytes as `files`. */
  async function made(t, box, kind, files, name) {
    await t.page.locator(`#become [value="${kind}"]`).click();
    await expect(t.main).toHaveText(`Make the ${kind}`);
    await t.main.click(); await t.at('result');
    const got = await t.save(), file = join(box, `made.${kind.toLowerCase()}`);
    expect(got.name).toBe(name);
    writeFileSync(file, got.bytes);
    for (const [by, open] of openers(file, kind === '7Z')) {
      const out = join(box, `${kind}-${by}`);
      mkdirSync(out); open(out);
      const found = walk(out);
      expect(Object.keys(found).sort(), `${by}: the names`).toEqual(Object.keys(files).sort());
      for (const [n, bytes] of Object.entries(files)) if (bytes) expect(found[n].equals(bytes), `${by}: ${n}`).toBe(true);
    }
    await t.page.getByRole('button', { name: 'Back to the files' }).click(); await t.at('make');
    return got.bytes.length;
  }

  test('a dropped folder with folders inside, accents and an empty one: a ZIP and a 7Z, opened by unzip, 7z and python; the size before and after is said', async ({ browser }) => {
    const t = await open(browser), box = mkdtempSync(join(tmpdir(), 'hikite-pack-'));
    const files = { 'férias/': null, 'férias/dia 1/': null, 'férias/dia 1/olá é.txt': letter(1), 'férias/dia 1/fundo/': null, 'férias/dia 1/fundo/日本.txt': letter(2), 'férias/vazia/': null, 'férias/nada.txt': Buffer.alloc(0), 'férias/foto.bin': noise(1_100_000), 'férias/longo.txt': Buffer.concat(Array.from({ length: 900 }, (_, i) => letter(i))) };
    try {
      lay(join(box, 'in'), files);
      await drop(t.page, [join(box, 'in', 'férias')]); await t.at('make');
      await expect(t.page.locator('#what')).toHaveText(/^New ZIP · 5 files, /);
      await expect(t.rows.locator('.path')).toHaveText(['férias/dia 1/fundo/日本.txt', 'férias/dia 1/olá é.txt', 'férias/foto.bin', 'férias/longo.txt', 'férias/nada.txt', 'férias/vazia/']);
      await expect(t.note).not.toContainText('Empty folders');
      expect(await room(t.page)).toEqual([]);
      const total = Object.values(files).reduce((n, b) => n + (b?.length ?? 0), 0), n = t.asked.length;
      expect(await made(t, box, 'ZIP', files, 'férias.zip')).toBeLessThan(total / 2);
      expect(t.asked.slice(n).filter(u => u.endsWith('.wasm')), 'the engine of 7Z does not come with a ZIP').toEqual([]);
      expect(await made(t, box, '7Z', files, 'férias.7z')).toBeLessThan(total / 2);
      await t.main.click(); await t.at('result');
      await expect(t.page.locator('.result .data')).toHaveText(/^7Z, 5 files, 3[.,]?\d* MB before, 1[.,]1 MB now$/);
      for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
      expect(t.errors).toEqual([]);
    } finally { rmSync(box, { recursive: true, force: true }); await t.close(); }
  });

  test('one file, and 200 files; a second drop goes into the same one, and a ZIP that is given by "Files" is packed and not opened', async ({ browser }) => {
    const t = await open(browser), box = mkdtempSync(join(tmpdir(), 'hikite-pack-')), many = Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`${i}.txt`, letter(i)]));
    try {
      mkdirSync(join(box, 'one')); mkdirSync(join(box, 'many'));
      await t.choose([['carta.txt', letter(3)]]); await t.at('make');
      for (const kind of ['ZIP', '7Z']) await made(t, join(box, 'one'), kind, { 'carta.txt': letter(3) }, `carta.${kind.toLowerCase()}`);
      await t.page.getByRole('button', { name: 'Take out carta.txt' }).click(); await t.at('start');
      await expect(t.main).toHaveText('Pack files');
      await t.choose(Object.entries(many).slice(0, 150)); await t.at('make');
      lay(join(box, 'in'), Object.fromEntries(Object.entries(many).slice(150)));
      await drop(t.page, Object.keys(many).slice(150).map(f => join(box, 'in', f)));
      await expect(t.page.locator('#what')).toContainText('200 files');
      for (const kind of ['ZIP', '7Z']) await made(t, join(box, 'many'), kind, many, `files.${kind.toLowerCase()}`);
      await t.page.reload(); await expect(t.main).toBeVisible();
      await t.choose([['a.zip', sample('plain.zip')]]); await t.at('make');
      await expect(t.rows.locator('.path')).toHaveText(['a.zip']);
      await t.main.click(); await t.at('result');
      expect((await t.save()).name, 'never the name of the original').toBe('a-new.zip');
      expect(t.errors).toEqual([]);
    } finally { rmSync(box, { recursive: true, force: true }); await t.close(); }
  });

  test('the key for a folder: the folders stay, an empty one is said, and a phone that cannot choose one does not show it', async ({ browser }) => {
    // Chromium takes a folder from a test only in a window of 500 px and more
    const t = await open(browser, { viewport: { width: 600, height: 844 } }), box = mkdtempSync(join(tmpdir(), 'hikite-pack-'));
    try {
      lay(join(box, 'casa'), { 'a 10.txt': 'x', 'a 2.txt': 'x', 'b/c.txt': 'y', 'vazia/': null });
      await t.page.locator('#folder').setInputFiles(join(box, 'casa')); await t.at('make');
      await expect(t.rows.locator('.path')).toHaveText(['casa/a 2.txt', 'casa/a 10.txt', 'casa/b/c.txt']);
      await expect(t.note).toContainText('Empty folders do not come along with this key.');
    } finally { rmSync(box, { recursive: true, force: true }); await t.close(); }
    const old = await open(browser, { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1' });
    await expect(old.page.locator('#have .formats > button b')).toHaveText(['Files', 'ZIP']);
    expect(await room(old.page)).toEqual([]);
    await old.close();
  });

  test('drops that take long wait for each other and nothing is lost; a drop on the result begins a new one; the list can be emptied', async ({ browser }) => {
    const t = await open(browser), box = mkdtempSync(join(tmpdir(), 'hikite-pack-')), paths = t.rows.locator('.path');
    try {
      lay(box, { 'A/1.txt': 'a', 'B/2.txt': 'b', 'B/C/3.txt': 'c', 'd.txt': 'd', 'e.txt': 'e' });
      // a slow disk: each folder is read late; and later one that cannot be read
      await t.page.evaluate(() => {
        const own = DataTransferItem.prototype.webkitGetAsEntry, late = e => { if (e?.isDirectory) { const make = e.createReader.bind(e); e.createReader = () => { const r = make(); return { readEntries: (ok, no) => window.bad ? no(new Error('no')) : setTimeout(() => r.readEntries(all => ok(all.map(late)), no), 250) }; }; } return e; };
        DataTransferItem.prototype.webkitGetAsEntry = function () { return late(own.call(this)); };
      });
      await drop(t.page, [join(box, 'A')]); await drop(t.page, [join(box, 'B')]);
      await expect(t.main).toHaveText('Reading what you dropped');
      await expect(t.main).toBeDisabled();
      await expect(paths).toHaveText(['A/1.txt', 'B/2.txt', 'B/C/3.txt']);
      await t.main.click(); await t.at('result');
      await drop(t.page, [join(box, 'B'), join(box, 'd.txt')]);
      await expect(paths).toHaveText(['B/2.txt', 'B/C/3.txt', 'd.txt']);
      await t.main.click(); await t.at('result');
      // "Another file" begins anew, "Back to the files" goes on
      await t.page.getByRole('button', { name: 'Back to the files' }).click(); await t.at('make');
      await expect(t.rows).toHaveCount(3);
      await t.main.click(); await t.at('result');
      const [c] = await Promise.all([t.page.waitForEvent('filechooser'), t.page.getByRole('button', { name: 'Another file' }).click()]);
      await c.setFiles(join(box, 'e.txt')); await t.at('make');
      await expect(paths).toHaveText(['e.txt']);
      expect(await room(t.page)).toEqual([]);
      await t.page.getByRole('button', { name: 'Empty the list' }).click(); await t.at('start');
      await expect(t.main).toHaveText('Pack files');
      await t.page.evaluate(() => { window.bad = true; });
      await t.give('no.zip', Buffer.from('Dear Mr Almeida')); await t.at('unread');
      await drop(t.page, [join(box, 'A')]); await t.at('start');
      await expect(t.note).toContainText('The browser could not read that folder, so nothing of it is taken.');
      expect(t.errors).toEqual([]);
    } finally { rmSync(box, { recursive: true, force: true }); await t.close(); }
  });

  test('Stop ends the packing, and a 7Z whose engine does not come says so; a ZIP is made all the same', async ({ browser }) => {
    const t = await open(browser);
    await t.choose([['a.bin', Buffer.concat(Array.from({ length: 6000 }, (_, i) => letter(i)))]]); await t.at('make');
    await t.page.locator('#become [value="7Z"]').click();
    await t.page.route('**/*.wasm', r => r.abort());
    await t.main.click();
    await expect(t.note).toContainText('The part of hikite that packs a 7Z did not load.'); await t.at('make');
    await t.page.unroute('**/*.wasm');
    await t.main.click(); await t.at('working');
    await t.page.getByRole('button', { name: 'Stop' }).click(); await t.at('make');
    await expect(t.note).toContainText('Stopped.');
    await t.page.locator('#become [value="ZIP"]').click(); await t.main.click(); await t.at('result');
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('with no network: a ZIP after the first visit, and a 7Z too once files were given', async ({ browser }) => {
    const t = await open(browser, { serviceWorkers: 'allow' });
    await expect.poll(() => t.page.evaluate(async () => { await navigator.serviceWorker.ready; return !!navigator.serviceWorker.controller; })).toBe(true);
    await t.choose([['a.txt', letter(1)]]); await t.at('make');
    await expect.poll(() => t.page.evaluate(async () => { for (const k of await caches.keys()) if ((await (await caches.open(k)).keys()).some(r => r.url.endsWith('.wasm'))) return true; return false; }), 'the engine is kept').toBe(true);
    await t.page.context().setOffline(true);
    await t.page.reload(); await expect(t.main).toHaveText('Pack files');
    await t.choose([['a.txt', letter(1)]]); await t.at('make');
    for (const kind of ['ZIP', '7Z']) { await t.page.locator(`#become [value="${kind}"]`).click(); await t.main.click(); await t.at('result'); await t.page.getByRole('button', { name: 'Back to the files' }).click(); }
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('the homes offer to pack any file: "Open a file" asks what it becomes, and "Any file" stands in the archives', async ({ browser }) => {
    const t = await open(browser), { page } = t;
    await page.addInitScript(() => localStorage.setItem('hikite.closed', '{"free":true}'));
    const give = async (button, name, type) => { const [c] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: button }).click()]); expect(await c.element().getAttribute('accept')).toBe(''); await c.setFiles({ name, mimeType: type, buffer: photo }); };
    const sheet = page.getByRole('dialog');
    await page.goto(site.origin);
    await give('Open a file', 'photo.jpg', 'image/jpeg');
    await expect(sheet.getByRole('heading')).toHaveText('photo.jpg');
    await expect(sheet.locator('.row')).toHaveText(['Turn it into PNG, WebP or another', 'Turn it into a PDF', 'Pack it into a ZIP', 'Pack it into a 7Z']);
    expect(await room(page)).toEqual([]);
    await page.keyboard.press('Escape'); await expect(sheet).toHaveCount(0);
    await give('Open a file', 'a.fig', '');
    await expect(sheet.locator('.row')).toHaveText(['Pack it into a ZIP', 'Pack it into a 7Z']);
    await sheet.getByRole('button', { name: 'Pack it into a 7Z' }).click();
    await t.at('make');
    await expect(t.page.locator('#what')).toContainText('New 7Z · 1 file');
    await expect(t.page.locator('#become [value="7Z"]')).toHaveAttribute('aria-checked', 'true');
    // a browser that keeps nothing: the tool opens with the kind chosen, and says that the file is not there
    await page.goto(site.origin);
    await page.evaluate(() => { StorageManager.prototype.getDirectory = () => Promise.reject(new DOMException('no', 'SecurityError')); });
    await give('Open a file', 'a.fig', '');
    await sheet.getByRole('button', { name: 'Pack it into a 7Z' }).click();
    await expect(t.note).toContainText('The file did not come along. Choose it here.');
    await page.goto(`${site.origin}/converter.html#archives`);
    await give(/^Any file: choose a file/, 'b.zip', 'application/zip');
    await t.at('make');
    await expect(t.page.locator('#what'), 'packed, not opened').toContainText('New ZIP · 1 file');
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
