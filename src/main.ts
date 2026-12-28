// The home: every tool that says so in its tool.json, and one search. It knows no tool by name.
import { PARTS, search, type Tool } from './tools.ts';

const list = document.getElementById('list')!, ask = document.getElementById('ask') as HTMLInputElement, none = document.getElementById('none')!;
const make = (tag: string, text: string) => Object.assign(document.createElement(tag), { textContent: text });

function draw(tools: Tool[]): void {
  list.replaceChildren(...Object.entries(PARTS).flatMap(([part, name]) => {
    const own = tools.filter(t => t.part === part);
    if (!own.length) return [];
    const section = document.createElement('section'), items = document.createElement('ul');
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

const tools = await fetch('./tools.json').then(r => r.json()) as Tool[];
ask.addEventListener('input', () => draw(search(tools, ask.value)));
draw(search(tools, ask.value));
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
console.log('release: page ready'); // the emulator smoke waits for this line: keep it where the first screen is drawn
