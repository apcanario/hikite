// "Last on this device": a tool writes what a person has opened or made, and the homes show it. The form: kit/README.md.
export interface Last { tool: string; name: string; at: number }
const KEY = 'hikite.last', MOST = 12;

/** What was written, the newest first. What is not in the form is left out, and a browser that keeps nothing gives an empty list. */
export function last(): Last[] {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return (Array.isArray(all) ? all : []).filter((l): l is Last => typeof l?.tool === 'string' && typeof l.name === 'string' && l.name.trim() !== '' && typeof l.at === 'number').sort((a, b) => b.at - a.at);
  } catch { return []; }
}
/** A tool calls this when a file is saved or a work is kept, with its own id. The same name of the same tool stands once. */
export function remember(tool: string, name: string): void {
  const rest = last().filter(l => l.tool !== tool || l.name !== name);
  try { localStorage.setItem(KEY, JSON.stringify([{ tool, name, at: Date.now() }, ...rest].slice(0, MOST))); } catch { /* no storage: nothing is kept */ }
}
