// Finds the tools and checks what each one says of itself. The words of tool.json: kit/README.md.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { LINES } from './planned.ts';

export const PARTS = ['converter', 'editor', 'create'];
const TYPE = /^[a-z0-9.+-]+\/[a-z0-9.+*-]+$/;
/** Names that stand beside the tools in the build, or in their storage: hikite.last, hikite.closed, hikite/pass/. */
const TAKEN = ['assets', 'closed', 'last', 'pass'];
const list = v => Array.isArray(v) && v.length > 0;

/** What is wrong with one tool.json, in words. An empty list: nothing. */
export function faults(tool, part, folder) {
  const bad = [], need = (ok, text) => { if (!ok) bad.push(`${part}/${folder}/tool.json: ${text}`); };
  need(/^[a-z][a-z0-9-]*$/.test(tool.id ?? ''), 'id: small letters, digits and hyphens');
  need(tool.id === folder, 'id: the same as the name of the folder');
  need(!TAKEN.includes(tool.id), `id: "${tool.id}" is a name of hikite itself`);
  for (const key of ['name', 'does']) need(typeof tool[key] === 'string' && tool[key].trim(), `${key}: a text`);
  need(list(tool.words), 'words: what people type to find it');
  need(!('next' in tool) || typeof tool.next === 'string' && tool.next.trim(), 'next: what a person reads when this tool is a next step, as "Put it on a poster"');
  need(!('lines' in tool) || list(tool.lines) && tool.lines.every(l => l !== tool.id && Object.values(LINES).flat().some(x => x.id === l)), 'lines: ids of other lines in kit/planned.ts that this tool does too, as "sign-pdf"');
  if (part === 'create' && 'takes' in tool) need(list(tool.takes) && tool.takes.every(t => TYPE.test(t)), 'takes: a list of file types, as image/jpeg');
  if (part === 'create') return need(/^https:\/\/apcanario\.github\.io\/[a-z0-9-]+\/$/.test(tool.address ?? ''), 'address: https://apcanario.github.io/<repo>/'), need(!('open' in tool) || typeof tool.open === 'boolean', 'open: true or false'), bad;
  for (const key of ['address', 'open']) need(!(key in tool), `${key}: only a tool of create/ has one`);
  for (const key of ['takes', 'gives']) need(list(tool[key]) && tool[key].every(t => TYPE.test(t)), `${key}: a list of file types, as image/jpeg`);
  need(!('packs' in tool) || list(tool.packs) && tool.packs.every(t => TYPE.test(t)), 'packs: what this tool packs any file into, a list of file types');
  need(Array.isArray(tool.load), 'load: the engines that come with the first use, each the name of its folder, in the tool or in kit/, or an empty list');
  return bad;
}

/** All tools under `root`, in the order of the parts and then of the ids. Throws one error with every fault. */
export function find(root) {
  const tools = [], bad = [];
  for (const part of PARTS) {
    const dir = join(root, part);
    if (!existsSync(dir)) continue;
    for (const entry of readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).sort((a, b) => a.name < b.name ? -1 : 1)) {
      const file = join(dir, entry.name, 'tool.json');
      if (!existsSync(file)) { bad.push(`${part}/${entry.name}: no tool.json`); continue; }
      let tool;
      try { tool = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { bad.push(`${part}/${entry.name}/tool.json: ${e.message}`); continue; }
      bad.push(...faults(tool, part, entry.name));
      if (part !== 'create' && !existsSync(join(dir, entry.name, 'index.html'))) bad.push(`${part}/${entry.name}: no index.html`);
      if (part !== 'create' && Array.isArray(tool.load)) for (const name of tool.load) if (!/^[\w-]+$/.test(name) || ![join(dir, entry.name), join(root, 'kit')].some(d => existsSync(join(d, name)))) bad.push(`${part}/${entry.name}/tool.json: load: "${name}" is no folder of this tool, nor of kit/`);
      if ('open' in tool && !existsSync(join(dir, entry.name, 'theme.ts'))) bad.push(`${part}/${entry.name}: open, but it has no theme.ts to build`);
      if (tools.some(t => t.id === tool.id)) bad.push(`${part}/${entry.name}: the id "${tool.id}" is taken. The address has no part in it, so an id stands once`);
      tools.push({ part, ...tool, address: tool.address && !tool.open ? tool.address : `${tool.id}/` }); // an app of create/ with a theme stands here once it is open
    }
  }
  if (bad.length) throw new Error(bad.join('\n'));
  return tools;
}
