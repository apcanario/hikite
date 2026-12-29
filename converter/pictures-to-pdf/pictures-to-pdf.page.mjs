// What a person does with this tool, in the built page in Chromium. tests/page.spec.mjs finds this file and gives it what all pages share.
import { near, openTool, pagesIn, same, sample } from '../../kit/pages.page.mjs';

export default ({ test, expect, serve, room, longer }) => test.describe('converter/pictures-to-pdf', () => {
  let site;
  test.beforeAll(async () => { site = await serve('dist'); });
  test.afterAll(() => site?.close());
  const open = (browser, more) => openTool({ browser, site, id: 'pictures-to-pdf', expect, ...more });
  const SUN = [235, 98, 85], WHITE = [255, 255, 255];

  for (const [file, size, dots] of [['photo.jpg', [631, 842], [[0, .3, .45, SUN]]], ['see-through.png', [842, 631], [[0, .3, .48, SUN], [0, 0, 0, WHITE]]], ['picture.webp', [842, 631], [[0, .3, .48, SUN]]]])
    test(`${file.split('.')[1]} to PDF: one page with the shape of the picture, upright, and nothing leaves the device`, async ({ browser }) => {
      const t = await open(browser), n = t.asked.length;
      await t.give(file); await t.at('ready'); await t.work();
      await expect(t.page.locator('.result .said')).toContainText('Opened and checked. The original is not changed.');
      const { name, bytes } = await t.save();
      expect(name).toBe(file.replace(/\w+$/, 'pdf'));
      expect((await pagesIn(bytes)).map(p => p.size)).toEqual([size]);
      for (const [i, c] of (await t.look(bytes, dots)).entries()) near(expect, c, dots[i][3]);
      expect(bytes.toString('latin1'), 'the place is not in the new file').not.toMatch(/Exif|GPS/);
      for (const url of t.asked.slice(n)) expect(url).toMatch(new RegExp(`^(blob:)?${site.origin}/`));
      expect(t.errors).toEqual([]);
      await t.close();
    });

  test('many pictures in the order and the turn that a person gives them, on A4', async ({ browser }) => {
    const t = await open(browser);
    await t.give('photo.jpg', 'see-through.png'); await t.at('ready');
    await t.page.locator('#more').click();
    await t.give('print.jpg'); await expect(t.tiles).toHaveCount(3);
    await expect(t.main).toBeEnabled();
    await expect(t.note).toContainText('Lost: See-through parts: they turn white. The notes in the files, as a date and a place.');
    await t.tick(3).check(); await t.tool('earlier').click(); await t.tool('earlier').click(); await t.tool('right').click();
    await t.goal('A4 paper');
    await expect(t.note).toContainText('One PDF with 3 pages. Each picture stands whole on A4, with white around it.');
    await t.work();
    const { bytes } = await t.save();
    expect((await pagesIn(bytes)).map(p => p.size)).toEqual([[595, 842], [595, 842], [842, 595]]);
    const [red, blue, sun, edge] = await t.look(bytes, [[0, .5, .2], [0, .5, .8], [1, .3, .45], [1, .5, .003]]);
    expect(red[0]).toBeGreaterThan(200); expect(blue[0], 'red over blue: it was turned to the right').toBeLessThan(80);
    near(expect, sun, SUN); near(expect, edge, WHITE);
    await t.close();
  });

  test('a photo goes in as it is, with no new loss, and only what is beside the picture stays out', async ({ browser }) => {
    const t = await open(browser), photo = sample('pictures-to-pdf', 'photo.jpg'), dots = photo.subarray(photo.indexOf(Buffer.from([0xff, 0xda])));
    await t.give('photo.jpg'); await t.at('ready');
    await expect(t.note).not.toContainText('detail');
    await t.work();
    expect((await t.save()).bytes.includes(dots)).toBe(true);
    await t.close();
  });

  test('small pictures with hard edges: a code of squares, an icon, a thin strip, in both papers and turned', async ({ browser }) => {
    test.setTimeout(90_000);
    const t = await open(browser);
    /** Black and white squares, `cells` across, each `dots` wide. */
    const squares = (cells, dots, down = cells) => t.page.evaluate(([cells, dots, down]) => { const c = document.createElement('canvas'), p = c.getContext('2d'); c.width = cells * dots; c.height = down * dots; p.fillStyle = '#fff'; p.fillRect(0, 0, c.width, c.height); p.fillStyle = '#000'; let n = 7; for (let y = 0; y < down; y++) for (let x = 0; x < cells; x++) { n = n * 1103515245 + 12345 & 0x7fffffff; if (n >> 16 & 1) p.fillRect(x * dots, y * dots, dots, dots); } return c.toDataURL().split(',')[1]; }, [cells, dots, down]).then(b => Buffer.from(b, 'base64'));
    const all = []; for (const [cells, dots, down] of [[29, 1], [29, 4], [29, 10], [57, 1], [57, 8], [16, 1], [32, 1], [64, 1], [300, 1, 80], [3000, 1, 4], [3, 1], [1000, 3]]) all.push({ name: `${cells}-${dots}.png`, buffer: await squares(cells, dots, down) });
    for (const paper of ['Its own shape', 'A4 paper']) for (const turn of [false, true]) {
      await t.give(...all); await t.at('ready'); await t.goal(paper);
      if (turn) { await t.tool('every').click(); await t.tool('right').click(); }
      await t.work();
    }
    await t.close();
  });

  test('a file that does not go: what it is and a way on; and beside good ones it is named', async ({ browser }) => {
    const t = await open(browser), leaf = t.page.locator('#leaf'), photo = sample('pictures-to-pdf', 'photo.jpg');
    for (const [name, buffer, says] of [['a.jpg', photo.subarray(0, 300), /This JPEG is broken/], ['a.pdf', Buffer.from('%PDF-1.7'), /This is a PDF already/], ['a.jpg', Buffer.from('\0\0\0\x18ftypheic\0\0\0\0mif1', 'latin1'), /Inside, this file is HEIC/], ['a.png', Buffer.from('Dear'), /no picture that hikite knows/], ['a.webp', Buffer.alloc(0), /This file is empty/]]) {
      await t.give({ name, buffer }); await expect(leaf).toContainText(says); await t.at('unread');
    }
    await t.give({ name: 'letter.txt', buffer: Buffer.from('Dear') }, 'picture.webp'); await t.at('ready');
    await expect(t.note).toContainText('Not in it: letter.txt. This is no picture that hikite knows.');
    await expect(t.tiles).toHaveCount(1);
    expect(t.errors).toEqual([]);
    await t.close();
  });

  test('the next step after a picture is a PDF, and it comes in with the file', async ({ browser }) => {
    const t = await open(browser);
    await t.page.goto(`${site.origin}/pictures/`, { waitUntil: 'networkidle' });
    await t.page.locator('#pick').setInputFiles({ name: 'boat.jpg', mimeType: 'image/jpeg', buffer: sample('pictures-to-pdf', 'photo.jpg') });
    await t.at('ready'); await t.main.click(); await t.at('result');
    await t.page.getByRole('button', { name: 'Turn it into a PDF' }).click();
    await expect(t.page).toHaveURL(/\/pictures-to-pdf\//);
    await t.at('ready'); await expect(t.note).toContainText('boat.png');
    await t.close();
  });

  same({ test, expect, room, longer }, 'pictures-to-pdf', () => site, { files: ['photo.jpg', 'see-through.png', 'picture.webp'], goal: 'A4 paper' });
});
