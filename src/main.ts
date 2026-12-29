// The home: every tool that says so in its tool.json, and one search. It knows no tool by name.
import '../lib/search.js';
import '../lib/top-bar.js';
import { mount, sync } from '../lib/core.js';
import { PARTS, SECTIONS, search, type Tool } from './tools.ts';

const list = document.getElementById('list')!, ask = document.getElementById('ask') as HTMLInputElement, pages = document.getElementById('pages')!, none = document.getElementById('none')!;
const make = (tag: string, text: string) => Object.assign(document.createElement(tag), { textContent: text });

function draw(tools: Tool[]): void {
  list.replaceChildren(...Object.entries(PARTS).flatMap(([part, name]) => {
    const own = tools.filter(t => t.part === part);
    if (!own.length) return [];
    const section = Object.assign(document.createElement('section'), { id: part }), items = document.createElement('ul');
    section.dataset.section = SECTIONS[part];
    items.append(...own.map(t => {
      const item = document.createElement('li'), link = Object.assign(document.createElement('a'), { href: t.address });
      link.append(make('strong', t.name), make('span', t.does));
      item.append(link);
      return item;
    }));
    section.append(make('h2', `hikite ${name}`), items);
    return [section];
  }));
  none.hidden = tools.length > 0;
}

mount(document); // before the list comes: the menu works without it
const tools = await fetch('./tools.json').then(r => r.json()) as Tool[];
// the menu has the sections that hold a tool, and the page about privacy after them
pages.prepend(...Object.entries(PARTS).filter(([part]) => tools.some(t => t.part === part)).map(([part, name]) => {
  const link = Object.assign(document.createElement('a'), { href: `#${part}`, textContent: name });
  link.dataset.el = 'link';
  return link;
}));
sync(document.querySelector('[data-part="top-bar"]')!);
// a section that the search has taken away comes back for the one who goes there
pages.addEventListener('click', e => {
  const goal = (e.target as Element).closest('a')?.getAttribute('href') ?? '';
  if (goal.startsWith('#') && !document.querySelector(goal)) { ask.value = ''; sync(ask.form!); draw(tools); }
});
ask.form!.addEventListener('submit', e => e.preventDefault());
ask.addEventListener('input', () => draw(search(tools, ask.value)));
draw(search(tools, ask.value));
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
console.log('release: page ready'); // the emulator smoke waits for this line: keep it where the first screen is drawn
