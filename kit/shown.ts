// What each home shows, from the tools that are there and the list of what is planned. No page in here, so a unit test can run it. It knows no tool by name.
import { DOORS, FORMATS, LINES, PARTS, type Line } from './planned.ts';

/** One line of tools.json: kit/README.md. */
export interface Tool { part: string; id: string; name: string; does: string; words: string[]; address: string; takes?: string[]; gives?: string[]; lines?: string[]; packs?: string[]; next?: string }
/** One thing that a home shows. With no address it is off. */
export interface Shown { id: string; name: string; does: string; icon?: string; door?: string; address?: string }
/** One format that goes in: what it becomes now, what it becomes later, and the tool that does it. With no tool it is off. `any`: a file of any type, for a tool that packs. */
export interface Way { name: string; door: string; now: string[]; later: string[]; tool?: Tool; any?: boolean }
export interface Found { name: string; does?: string; address?: string }

const fits = (pattern: string, type: string) => pattern === type || pattern.endsWith('/*') && type.startsWith(pattern.slice(0, -1));
const typesOf = (name: string) => FORMATS[name] ? [FORMATS[name].type, ...FORMATS[name].also ?? []] : [];
const has = (list: string[] | undefined, name: string) => !!list?.some(p => typesOf(name).some(t => fits(p, t)));
/** The formats of a list of types. A type that no line knows gets its name from itself. */
const namesOf = (types: string[] = []) => [...new Set(types.flatMap(p => {
  const known = Object.keys(FORMATS).filter(name => typesOf(name).some(t => fits(p, t)));
  return known.length ? known : p.endsWith('/*') ? [] : [p.split('/')[1].replace(/^(x-|vnd\.)+|\+.*$/g, '').toUpperCase()];
}))];
const does = (tool: Tool, from: string, to: string) => namesOf(tool.takes).includes(from) && namesOf(tool.gives).includes(to);

/** A pair of formats that a tool of the converter does, and the address of its page (item 21). */
export interface Pair { from: string; to: string; path: string; tool: Tool }
/** "JPG" in a title and an address: what people type. */
export const short = (name: string) => name === 'JPEG' ? 'JPG' : name;
/** Each pair of formats one time, made from the `tool.json` of the tools. A pair that two tools do belongs to the one that is made for fewer pairs. */
export function pairs(tools: Tool[]): Pair[] {
  const all = tools.filter(t => t.part === 'converter').map(tool => ({ tool, own: namesOf(tool.takes).flatMap(from => namesOf(tool.gives).filter(to => to !== from).map(to => ({ from, to }))) }));
  const made = new Map<string, Pair>();
  for (const { tool, own } of all.sort((a, b) => a.own.length - b.own.length || (a.tool.id < b.tool.id ? -1 : 1))) {
    for (const { from, to } of own) if (!made.has(`${from} ${to}`)) made.set(`${from} ${to}`, { from, to, tool, path: `${tool.address}${short(from)}-to-${short(to)}/`.toLowerCase() });
  }
  return [...made.values()];
}
const pairOf = (all: Pair[], from: string, to: string) => all.find(p => p.from === from && p.to === to);

/** The door of a tool of the editor: that of its planned line, else that of the first file it takes. */
function doorOf(tool: Tool): string {
  const planned = LINES.editor.find(l => l.id === tool.id)?.door, first = namesOf(tool.takes)[0];
  return planned ?? ({ PDF: 'pdf', XLSX: 'sheets', CSV: 'sheets', PPTX: 'slides' } as Record<string, string>)[first] ?? 'text';
}

