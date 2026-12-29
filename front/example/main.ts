// The parts of the first converter in the look of hikite, to press. The work is played: no file is read and none is made.
import '../../lib/button.js';
import '../../lib/choice.js';
import '../../lib/compare.js';
import '../../lib/disclosure.js';
import '../../lib/doors.js';
import '../../lib/field.js';
import '../../lib/file-preview.js';
import '../../lib/progress.js';
import '../../lib/select.js';
import '../../lib/slider.js';
import '../../lib/switch.js';
import '../../lib/top-bar.js';
import { mount } from '../../lib/core.js';
import { arrived, went } from '../../lib/upload.js';

mount(document);
const go = document.querySelector<HTMLButtonElement>('[value="convert"]')!, other = document.querySelector<HTMLButtonElement>('[value="other"]')!, photo = document.getElementById('photo')!;
let item: unknown = null;
photo.closest('[data-part="upload"]')!.addEventListener('partchange', e => { const { what, items } = (e as CustomEvent).detail; if (what === 'add') item = items[0] ?? null; });
other.addEventListener('click', () => photo.click());
go.addEventListener('click', () => {
  if (!item) return photo.click();
  const now = item;
  let share = 0;
  const step = setInterval(() => { share = Math.min(1, share + .02); if (!went(now, share)) clearInterval(step); else if (share === 1) { clearInterval(step); arrived(now); } }, 60);
});
