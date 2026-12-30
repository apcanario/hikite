// Which part of the page of rdr is which place of the frame (kit/app/frame.css). rdr has no door with an end and no ground beside its door. All that a group holds stands in the tiles, on a desktop too.
const none = '.none';
export default {
  app: '.places', bar: '[data-slot="bar"]', title: '[data-slot="bar"] > h1', work: '[data-slot="work"]', own: '[data-slot="own"]', line: '[data-slot="line"]', tiles: '[data-slot="tiles"]', groups: '[data-slot="groups"]', all: '[data-slot="tiles"]', foot: '[data-slot="foot"]', main: '[data-slot="main"]', second: '.places [data-slot="second"]', finish: none,
  item: '.names > button', choice: none, rule: '.sl', cap: none, scrim: none,
  door: '[data-slot="door"]', 'door-head': '.facts', 'door-title': '.facts > h2', 'door-row': none, done: '[data-key="done"]',
};
