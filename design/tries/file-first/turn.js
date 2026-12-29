// The walk: a file comes in, it says what it can become, it is turned, it is saved. The work is played; no file is read and nothing is saved.
import { mount, sync } from '../../../lib/core.js';
import '../../../lib/combobox.js';
import '../../../lib/choice.js';
import '../../../lib/slider.js';
import '../../../lib/button.js';
import { kinds, to, why, own } from './formats.js';

const ext = { JPEG: 'jpg', MD: 'md', WebP: 'webp' };
const photo = '<img class="pic" src="../../directions/shared/photo.jpg" alt="An espresso in a red cup">';
const letter = '<div class="letter"><h2>The kitchen tap</h2><p>Dear Mr Almeida,</p><p>The tap in the kitchen has been leaking since Monday, 21 December. I closed the valve under the sink, so nothing is damaged, but there is no water in the kitchen now.</p><p>Please send somebody before Friday. I am at home every day after 18:00, and on Saturday morning.</p><p>Kind regards,<br>Marta Reis</p></div>';
const row = (...c) => c.map(x => `<span>${x}</span>`).join('');
const table = `<div class="cells">${row('date', 'shop', 'what', 'euro')}${[['02.12', 'Pingo', 'food', '41.20'], ['03.12', 'CP', 'train', '14.50'], ['05.12', 'Fnac', 'book', '18.90'], ['08.12', 'Pingo', 'food', '36.75'], ['11.12', 'EDP', 'power', '52.10'], ['14.12', 'Leroy', 'tap', '29.99'], ['15.12', 'Pingo', 'food', '44.05'], ['19.12', 'CP', 'train', '14.50']].map(r => row(...r)).join('')}</div>`;
const inside = `<ul class="inside">${[['plan.pdf', '1.2 MB'], ['kitchen.jpg', '3.4 MB'], ['bath.jpg', '2.9 MB'], ['prices.xlsx', '48 KB'], ['read me.txt', '1 KB']].map(([a, b]) => `<li>${a}<small>${b}</small></li>`).join('')}</ul>`;
const drawing = '<svg class="drawing" viewBox="0 0 24 24" role="img" aria-label="A drawing: a square and a circle"><path d="M4 11h9v9H4z"/><circle cx="16" cy="8" r="4.500"/></svg>';
// an example of each kind; the name and the size change with the format
const sample = {
  pictures: { show: photo, name: 'IMG_4127', size: '2.7 MB', next: { PDF: ['Sign it'], '': ['Put it on a poster'] } },
  vectors: { show: drawing, name: 'logo', size: '18 KB', next: { '': ['Put it on a poster'] } },
  documents: { show: letter, name: 'Letter to the landlord', size: '24 KB', next: { PDF: ['Sign it'], '': [] } },
  data: { show: table, name: 'december', size: '3 KB', next: { '': [] } },
  archives: { show: inside, plain: true, name: 'house', size: '7.1 MB, 5 files inside', next: { '': ['Take out single files'] } },
};
const make = of => { const kind = Object.keys(kinds).find(k => kinds[k].includes(of)), s = sample[kind]; return { ...s, of, file: `${s.name}.${ext[of] ?? of.toLowerCase()}`, to: Object.fromEntries(to[of].map(x => [x, own[`${of}>${x}`] ?? why[x]])) }; };
const special = {
  photos: () => ({ ...make('HEIC'), many: 3, file: '3 photos', size: '8.4 MB', show: `<div class="pics">${photo.repeat(3)}</div>`, next: { '': ['Save them as one ZIP'] } }),
  unread: () => ({ of: 'FIG', file: 'poster.fig', size: '12 MB', show: '<div class="nope">FIG</div>', unread: 'Only Figma opens this file. In Figma, save it as SVG or PDF: hikite reads both.' }),
};
const house = document.querySelector('.turn'), STILL = 62, TIME = 3600;
const one = s => house.querySelector(s), all = s => [...house.querySelectorAll(s)];
let f = make('HEIC'), run = 0;
const put = (s, x) => { for (const e of all(s)) e.textContent = x; };
const at = v => { house.style.setProperty('--at', v / 100); put('[data-pct]', String(Math.round(v))); one('.pct').classList.toggle('before', v > 62); };
function choose(x) {
  const type = `.${ext[x] ?? x.toLowerCase()}`, one_pdf = f.many && x === 'PDF';
  put('[data-want]', f.many && !one_pdf ? `${f.many} ${x}` : x); put('[data-do]', f.many ? `Convert ${f.many} to ${x}` : `Convert to ${x}`);
  put('[data-big]', x); put('[data-why]', one_pdf ? 'One PDF with three pages.' : f.to[x]); put('[data-new]', f.many ? (one_pdf ? 'photos.pdf' : `${f.many} files, ${type}`) : f.name + type);
  one('.next').replaceChildren(...(f.next[x] ?? f.next['']).map(t => { const a = document.createElement('a'); a.className = 'more'; a.href = '#'; a.innerHTML = `<span>${t}</span>${one('.next').dataset.sign}`; return a; }));
}
function take(what) {
  f = special[what]?.() ?? make(to[what] ? what : 'HEIC');
  for (const e of all('.sheet, .raw, .done')) e.innerHTML = f.show;
  put('[data-of]', f.of); put('[data-name]', f.file); put('[data-size]', f.size);
  house.toggleAttribute('data-plain', !!f.plain);
  if (f.unread) { put('[data-help]', f.unread); return; }
  const list = Object.keys(f.to), box = one('.become'), n = list.length;
  box.style.setProperty('--cols', n === 6 ? 3 : n === 8 ? 4 : n);
  box.replaceChildren(...list.map((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.value = x; b.textContent = x; b.dataset.el = 'item'; if (!i) b.setAttribute('aria-checked', 'true'); return b; }));
  choose(list[0]);
}
function go(now, play) {
  cancelAnimationFrame(run);
  if (now === 'ready' && f.unread) now = 'unread';
  house.dataset.now = now;
  if (now === 'working') {
    at(play ? 0 : STILL);
    if (play) { const t0 = performance.now(); const tick = t => { const v = Math.min(100, (t - t0) / TIME * 100); at(v); if (v < 100) run = requestAnimationFrame(tick); else go('result'); }; run = requestAnimationFrame(tick); }
  }
  if (now === 'result') { const r = one('#cmp'); r.value = 78; slide(); }
  sync(document.body);
}
const slide = () => house.style.setProperty('--cmp', one('#cmp').value / 100);
// #DOCX-new: a file comes in and the door opens on it. #DOCX-ready, -working, -result: one screen, for a picture
const read = () => { const [what, now] = decodeURIComponent(location.hash.slice(1)).split('-'); take(what); if (['working', 'result', 'ready'].includes(now)) go(now); else { go('start'); requestAnimationFrame(() => requestAnimationFrame(() => go('ready'))); } };
// in the walk with all screens (design/tries/motion) the movement leads, not the address
const led = document.documentElement.hasAttribute('data-led');
if (!led) { mount(document); read(); addEventListener('hashchange', read); }
one('#cmp').addEventListener('input', slide);
house.addEventListener('click', e => {
  const b = e.target.closest('.become button'); if (b && !led) { for (const x of all('.become button')) x.setAttribute('aria-checked', x === b); choose(b.value); return; }
  const to = e.target.closest('[data-go]'); if (to && !led) go(to.dataset.go, true);
});
addEventListener('click', e => { if (e.target.closest('a[href="#"]')) e.preventDefault(); }, true);
export { take, choose, at, slide, house };
