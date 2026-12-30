// Which part of the page of fnt is which place of the frame (kit/app/frame.css). Its places have names of their own: src/ui/rows.ts there.
export default {
  app: '.places', bar: '[data-slot="bar"]', title: '[data-slot="bar"] h1', work: '[data-slot="words"]', own: '[data-slot="own"]', line: '[data-slot="line"]', tiles: '[data-slot="tiles"]', groups: '[data-slot="groups"]', all: '[data-slot="tiles"]', foot: '[data-slot="foot"]', main: '[data-slot="main"]', second: '[data-slot="second"]',
  finish: '.finish', scrim: '.scrim', 'door-head': '.door-head', // none: Save makes its file at once, and the menu is no dialog of the browser
  item: '.names button', choice: '.names', rule: '.s', cap: 'span',
  door: '[data-slot="door"]', 'door-title': '.facts h2', 'door-row': '.facts > *', done: '[data-key="done"]',
};
