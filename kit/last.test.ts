import { beforeEach, expect, test, vi } from 'vitest';
import { forget, last, remember } from './last.ts';

const kept = new Map<string, string>();
beforeEach(() => { kept.clear(); vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) }); });

test('empty until a tool writes to it; then the newest first, and the same name of a tool once', () => {
  expect(last()).toEqual([]);
  vi.useFakeTimers({ now: 1 }); remember('one', 'a');
  vi.setSystemTime(2); remember('two', 'a');
  vi.setSystemTime(3); remember('one', 'a');
  expect(last()).toEqual([{ tool: 'one', name: 'a', at: 3 }, { tool: 'two', name: 'a', at: 2 }]);
  for (let i = 0; i < 20; i++) remember('one', `n${i}`);
  expect(last().length).toBe(12);
  vi.useRealTimers();
});

test('what is taken off the list is gone, that one alone, until it is opened again', () => {
  remember('one', 'a'); remember('two', 'a'); remember('one', 'b');
  forget('one', 'a');
  expect(last().map(l => l.tool + l.name).sort()).toEqual(['oneb', 'twoa']);
  remember('one', 'a');
  expect(last().length).toBe(3);
});

test('what is broken, foreign or cannot be read is no fault of the page', () => {
  for (const text of ['{', '{}', 'null', '[null, 1, {"tool":"x"}, {"tool":"x","name":" ","at":1}]']) { kept.set('hikite.last', text); expect(last(), text).toEqual([]); }
  vi.stubGlobal('localStorage', { getItem() { throw new Error('off'); }, setItem() { throw new Error('off'); } });
  expect(last()).toEqual([]);
  remember('one', 'a');
});
