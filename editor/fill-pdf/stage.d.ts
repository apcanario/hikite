// lib/stage.js has show(), but the types that come with it do not name it (backlog/275). Delete this file when they do.
export {};
declare module '../../lib/stage.js' {
  export const show: (el: Element, one: Element) => void;
}
