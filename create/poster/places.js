// Which part of the page of rstr is which place of the frame (kit/app/frame.css).
export default {
  app: '.app', bar: 'header', title: '.wm', work: '.stage', own: '.locks', line: '.line', tiles: '.head', groups: '.lane:has(> .run > .tabs)', all: '.panel', foot: '.actions', main: '.shuffle', second: '[data-testid="export"]', finish: '.primary',
  item: ':is(.tabs, .seg, .slots, .tiles, .offers) > button', choice: '.seg', rule: '.ranged', cap: '.cap', scrim: '.scrim',
  door: '.sheet', 'door-head': '.sheethead', 'door-title': '.sheethead > .title', 'door-row': '.sheet > .captioned', done: '.sheet [data-testid="close"]',
};
