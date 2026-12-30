// Each page of the site says to search machines: do not list me. The build writes it, so a page that a later tool brings has it too (tests/address.page.mjs).
// Item 26, go public, takes it out with one word: PUBLIC in tools/share.mjs.
import { PUBLIC } from './share.mjs';

export const plugin = { name: 'noindex', transformIndexHtml: () => PUBLIC ? [] : [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex' }, injectTo: 'head' }] };
