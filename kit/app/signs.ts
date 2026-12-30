// The signs of the apps of create in the look of hikite, as in the approved drawing (design/tries/apps/kit.js). 24 by 24, one line of 1.5, at most one part filled.
const LINES = {
  back: 'M15 5l-7 7 7 7', bars: 'M3 6h18M3 12h18M3 18h18', undo: 'M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10H9', keep: 'M6 3h12v18l-6-5-6 5z', save: 'M12 3v12M7 10.5l5 5 5-5M4 20h16', go: 'M4 12h15M13 6l6 6-6 6', done: 'M4 12.5l5.5 5.500L20 7',
  shuffle: 'M3 7h4l9 10h5M3 17h4l2.700-3M13.300 10L16 7h5M18 4l3 3-3 3M18 14l3 3-3 3', lock: 'M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3', layout: 'M4 3h16v18H4zM4 9h16M12 9v12', colour: 'M12 3l5.500 8a6.500 6.500 0 1 1-11 0z',
  graphic: 'M3 15a6 6 0 1 0 12 0a6 6 0 1 0-12 0M11 3h10v10h-6.300', type: 'M4 7V4h16v3M12 4v16M8.500 20h7', bin: 'M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13',
  play: 'M7 4v16l13-8z', stop: 'M5 5h14v14H5z', dice: 'M4 4h16v16H4zM7.500 8.500h2M14.500 8.500h2M7.500 15.500h2M14.500 15.500h2M11 12h2', radar: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M7.500 12a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0', pad: 'M3 5h18M3 12h18M3 19h18', bloom: 'M3 12h6c5 0 5-8 12-8M9 12h12M9 12c5 0 5 8 12 8',
} as const;
/** The one filled part. */
const FULL: Partial<Record<Sign, string>> = { layout: 'M4 3h16v6H4z', colour: 'M5 15a7 7 0 0 0 14 0z', graphic: 'M11 3h10v10h-6.300a6 6 0 0 0-3.700-3.900z', lock: 'M5 11h14v9H5z',
  play: 'M7 4v16l13-8z', stop: 'M5 5h14v14H5z', radar: 'M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0', pad: 'M9 9.500h7v5H9z', bloom: 'M6.500 9.500h5v5h-5z' };
export type Sign = keyof typeof LINES;

export const sign = (name: Sign): string => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${LINES[name]}"/>${FULL[name] ? `<path d="${FULL[name]}" fill="currentColor" stroke="none"/>` : ''}</svg>`;
/** What stands at the start of the bar in each app: the way back to create. */
export const BACK = `<a href="../create.html" aria-label="Back to create"><span class="sign">${sign('back')}</span></a>`;
