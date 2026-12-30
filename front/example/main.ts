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
import { arrived, failed, went, type UploadItem } from '../../lib/upload.js';

mount(document);
const button = (value: string) => document.querySelector<HTMLButtonElement>(`[value="${value}"]`)!;
const go = button('convert'), other = button('other'), halt = button('stop'), photo = document.getElementById('photo')!;
let item: UploadItem | null = null, step = 0;
/** While it works there is no main action, so nothing is filled (DESIGN.md): the one thing to press is Stop. */
const works = (on: boolean) => { go.hidden = on; other.disabled = on; halt.disabled = !on; if (!on) clearInterval(step); };
function start(): void {
  const now = item;
  let share = 0;
  works(true);
  step = setInterval(() => { share = Math.min(1, share + .02); if (!went(now!, share)) works(false); else if (share === 1) { works(false); arrived(now!); } }, 60);
}
photo.closest('[data-part="upload"]')!.addEventListener('partchange', e => { const { what, items } = (e as CustomEvent).detail; if (what === 'add') item = items[0] ?? null; else if (what === 'again') start(); else if (what === 'remove') { works(false); item = null; } });
other.addEventListener('click', () => photo.click());
go.addEventListener('click', () => item ? start() : photo.click());
halt.addEventListener('click', () => { works(false); failed(item!, 'Stopped. The file is not changed'); });
