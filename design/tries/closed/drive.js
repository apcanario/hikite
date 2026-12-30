const doors = document.getElementById('doors'), all = [...doors.querySelectorAll('.door')], logo = doors.querySelector('.logo');
const desk = matchMedia('(min-width: 900px)');
const isOpen = (d) => d.hasAttribute('data-now');
function draw() {
  const open = all.filter(isOpen), n = open.length;
  doors.dataset.open = n;
  const seen = n === 0 || (desk.matches && n === 1); // is there any of the logo to see
  logo.toggleAttribute('inert', !seen);
  let before = false;
  for (const d of all) {
    const on = isOpen(d);
    d.querySelector('[data-el="name"]').setAttribute('aria-expanded', on);
    d.querySelector('[data-el="body"]').toggleAttribute('inert', !on);
    d.toggleAttribute('data-back', !on && !seen && !before); // the chevron points the way the line goes
    before ||= on;
  }
}
function press(d) {
  const on = !isOpen(d);
  if (on && !desk.matches) all.forEach((o) => o.removeAttribute('data-now')); // a phone has room for one
  d.toggleAttribute('data-now', on);
  draw();
}
all.forEach((d) => d.querySelector('[data-el="name"]').addEventListener('click', () => press(d)));
desk.addEventListener('change', () => { if (!desk.matches) all.filter(isOpen).slice(1).forEach((d) => d.removeAttribute('data-now')); draw(); });
// the way back from a tool: /#create has that door open
const byName = () => { const d = all.find((d) => '#' + d.dataset.value === location.hash); if (d && !isOpen(d)) press(d); };
draw(); byName(); addEventListener('hashchange', byName);
requestAnimationFrame(() => requestAnimationFrame(() => doors.classList.add('ready')));
// the note of the first visit
const note = document.getElementById('note'), foot = note.parentElement, main = document.getElementById('main');
let read = false; try { read = !!localStorage.getItem('drawing-note'); } catch {}
note.hidden = read && location.hash !== '#note';
note.querySelector('button').addEventListener('click', () => {
  try { localStorage.setItem('drawing-note', '1'); } catch {}
  const h = foot.offsetHeight, end = () => { note.hidden = true; note.classList.remove('goes'); foot.classList.remove('goes'); foot.style.height = ''; };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return end();
  foot.style.height = h + 'px'; foot.offsetHeight; foot.classList.add('goes'); note.classList.add('goes');
  foot.style.height = getComputedStyle(document.documentElement).getPropertyValue('--act'); setTimeout(end, 720);
});
// a drawing: the tools do not open here
document.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); });
document.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
