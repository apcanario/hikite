// The page about privacy has the approved words, and nothing in it is left to fill in. tests/page.spec.mjs looks at the link to it and at the mark.
// Red after a change of a sentence? The sentence is a promise: it changes only with the yes of the person who gives it, here and in the page.
// A test cannot know if a sentence is true. Before the app is published a person checks each one (README.md).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'vitest';

const page = readFileSync(new URL('../src/privacy.html', import.meta.url), 'utf8').replace(/<!--[^]*?-->/g, '');
const words = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const parts = [...page.matchAll(/<h2>(.*?)<\/h2>([^]*?)(?=<h2>|<\/main>)/g)].map(m => ({ name: words(m[1]), html: m[2], text: words(m[2]) }));
const part = name => parts.find(p => p.name === name) ?? { html: '', text: '' };

const APPROVED = {
  'What stays on your device': "Your files. The work is done on your device, and no file is sent anywhere. To pass a file to a tool, your browser keeps a copy until the tool takes it. A copy that no tool takes goes when you pass on another file a day or more later. Your browser also keeps the names of the last twelve files that you opened, for the list in the menu, where you can take each one off. It also keeps your posters, and the photos, logos and fonts that you put on them. It also keeps your settings of escape. It also keeps the films that you make and keep. What the microphone hears is kept only in a film that you save with its sound. It also keeps the fonts that you make, and the text that you write there. It also keeps the chords that you change. It also keeps the songs that you play or change in groove, what you moved in the last recording of each, and your settings there. It keeps the pages too, so that they open with no network. To delete all of this, clear the data of the site.",
  'What I collect': "I will never gather your data. I will never use this app, or anything that you make with it, to train AI or large language models. This holds for everything that I publish. The company that hosts this page can see your IP address, as with any site. I do not use it.",
  'Changes': "That promise does not change. If another part of this page changes, the new text comes to this address with a new date.",
  'Copyright': "The code of hikite has the MIT licence, and that licence says what you may do with the code. For all the rest, which is the design, the icons, the words and the name, all rights are reserved. You may not use that work, or any part of it, to train, test or improve AI or machine learning models, and you may not mine it for text and data. This reserves my rights under Article 4(3) of Directive (EU) 2019/790. Parts that come with their own licence keep it.",
  'Contact': "To write to me, open an issue on GitHub.",
};

test('src/privacy.html has the approved words, in their order', () => {
  for (const [name, text] of Object.entries(APPROVED)) assert.equal(part(name).text, text, name);
  const order = ['What I collect', 'What stays on your device', 'Changes', 'Copyright', 'Contact'];
  assert.deepEqual(parts.map(p => p.name).filter(n => order.includes(n)), order);
});

test('nothing in src/privacy.html is left to fill in', () => {
  assert.deepEqual(page.match(/(TO FILL IN|what the app keeps on the phone, and|where a person can write, as)[^<]*/g) ?? [], []);
  assert.match(words(page.match(/<p[^>]* id="date">([^]*?)<\/p>/)?.[1] ?? ''), /^\d{1,2}\.? (\p{L}+\.? )+20\d\d$/u, 'the date of the text: 31 January 2027');
  assert.match(part('What stays on your device').text, /\w/, 'what the app keeps on the device');
  // A person writes in the open, on GitHub (30 December 2026); no address of a person since 29 December.
  assert.match(part('Contact').html, /<a href="https:\/\/github\.com\/apcanario\/hikite\/issues">/, 'the link to write');
  assert.doesNotMatch(page, /mailto:|[\w.]+@[\w.]+/, 'no address of a person');
});

test('the browser keeps a signature only when src/privacy.html says so', () => {
  const on = readFileSync(new URL('../editor/fill-pdf/kept.ts', import.meta.url), 'utf8').match(/export const KEEPS: boolean = (true|false);/)?.[1];
  assert.ok(on, 'the switch is there');
  assert.ok(on === 'false' || /signature/.test(part('What stays on your device').text), 'the switch in editor/fill-pdf/kept.ts is on, and the page does not say it');
});
