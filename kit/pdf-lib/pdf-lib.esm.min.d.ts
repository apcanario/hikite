// The types of what hikite uses of pdf-lib 1.17.1; the engine itself is not changed.
export class PDFObject { toString(): string }
export class PDFName extends PDFObject { static of(name: string): PDFName; asString(): string; decodeText(): string }
export class PDFRef extends PDFObject { static of(number: number, generation?: number): PDFRef; readonly objectNumber: number }
export class PDFNumber extends PDFObject { static of(n: number): PDFNumber; asNumber(): number }
export class PDFHexString extends PDFObject { static fromText(text: string): PDFHexString; decodeText(): string }
export class PDFString extends PDFObject { static of(text: string): PDFString; decodeText(): string }
export class PDFArray extends PDFObject { size(): number; get(at: number): PDFObject; lookup(at: number): PDFObject | undefined; push(one: PDFObject): void; asArray(): PDFObject[] }
export class PDFStream extends PDFObject { readonly dict: PDFDict }
export class PDFRawStream extends PDFStream { readonly contents: Uint8Array }
export function decodePDFRawStream(stream: PDFRawStream): { decode(): Uint8Array };
export class PDFDict extends PDFObject {
  get(key: PDFName): PDFObject | undefined; set(key: PDFName, value: PDFObject): void; has(key: PDFName): boolean; delete(key: PDFName): boolean;
  keys(): PDFName[]; entries(): [PDFName, PDFObject][]; clone(context?: PDFContext): PDFDict; lookup(key: PDFName): PDFObject | undefined;
}
export type Literal = string | number | boolean | null | undefined | PDFObject | Literal[] | { [key: string]: Literal };
export class PDFContext {
  /** A string becomes a name. */
  obj(value: Literal[]): PDFArray; obj(value: { [key: string]: Literal }): PDFDict; obj(value: number): PDFNumber;
  register(one: PDFObject): PDFRef; lookup(ref: PDFObject | undefined): PDFObject | undefined;
  stream(content: string | Uint8Array, dict?: { [key: string]: Literal }): PDFRawStream;
  flateStream(content: string | Uint8Array, dict?: { [key: string]: Literal }): PDFStream;
  enumerateIndirectObjects(): [PDFRef, PDFObject][];
}
export class PDFObjectCopier { static for(from: PDFContext, to: PDFContext): PDFObjectCopier; copy<T extends PDFObject>(one: T): T }
export class PDFPageLeaf extends PDFDict { getInheritableAttribute(key: PDFName): PDFObject | undefined; addContentStream(ref: PDFRef): void; setFontDictionary(name: PDFName, ref: PDFRef): void; setXObject(name: PDFName, ref: PDFRef): void; normalizedEntries(): unknown }
export class PDFPage { static of(leaf: PDFPageLeaf, ref: PDFRef, doc: PDFDocument): PDFPage; getRotation(): { angle: number }; readonly node: PDFPageLeaf; readonly ref: PDFRef }
export interface PDFFont { name: string }
/** One field. Which of the ways to its value it has: that depends on its kind. */
export interface PDFField { getText?(): string | undefined; getSelected?(): string[] | string | undefined; isPassword?(): boolean; needsAppearancesUpdate(): boolean; defaultUpdateAppearances(font: PDFFont): void; acroField: { dict: PDFDict; getWidgets(): { dict: PDFDict }[] } }
export interface PDFForm { getFields(): PDFField[]; getDefaultFont(): PDFFont }
export class PDFDocument {
  static load(bytes: Uint8Array | ArrayBuffer, options?: { ignoreEncryption?: boolean; updateMetadata?: boolean; parseSpeed?: number }): Promise<PDFDocument>;
  static create(options?: { updateMetadata?: boolean }): Promise<PDFDocument>;
  readonly context: PDFContext; readonly catalog: PDFDict; readonly isEncrypted: boolean;
  /** Its bytes go into the file with save(). */
  embedPng(bytes: Uint8Array): Promise<{ readonly ref: PDFRef }>;
  getPages(): PDFPage[]; getPageCount(): number; getForm(): PDFForm; flush(): Promise<void>; addPage(page?: PDFPage | [number, number]): PDFPage;
  save(options?: { useObjectStreams?: boolean; addDefaultPage?: boolean; updateFieldAppearances?: boolean; objectsPerTick?: number }): Promise<Uint8Array>;
}
