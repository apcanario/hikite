// The parts of the page tests: the gate runs each one that stands in package.json. That they hold each test one time: tests/parts.page.mjs, which needs the built page.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const read = name => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const { scripts } = JSON.parse(read('package.json')), gate = read('.agent/gate.toml');
const parts = Object.keys(scripts).filter(n => n.startsWith('page-')), steps = name => scripts[name].split('&&').map(c => c.trim());

test('the gate runs each part of page, and page itself no more', () => {
  const smoke = gate.split(/^\[/m).find(t => t.startsWith('smoke]')), line = /^parts = (\[.*\])$/m.exec(smoke);
  expect(line, 'parts of [smoke] stand on one line').not.toBeNull();
  expect(JSON.parse(line[1]).sort()).toEqual([...parts, 'release'].sort());
  expect(gate.match(/"page[\w-]*"/g), 'a part stands in no other list, as full_only or quarantine: there it is out of the gate').toHaveLength(parts.length);
});

test('what page does beside the choice of tests, its parts do too', () => {
  for (const part of parts) expect(steps(part)[0], `${part} builds the pages that it looks at`).toBe('npm run build');
  const done = parts.flatMap(steps);
  for (const step of steps('page').filter(c => !c.startsWith('playwright test'))) expect(done, step).toContain(step);
  // The test of the lists is one of these itself: without this line they could all go, and it with them.
  expect(done.filter(c => c === 'playwright test --workers=1 --grep @alone'), 'one part has the tests that run alone').toHaveLength(1);
});
