// "Last on this device": the homes write the file that a person opens, a tool what is opened or made in it, and the menu of the homes shows it. The form: kit/README.md.
export interface Last { tool: string; name: string; at: number }
const KEY = 'hikite.last', MOST = 12;

/** What was written, the newest first. What is not in the form is left out, and a browser that keeps nothing gives an empty list. */
export function last(): Last[] {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return (Array.isArray(all) ? all : []).filter((l): l is Last => typeof l?.tool === 'string' && typeof l.name === 'string' && l.name.trim() !== '' && typeof l.at === 'number').sort((a, b) => b.at - a.at);
  } catch { return []; }
}
/** For a file that is opened, and a work that is kept, with the id of the tool. The same name of the same tool stands once. */
export function remember(tool: string, name: string): void {
  keep([{ tool, name, at: Date.now() }, ...others(tool, name)]);
}
/** A person takes it off the list: its name goes from the device, until it is opened again. */
export function forget(tool: string, name: string): void { keep(others(tool, name)); }

const others = (tool: string, name: string) => last().filter(l => l.tool !== tool || l.name !== name);
function keep(list: Last[]): void { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MOST))); } catch { /* no storage: nothing is kept */ } }
