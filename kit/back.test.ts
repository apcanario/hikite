import { expect, test } from 'vitest';
import { homeOf, wayTo } from './back.ts';

test('only a home of hikite is a page that the key goes back to', () => {
  for (const root of ['https://hikite.org/', 'https://apcanario.github.io/hikite/']) {
    for (const [at, home] of [['', ''], ['index.html', ''], ['#create', ''], ['?a=1', ''], ['converter.html', 'converter'], ['editor.html', 'editor'], ['create.html', 'create'], ['create', 'create'], ['create.html#x', 'create']]) expect(homeOf(root + at, root), at).toBe(home);
    for (const at of ['escape/', 'privacy.html', 'info.html', 'create/', 'create.html/x', 'x/create.html', 'constructor', 'toString.html', '__proto__', '/evil.org/', 'index.html.html']) expect(homeOf(root + at, root), at).toBeUndefined();
  }
  for (const at of [undefined, null, '', 'about:blank', 'javascript:alert(1)', 'https://example.org/', 'https://example.org/create.html', 'http://hikite.org/', 'https://hikite.org.example.org/', 'https://hikite.org@example.org/', 'https://hikite.org:444/', 'create.html']) expect(homeOf(at, 'https://hikite.org/'), String(at)).toBeUndefined();
  expect(homeOf('https://apcanario.github.io/create.html', 'https://apcanario.github.io/hikite/'), 'another folder of the same address').toBeUndefined();
});

test('the key says where it leads', () => {
  expect(wayTo('../', '', 'create')).toEqual({ href: '../#create', name: 'hikiteOS' });
  expect(wayTo('./', '')).toEqual({ href: './', name: 'hikiteOS' });
  expect(wayTo('../', 'create', 'create')).toEqual({ href: '../create.html', name: 'create' });
});
