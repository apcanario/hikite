// The types of what hikite uses of pdf-lib 1.17.1; the engine itself is not changed.
export class PDFObject { toString(): string }
export class PDFName extends PDFObject { static of(name: string): PDFName; decodeText(): string }
export class PDFRef extends PDFObject { static of(number: number, generation?: number): PDFRef; readonly objectNumber: number }
export class PDFNumber extends PDFObject { static of(n: number): PDFNumber; asNumber(): number }
export class PDFHexString extends PDFObject { static fromText(text: string): PDFHexString; decodeText(): string }
export class PDFString extends PDFObject { static of(text: string): PDFString; decodeText(): string }
export class PDFArray extends PDFObject { size(): number; get(at: number): PDFObject; lookup(at: number): PDFObject | undefined; push(one: PDFObject): void; asArray(): PDFObject[] }
export class PDFStream extends PDFObject { readonly dict: PDFDict }
export class PDFDict extends PDFObject {
  get(key: PDFName): PDFObject | undefined; set(key: PDFName, value: PDFObject): void; has(key: PDFName): boolean; delete(key: PDFName): boolean;
  keys(): PDFName[]; lookup(key: PDFName): PDFObject | undefined;
}
export type Literal = string | number | boolean | null | undefined | PDFObject | Literal[] | { [key: string]: Literal };
export class PDFContext {
  /** A string becomes a name. */
  obj(value: Literal[]): PDFArray; obj(value: { [key: string]: Literal }): PDFDict; obj(value: number): PDFNumber;
  register(one: PDFObject): PDFRef; lookup(ref: PDFObject | undefined): PDFObject | undefined;
  flateStream(content: string | Uint8Array, dict?: { [key: string]: Literal }): PDFStream;
  enumerateIndirectObjects(): [PDFRef, PDFObject][];
}
export class PDFPageLeaf extends PDFDict { addContentStream(ref: PDFRef): void; setFontDictionary(name: PDFName, ref: PDFRef): void; setXObject(name: PDFName, ref: PDFRef): void; normalizedEntries(): unknown }
export class PDFPage { readonly node: PDFPageLeaf; readonly ref: PDFRef }
export class PDFDocument {
  static load(bytes: Uint8Array | ArrayBuffer, options?: { ignoreEncryption?: boolean; updateMetadata?: boolean; parseSpeed?: number }): Promise<PDFDocument>;
  static create(options?: { updateMetadata?: boolean }): Promise<PDFDocument>;
  readonly context: PDFContext; readonly catalog: PDFDict; readonly isEncrypted: boolean;
  /** Its bytes go into the file with save(). */
  embedPng(bytes: Uint8Array): Promise<{ readonly ref: PDFRef }>;
  getPages(): PDFPage[]; getPageCount(): number;
  save(options?: { useObjectStreams?: boolean; addDefaultPage?: boolean; updateFieldAppearances?: boolean; objectsPerTick?: number }): Promise<Uint8Array>;
}
