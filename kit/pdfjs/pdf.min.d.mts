// The types of what hikite uses of pdf.js 6.5.438; the engine itself is not changed.
export const GlobalWorkerOptions: { workerPort: Worker | null; workerSrc: string };
export const AnnotationMode: { DISABLE: 0; ENABLE: 1; ENABLE_FORMS: 2; ENABLE_STORAGE: 3 };
export const VerbosityLevel: { ERRORS: 0; WARNINGS: 1; INFOS: 5 };
export class PDFWorker { constructor(options: { port: Worker; verbosity?: number }); destroy(): void }
export interface Viewport { width: number; height: number; scale: number; rotation: number; transform: number[]; }
/** One place of a form, or another note on a page. What each kind has: the source of pdf.js, core/annotation.js. */
export interface Annotation {
  id: string; subtype: string; dest?: unknown; action?: string; inReplyTo?: string; rect: number[]; rotation?: number; hidden?: boolean; fieldFlags?: number; readOnly?: boolean; required?: boolean; password?: boolean;
  fieldType?: 'Tx' | 'Btn' | 'Ch' | 'Sig' | null; fieldName?: string; fieldValue?: unknown; alternativeText?: string;
  multiLine?: boolean; comb?: boolean; maxLen?: number; textAlignment?: number | null; defaultAppearanceData?: { fontSize: number; fontName: string; fontColor: Uint8ClampedArray | null };
  checkBox?: boolean; radioButton?: boolean; pushButton?: boolean; exportValue?: string; buttonValue?: string; combo?: boolean; multiSelect?: boolean; options?: { exportValue: string; displayValue: string }[];
}
export interface RenderTask { promise: Promise<void>; cancel(): void }
export interface PDFPage {
  view: number[]; rotate: number;
  /** What the drawing used, by its name. A picture that did not open is null. */
  objs: Iterable<[string, unknown]>; commonObjs: Iterable<[string, unknown]>;
  getViewport(options: { scale: number; rotation?: number; offsetX?: number; offsetY?: number }): Viewport; getAnnotations(options?: { intent?: string }): Promise<Annotation[]>;
  getTextContent(): Promise<{ items: ({ str: string; transform: number[] } | { type: string })[] }>; getOperatorList(): Promise<{ fnArray: number[]; argsArray: unknown[][] }>;
  render(options: { canvas: HTMLCanvasElement; viewport: Viewport; annotationMode?: number; background?: string }): RenderTask; cleanup(): boolean;
}
export interface PDFDocumentProxy { numPages: number; annotationStorage: { setValue(id: string, value: { value: string | boolean }): void }; getPage(at: number): Promise<PDFPage>; getMetadata(): Promise<{ info: Record<string, unknown> }>; hasJSActions(): Promise<boolean>; cleanup(): Promise<void>; getOutline(): Promise<unknown[] | null>; getAttachments(): Promise<unknown>; getMarkInfo(): Promise<{ Marked?: boolean } | null> }
export interface LoadingTask { promise: Promise<PDFDocumentProxy>; destroy(): Promise<void>; onPassword: ((again: unknown, why: number) => void) | null }
export function getDocument(options: { data: Uint8Array | ArrayBuffer; worker?: PDFWorker; BinaryDataFactory?: unknown; useWorkerFetch?: boolean; useSystemFonts?: boolean; isEvalSupported?: boolean; cMapPacked?: boolean; enableXfa?: boolean; verbosity?: number; maxImageSize?: number; standardFontDataUrl?: string; wasmUrl?: string; stopAtErrors?: boolean }): LoadingTask;
