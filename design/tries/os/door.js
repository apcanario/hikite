// The doors of the try: what a press opens, the same press closes again (the first one opens then). The parts are armory's. Nothing is saved and nothing sounds.
import { mount, sync } from '../../../lib/core.js';
import '../../../lib/combobox.js';
import '../../../lib/choice.js';
import '../../../lib/slider.js';
import '../../../lib/button.js';

const all = s => [...document.querySelectorAll(s)];
for (const box of all('.doors')) {
  const panels = [...box.children];
  const open = one => { for (const p of panels) { p.toggleAttribute('data-open', p === one); p.querySelector('.tab').setAttribute('aria-expanded', p === one); } box.style.setProperty('--open', panels.indexOf(one)); };
  open(panels.find(p => p.hasAttribute('data-open')));
  box.addEventListener('click', e => { const tab = e.target.closest('.tab'); if (!tab) return; const p = tab.parentElement; open(p.hasAttribute('data-open') ? panels[(panels.indexOf(p) + 1) % panels.length] : p); });
}
const pull = document.querySelector('.paper .pull');
pull?.addEventListener('click', () => { const on = pull.closest('.paper').toggleAttribute('data-pulled'); pull.setAttribute('aria-expanded', on); });
document.querySelector('[data-play]')?.addEventListener('click', () => document.querySelector('.jam').toggleAttribute('data-stopped'));
for (const b of all('[aria-pressed]')) b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
// a link that has no page in this try goes nowhere
addEventListener('click', e => { if (e.target.closest('a[href="#"]')) e.preventDefault(); });
mount(document);
sync(document.body);