/** The lines of one part in the planned order. A line goes on by the tool with its id, wherever that one stands: joining a PDF is a converter, and one looks for it in the editor too; or by the tool that names it in its `lines`, which keeps its own line as well. A tool that has no line stands before the first one that is off. */
export function shown(part: string, tools: Tool[]): Shown[] {
  const own = tools.filter(t => t.part === part), used = new Set<Tool>(), made = pairs(tools);
  const lines = LINES[part].map((line: Line): Shown => {
    const same = own.find(t => t.id === line.id) ?? tools.find(t => t.id === line.id), tool = same ?? tools.find(t => t.lines?.includes(line.id)) ?? (line.from && line.to ? own.find(t => line.to!.some(to => does(t, line.from!, to))) : undefined);
    if (same) used.add(same);
    // a line of one pair goes to the page of that pair
    const pair = !same && tool && line.to?.length === 1 ? pairOf(made, line.from!, line.to[0]) : undefined;
    return { id: line.id, name: same?.name ?? line.name, does: line.does ?? tool?.does ?? '', icon: line.icon, door: line.door, address: pair?.path ?? tool?.address };
  });
  const more = own.filter(t => !used.has(t)).map((t): Shown => ({ id: t.id, name: t.name, does: t.does, door: part === 'editor' ? doorOf(t) : undefined, address: t.address }));
  const off = lines.findIndex(l => !l.address);
  lines.splice(off < 0 ? lines.length : off, 0, ...more);
  return lines;
}

/** What stands in one door of hikiteOS. The converter: the lines of its list in planned.ts that have a finished tool, and no other tool. Create: all that is on, and what is off as long as there is room for it. */
export function front(part: string, tools: Tool[], room = 6): Shown[] {
  const all = shown(part, tools);
  if (part === 'converter') return all.filter(l => l.address && LINES.converter.some(p => p.id === l.id));
  if (part === 'editor') return DOORS.editor.map(d => ({ ...d, name: d.front ?? d.name, address: all.some(l => l.door === d.id && l.address) ? `editor.html#${d.id}` : undefined })).filter(d => d.front || d.address);
  let free = room - all.filter(l => l.address).length;
  return all.filter(l => l.address || free-- > 0);
}

/** The door of the converter for a format; for one that no list knows, by its type. */
const place = (name = '', type = '') => FORMATS[name]?.door || (type.startsWith('image/') ? 'pictures' : 'documents');

/** The tools of the converter that no format there opens: another one takes the file first, or the format stays the same. Each has a line of its own, in the door of the first format that it takes. */
export function others(tools: Tool[]): Shown[] {
  const first = new Set(ways(tools).map(w => w.tool));
  return tools.filter(t => t.part === 'converter' && !first.has(t)).map(t => ({ id: t.id, name: t.name, does: t.does, door: place(namesOf(t.takes)[0], t.takes?.[0]), address: t.address }));
}

/** The tool that packs a file of any type, and what into: `packs` of its tool.json. */
export function packer(tools: Tool[]): { tool: Tool; into: string[] } | undefined {
  const tool = tools.find(t => t.part === 'converter' && t.packs?.length);
  return tool && { tool, into: namesOf(tool.packs) };
}

/** Every format that goes in, by door; first any file, when a tool packs it. */
export function ways(tools: Tool[]): Way[] {
  const any = packer(tools), pack: Way[] = any ? [{ name: 'Any file', door: place(any.into[0]), now: any.into, later: [], tool: any.tool, any: true }] : [];
  const own = tools.filter(t => t.part === 'converter'), names = new Set([...Object.keys(FORMATS), ...own.flatMap(t => namesOf(t.takes))]);
  return pack.concat([...names].flatMap(name => {
    const takers = own.filter(t => namesOf(t.takes).includes(name) && namesOf(t.gives).some(to => to !== name)), planned = FORMATS[name]?.to ?? [];
    const can = new Set(takers.flatMap(t => namesOf(t.gives)).filter(to => to !== name));
    if (!can.size && !planned.length) return [];
    const type = takers[0]?.takes?.find(p => namesOf([p]).includes(name)) ?? '';
    return [{ name, door: place(name, type), now: [...planned.filter(to => can.has(to)), ...[...can].filter(to => !planned.includes(to))], later: planned.filter(to => !can.has(to)), tool: takers[0] }];
  }));
}

