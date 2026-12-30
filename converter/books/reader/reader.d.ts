// What hikite uses of reader.js (build.mjs).
import type { HtmlParser } from '../../../kit/html-read.ts';

export declare const parse: HtmlParser['parse'];
export declare const defaultTreeAdapter: HtmlParser['defaultTreeAdapter'];
/** A MOBI or AZW3 book as the files of an EPUB. Rejects with an error that has `reason`: drm, not-mobi, corrupt, unsupported-compression, large. */
export declare function openMobi(source: Blob, options?: { htmlToXhtml?: (html: string, path: string) => string }): Promise<{ entries(): AsyncIterable<{ path: string; data: Uint8Array<ArrayBuffer> }> }>;
