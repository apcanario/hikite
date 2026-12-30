// The presses of the page. #aurora:indigo:dark:grain,thick opens it so; what is chosen stands in the address
import { play } from './living.js';
const root = document.documentElement, all = [...document.querySelectorAll('fieldset button')], of = b => b.parentElement.dataset.of;
const o = { picture: 'wave', palette: 'stone', mode: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light', fast: false, thick: false, dense: false, grain: false, accent: true };
const parts = location.hash.slice(1).split(':'), has = (k, v) => all.some(b => of(b) === k && b.value === v);
['picture', 'palette', 'mode'].forEach((k, i) => { if (has(k, parts[i])) o[k] = parts[i]; });
if (parts[3] !== undefined) { const on = parts[3].split(','); for (const b of all) if (of(b) === 'effects') o[b.value] = on.includes(b.value); }
const show = () => { root.dataset.mode = o.mode; for (const b of all) b.setAttribute('aria-pressed', of(b) === 'effects' ? o[b.value] : o[of(b)] === b.value); };
show();
const pic = play(document.querySelector('canvas'), o); window.living = pic;
for (const b of all) b.addEventListener('click', () => {
  const k = of(b), next = k === 'effects' ? { [b.value]: !o[b.value] } : { [k]: b.value }; if (k !== 'effects' && o[k] === b.value) return;
  Object.assign(o, next); show(); pic.set(next);
  history.replaceState(null, '', `#${o.picture}:${o.palette}:${o.mode}:${all.filter(b => of(b) === 'effects' && o[b.value]).map(b => b.value)}`);
});
const whole = document.querySelector('.whole'); whole.addEventListener('click', () => { const alone = document.querySelector('main').classList.toggle('alone'); whole.setAttribute('aria-pressed', alone); whole.setAttribute('aria-label', alone ? 'Back to the controls' : 'The picture alone'); });