/** What the window for files lets a person choose: types, and ends of names for what a device has no type for. */
export function accept(tools: Tool[], only?: string): string {
  const types = only && FORMATS[only] ? typesOf(only) : tools.flatMap(t => t.takes ?? []), names = only ? [only] : namesOf(types);
  return [...new Set([...types, ...names.flatMap(n => (FORMATS[n]?.ends ?? []).map(e => `.${e}`))])].join(',');
}
/** The type that the end of a name asks for, for a device that says none. */
export const typeByEnd = (name: string) => Object.values(FORMATS).find(f => f.ends.includes(name.split('.').pop()!.toLowerCase()))?.type ?? '';
/** Each tool that takes this file, in the order of the list. Its type first; a file with none is known by the end of its name. A converter that keeps the format counts too: join-pdf takes a PDF. With `only`, only the tools that take that format. */
export function toolsFor(file: { name: string; type: string }, tools: Tool[], only?: string): Tool[] {
  const end = file.name.split('.').pop()!.toLowerCase(), byEnd = Object.keys(FORMATS).find(n => FORMATS[n].ends.includes(end));
  const byType = tools.filter(t => t.takes?.some(p => fits(p, file.type)));
  const found = byType.length ? byType : byEnd ? tools.filter(t => has(t.takes, byEnd)) : [];
  return only ? found.filter(t => has(t.takes, only)) : found;
}
/** The tool that takes this file. Its type first; a file with none is known by the end of its name. A converter counts when it makes another format of it. */
export function toolFor(file: { name: string; type: string }, tools: Tool[]): Tool | undefined {
  const byType = file.type ? namesOf([file.type])[0] : undefined, byEnd = Object.keys(FORMATS).find(n => FORMATS[n].ends.includes(file.name.split('.').pop()!.toLowerCase()));
  const makes = (t: Tool, name?: string) => t.part !== 'converter' || namesOf(t.gives).some(to => to !== name);
  return toolsFor(file, tools).find(t => makes(t, byType ?? byEnd));
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const holds = (text: string, asked: string) => asked.split(/\s+/).filter(Boolean).every(w => plain(text).includes(w));

/** What the search finds: the tools, what is planned, and each pair of formats. "X to Y" finds that way round first; then what is on, then what is off. */
export function search(tools: Tool[], question: string, most = 8): Found[] {
  const asked = plain(question), way = /^(.+?)\s+to\s+(.+)$/.exec(asked.trim());
  const all: (Found & { words: string; first?: boolean })[] = tools.map(t => ({ name: t.name, does: t.does, address: t.address, words: t.words.join(' ') }));
  for (const { id } of PARTS) if (id !== 'converter') for (const l of shown(id, tools).filter(l => !tools.some(t => t.id === l.id))) {
    const words = `${l.does} ${l.door ?? ''} ${id}`;
    // a line that a tool of another id does stands beside that tool, and first only when its name begins with the question
    if (l.address) all.splice(all.findIndex(f => f.address === l.address), 0, { name: l.name, does: l.does, address: l.address, words, first: !!asked.trim() && plain(l.name).startsWith(asked.trim()) });
    else all.push({ name: l.does && l.name === 'New, empty' ? l.does : l.name, words });
  }
  const wordsOf = (name: string) => `${name} ${FORMATS[name]?.words ?? ''} ${FORMATS[name]?.door ?? ''}`;
  const made = pairs(tools), any = packer(tools);
  // a RAR to a ZIP is another thing than a RAR in a ZIP
  const archive = !!way && Object.keys(FORMATS).some(n => FORMATS[n].door === 'archives' && holds(wordsOf(n), way[1]));
  for (const to of any?.into ?? []) all.push({ name: `Any file to ${to}`, address: `${any!.tool.address}#to=${to.toLowerCase()}`, words: `${wordsOf(to)} files folder pack compress`, first: !!way && !archive && holds(wordsOf(to), way[2]) });
  for (const w of ways(tools).filter(w => !w.any)) for (const to of [...w.now, ...w.later]) {
    all.push({ name: `${w.name} to ${to}`, address: w.now.includes(to) ? pairOf(made, w.name, to)?.path : undefined, words: `${wordsOf(w.name)} ${w.door} ${wordsOf(to)} convert`, first: !!way && holds(wordsOf(w.name), way[1]) && holds(wordsOf(to), way[2]) });
  }
  const rank = (f: { first?: boolean; address?: string }) => (f.first ? 0 : 2) + (f.address ? 0 : 1);
  return all.filter(f => f.first || holds(`${f.name} ${f.does ?? ''} ${f.words}`, asked)).sort((a, b) => rank(a) - rank(b)).slice(0, most).map(({ name, does, address }) => ({ name, does, address }));
}
