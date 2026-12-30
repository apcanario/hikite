// Which part of the page of vdo is which place of the frame (kit/app/frame.css). The pads have the same places as the rest: in style.css the box round them is no box.
export default {
  app: '#app', bar: '[data-slot="bar"]', title: '.sf-name', work: '[data-slot="picture"]', own: '[data-slot="own"]', line: '[data-slot="line"]', tiles: '[data-slot="tiles"]', groups: '[data-slot="groups"]', all: '[data-slot="tiles"]', foot: '[data-slot="foot"]', main: '[data-slot="main"]', second: '[data-slot="second"]',
  finish: '.finish', // none: the main action saves while Export is open
  item: ':is(.names, .chips, .play-banks, .play-colours) > button', choice: '.chips', rule: '.ctl-range', cap: '.l', scrim: '.scrim',
  door: '.sheet', 'door-head': '.sheet > .sf-head', 'door-title': '.sheet > .sf-head > h2', 'door-row': '.sheet .ctl', done: '.sheet > .sf-head > button',
};
