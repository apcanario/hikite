// The walk through the three screens. The parts are armory's; the conversion is played, no file is read.
import { mount, sync } from '../../../lib/core.js';
import '../../../lib/upload.js';
import '../../../lib/progress.js';
import '../../../lib/combobox.js';
import '../../../lib/select.js';
import '../../../lib/slider.js';
import '../../../lib/choice.js';
import '../../../lib/button.js';

const root = document.documentElement, STILL = 62, TIME = 4200;
const each = (s, f) => document.querySelectorAll(s).forEach(f);
let run = 0;
function at(value) {
  root.style.setProperty('--at', value / 100);
  each('[data-pct]', el => { el.textContent = Math.round(value); });
  each('progress', bar => { bar.value = value; });
  each('[data-el="value"]', el => { if (el.closest('[data-part="progress"]')) el.textContent = `${Math.round(value)} %`; });
  const step = value < 40 ? 0 : value < 85 ? 1 : 2;
  each('[data-step]', el => { el.dataset.is = +el.dataset.step < step ? 'done' : +el.dataset.step === step ? 'now' : 'later'; });
}
function go(name, play) {
  cancelAnimationFrame(run);
  root.dataset.now = name;
  if (name === 'working') {
    at(play ? 0 : STILL);
    if (play) { const t0 = performance.now(); const tick = now => { const v = Math.min(100, (now - t0) / TIME * 100); at(v); if (v < 100) run = requestAnimationFrame(tick); else location.hash = 'result'; }; run = requestAnimationFrame(tick); }
  }
  scrollTo(0, 0);
  sync(document.body);
  dispatchEvent(new Event('screen'));
}
let play = false;
const read = () => { const name = location.hash.slice(1); go(['choose', 'ready', 'working', 'result'].includes(name) ? name : 'choose', play); play = false; };
addEventListener('hashchange', read);
// in the proposal a press takes the example photo; in the tool it opens the photos of the phone
addEventListener('click', e => {
  if (e.target.closest('input[type="file"], label[data-el="call"]')) { e.preventDefault(); const ready = document.querySelector('[data-screen~="ready"]'); play = !ready; location.hash = ready ? 'ready' : 'working'; }
  const to = e.target.closest('[data-go]'); if (to) { play = to.dataset.go === 'working'; location.hash = to.dataset.go; }
}, true);
mount(document);
read();
