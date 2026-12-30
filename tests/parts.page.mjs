// The gate runs the parts `page-*` of package.json in the place of `page`, each with a time limit of its own. A test in no part would go out of the gate with no sign,
// so the lists of the parts together are the list of `page`, each test one time. That the gate runs each part: tests/parts.test.mjs.
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';

const run = promisify(execFile), { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));

// The words of a script that start Playwright, just as they stand there, asked for their list and for nothing else.
async function listed(name) {
  const calls = scripts[name].split('&&').map(c => c.trim()).filter(c => c.startsWith('playwright test'));
  const lists = await Promise.all(calls.map(async call => {
    const { stdout } = await run('sh', ['-c', `${call} --list --reporter=json`], { env: { ...process.env, PATH: `node_modules/.bin:${process.env.PATH}` }, maxBuffer: 1e8 });
    const walk = (s, over) => [...(s.specs ?? []).map(t => [t.id, [...over, t.title].join(' › ')]), ...(s.suites ?? []).flatMap(c => walk(c, [...over, c.title]))];
    return JSON.parse(stdout).suites.flatMap(s => walk(s, []));
  }));
  return lists.flat();
}

export default ({ test, expect }) => {
  // It starts Playwright nine times, for its lists only: alone, so that it takes no time from a test that measures.
  test('the parts of page are the list of page, each test one time', { tag: '@alone' }, async () => {
    test.setTimeout(90_000); // nine starts on two processors, and the lists grow with each tool
    const names = Object.keys(scripts).filter(n => n.startsWith('page-'));
    const [page, ...parts] = await Promise.all(['page', ...names].map(listed));
    expect(page.length, 'page has tests').toBeGreaterThan(0);
    for (const [i, part] of parts.entries()) expect(part.length, `${names[i]} has tests`).toBeGreaterThan(0);
    const times = new Map();
    for (const [id] of parts.flat()) times.set(id, (times.get(id) ?? 0) + 1);
    expect(page.filter(([id]) => !times.has(id)).map(([, t]) => t), 'in no part').toEqual([]);
    expect(page.filter(([id]) => times.get(id) > 1).map(([, t]) => t), 'in more than one part').toEqual([]);
    expect(parts.flat().length, 'no part has a test that page has not').toBe(page.length);
  });
};
