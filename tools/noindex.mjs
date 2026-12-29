// Each page of the site says to search machines: do not list me. The build writes it, so a page that a later tool brings has it too (tests/address.page.mjs).
// Item 26, go public, takes it out: this file, and its two uses in vite.config.ts and tools/site.mjs.
export const plugin = { name: 'noindex', transformIndexHtml: () => [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex' }, injectTo: 'head' }] };
