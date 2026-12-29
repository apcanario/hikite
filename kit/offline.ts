// The page opens with no network once it was open, and an engine from its first use on. The rest is in the shell that the build makes: tools/sw.js.

/** Each page calls it one time, when its first screen is drawn. */
export function offline(): void {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
/** The engine `name`, one of `load` in tool.json, was used just now: it is kept for the next time. On a first visit the shell can be later than the first use, so it waits for it. */
export function keep(name: string): void {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.ready.then(shell => shell.active?.postMessage({ keep: name }));
}
