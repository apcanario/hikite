// The next steps after a result, from tools.json: what takes the new file. No page in here, so a unit test can run it. It knows no tool by name.

/** One line of tools.json, as far as a next step needs it: kit/README.md. */
export interface Tool { part: string; id: string; name: string; address: string; takes?: string[]; gives?: string[]; next?: string }
export interface Step { words: string; name: string; address: string }

const OFFICE = 'application/vnd.openxmlformats-officedocument.';
/** The types whose name does not stand in them. steps.test.ts holds them to the names of the homes. */
const NAMES: Record<string, string> = {
  'image/webp': 'WebP', 'image/heif': 'HEIC', 'image/vnd.adobe.photoshop': 'PSD', 'application/postscript': 'EPS', 'application/vnd.adobe.illustrator': 'AI', 'application/illustrator': 'AI',
  [`${OFFICE}wordprocessingml.document`]: 'DOCX', [`${OFFICE}presentationml.presentation`]: 'PPTX', [`${OFFICE}spreadsheetml.sheet`]: 'XLSX', 'application/x-mobipocket-ebook': 'MOBI',
  'text/markdown': 'MD', 'text/plain': 'TXT', 'application/x-zip-compressed': 'ZIP', 'application/x-7z-compressed': '7Z', 'application/x-rar-compressed': 'RAR', 'application/octet-stream': 'files',
};
/** What people call a file type: "JPEG" for image/jpeg. */
export const nameOf = (type: string): string => NAMES[type] ?? type.split('/').pop()!.replace(/^(x-|vnd\.)+|\+.*$/g, '').toUpperCase();
const fits = (pattern: string, type: string) => pattern === type || pattern.endsWith('/*') && type.startsWith(pattern.slice(0, -1));
/** "an EPUB", "an HTML", "a PDF": some are read as letters, some as a word. */
const one = (name: string) => `${/^([AEIO]|[FHLMNRSX](?=[A-Z0-9])(?!OBI|AR$))/.test(name) ? 'an' : 'a'} ${name}`;

/** At most `most` steps, the best first: what the tool of the result cannot do itself, then what takes just this type, then the order of tools.json.
    `was` is the type of the original: nobody wants to go back to it. A tool with no `takes` cannot get the file, so it is no step. Nor is an app at an address of its own: the storage that passes the file (pass.ts) belongs to one address. */
export function steps(tools: Tool[], { type, was, from }: { type: string; was: string; from: string }, most = 3): Step[] {
  const own = tools.find(t => t.id === from)?.gives ?? [], found: (Step & { rank: number })[] = [];
  for (const t of tools) {
    if (t.id === from || t.address.includes('://') || !t.takes?.some(p => fits(p, type))) continue;
    let words = t.next ?? `Open it in ${t.name}`, known = false;
    if (t.part === 'converter') {
      const goals = (t.gives ?? []).filter(g => g !== type && g !== was).sort((a, b) => +own.includes(a) - +own.includes(b));
      if (!goals.length) continue;
      known = own.includes(goals[0]!);
      // the person picks among several in the tool itself, so the words promise no single one
      const [first, second] = goals.map(nameOf) as [string, string?];
      words = t.next ?? `Turn it into ${!second ? one(first) : goals.length > 2 ? `${first}, ${second} or another` : `${first} or ${second}`}`;
    }
    found.push({ words, name: t.name, address: t.address, rank: (known ? 2 : 0) + (t.takes.includes(type) ? 0 : 1) });
  }
  const sorted = found.sort((a, b) => a.rank - b.rank);
  return sorted.filter((s, i) => sorted.findIndex(o => o.words === s.words) === i).slice(0, most).map(({ words, name, address }) => ({ words, name, address }));
}
