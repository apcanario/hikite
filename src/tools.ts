// The list of the home. No page in here, so a unit test can run it.
export interface Tool { part: string; id: string; name: string; does: string; words: string[]; address: string }

export const PARTS: Record<string, string> = { converter: 'converter', editor: 'editor', create: 'create' };
/** The section says the colour: front/theme.css, data-section. */
export const SECTIONS: Record<string, string> = { converter: 'convert', editor: 'edit', create: 'make' };

/** The tools that hold each word of the question, in their name, their line or their search words. */
export function search(tools: Tool[], question: string): Tool[] {
  const asked = question.toLowerCase().split(/\s+/).filter(Boolean);
  return tools.filter(t => { const all = [t.name, t.does, ...t.words].join(' ').toLowerCase(); return asked.every(w => all.includes(w)); });
}
