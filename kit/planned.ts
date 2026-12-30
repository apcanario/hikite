// What the homes show, in the order of the approved pages (design/tries/os/, design/tries/file-first/formats.js). This list is no tool and says nothing of what works:
// a line is off until a tool.json does it. A tool with the same id takes the place of its line; a line of the converter with `from` and `to` is taken by any tool that does that pair.
// A tool that stands in no line shows as well, before the first line that is off; but not on the door of the converter in hikiteOS. The words of this file: kit/README.md, "How a tool turns on".

export interface Line { id: string; name: string; does?: string; icon?: string; door?: string; from?: string; to?: string[] }
export interface Door { id: string; name: string; does: string; section: string; icon: string; front?: string }
export interface Format { door: string; type: string; also?: string[]; ends: string[]; words?: string; to: string[] }

/** hikiteOS: the three parts, and what leads to the whole of each. */
export const PARTS: (Door & { all: string })[] = [
  { id: 'converter', name: 'converter', does: 'Any file into another one.', section: 'convert', icon: 'converter', all: 'All formats' },
  { id: 'editor', name: 'editor', does: 'Change what is in the file.', section: 'edit', icon: 'editor', all: 'All editors' },
  { id: 'create', name: 'create', does: 'Make something new.', section: 'make', icon: 'create', all: 'All of create' },
];

/** The doors of the two homes. `front`: the name in hikiteOS, which shows it also while it is off. */
export const DOORS: Record<string, Door[]> = {
  converter: ['pictures', 'vectors', 'documents', 'data', 'archives'].map(id => ({ id, name: id, does: 'I have', section: 'convert', icon: id })),
  editor: [
    { id: 'text', name: 'text', does: 'Write, and change a Word file.', section: 'edit', icon: 'text', front: 'Text' },
    { id: 'pdf', name: 'pdf', does: 'Fill in, tick, date, sign.', section: 'edit', icon: 'pdf', front: 'PDF' },
    { id: 'sheets', name: 'sheets', does: 'Rows, columns and sums.', section: 'edit', icon: 'sheets' },
    { id: 'slides', name: 'slides', does: 'One idea on each page.', section: 'edit', icon: 'slides' },
  ],
};

export const LINES: Record<string, Line[]> = {
  // the door of the converter in hikiteOS: the lines of the approved picture, and no other tool. A line shows when its tool is finished; six at the most, for "All formats" is the seventh.
  // The home of the converter does not read this: all tools are there by their formats
  converter: [
    { id: 'heic-to-jpeg', name: 'HEIC to JPEG', from: 'HEIC', to: ['JPEG'] },
    { id: 'docx-to-pdf', name: 'Word to PDF', from: 'DOCX', to: ['PDF'] },
    { id: 'pdf-to-pictures', name: 'PDF to pictures', from: 'PDF', to: ['JPEG', 'PNG', 'WebP'] },
  ],
  editor: [
    { id: 'text', door: 'text', name: 'New, empty', does: 'Write a text' },
    { id: 'sign-pdf', door: 'pdf', name: 'Sign a PDF' },
    { id: 'join-pdf', door: 'pdf', name: 'Join and split', does: 'The pages of a PDF' },
    { id: 'sheets', door: 'sheets', name: 'New, empty', does: 'Make a sheet' },
    { id: 'slides', door: 'slides', name: 'New, empty', does: 'Make slides' },
  ],
  create: [
    { id: 'groove', name: 'groove', does: 'Beats and jams', icon: 'groove' },
    { id: 'chords', name: 'chords', does: 'Music that plays itself', icon: 'chords' },
    { id: 'escape', name: 'escape', does: 'Sound to calm down', icon: 'escape' },
    { id: 'poster', name: 'poster', does: 'Words and photos', icon: 'poster' },
    { id: 'fonts', name: 'fonts', does: 'Your own letters', icon: 'fonts' },
    { id: 'video', name: 'video', does: 'Films that follow a sound', icon: 'video' },
  ],
};

const OFFICE = 'application/vnd.openxmlformats-officedocument.';
/** What goes in and what can come out: docs/idea.md, 4, as the approved start of the converter shows it. */
export const FORMATS: Record<string, Format> = {
  HEIC: { door: 'pictures', type: 'image/heic', also: ['image/heif'], ends: ['heic', 'heif'], words: 'iphone photo', to: ['JPEG', 'PNG', 'WebP', 'TIFF', 'BMP', 'PDF'] },
  JPEG: { door: 'pictures', type: 'image/jpeg', ends: ['jpg', 'jpeg'], words: 'jpg photo', to: ['PNG', 'WebP', 'TIFF', 'BMP', 'PDF'] },
  PNG: { door: 'pictures', type: 'image/png', ends: ['png'], to: ['JPEG', 'WebP', 'TIFF', 'BMP', 'PDF'] },
  WebP: { door: 'pictures', type: 'image/webp', ends: ['webp'], to: ['JPEG', 'PNG', 'TIFF', 'BMP', 'PDF'] },
  TIFF: { door: 'pictures', type: 'image/tiff', ends: ['tif', 'tiff'], words: 'tif', to: ['JPEG', 'PNG', 'WebP', 'BMP', 'PDF'] },
  BMP: { door: 'pictures', type: 'image/bmp', ends: ['bmp'], to: ['JPEG', 'PNG', 'WebP', 'TIFF', 'PDF'] },
  PSD: { door: 'pictures', type: 'image/vnd.adobe.photoshop', ends: ['psd'], words: 'photoshop', to: ['JPEG', 'PNG', 'WebP', 'TIFF', 'BMP', 'PDF'] },
  SVG: { door: 'vectors', type: 'image/svg+xml', ends: ['svg'], to: ['PNG', 'PDF', 'JPEG', 'WebP', 'EPS'] },
  EPS: { door: 'vectors', type: 'application/postscript', ends: ['eps'], to: ['SVG', 'PDF', 'PNG', 'JPEG', 'WebP'] },
  AI: { door: 'vectors', type: 'application/vnd.adobe.illustrator', also: ['application/illustrator'], ends: ['ai'], words: 'illustrator', to: ['SVG', 'PDF', 'PNG', 'JPEG', 'WebP', 'EPS'] },
  PDF: { door: 'documents', type: 'application/pdf', ends: ['pdf'], to: ['JPEG', 'PNG', 'WebP', 'DOCX', 'TXT', 'MD', 'SVG', 'EPS'] },
  DOCX: { door: 'documents', type: `${OFFICE}wordprocessingml.document`, ends: ['docx'], words: 'word', to: ['PDF', 'HTML', 'MD', 'TXT', 'EPUB'] },
  PPTX: { door: 'documents', type: `${OFFICE}presentationml.presentation`, ends: ['pptx'], words: 'powerpoint slides', to: ['PDF', 'HTML', 'MD', 'TXT'] },
  EPUB: { door: 'documents', type: 'application/epub+zip', ends: ['epub'], words: 'book', to: ['PDF', 'HTML', 'MD', 'TXT'] },
  MOBI: { door: 'documents', type: 'application/x-mobipocket-ebook', ends: ['mobi', 'azw3'], words: 'kindle book', to: ['EPUB', 'PDF', 'HTML', 'MD', 'TXT'] },
  HTML: { door: 'documents', type: 'text/html', ends: ['html', 'htm'], words: 'web page', to: ['PDF', 'DOCX', 'MD', 'EPUB', 'TXT'] },
  MD: { door: 'documents', type: 'text/markdown', ends: ['md', 'markdown'], words: 'markdown', to: ['PDF', 'DOCX', 'HTML', 'EPUB', 'TXT'] },
  TXT: { door: '', type: 'text/plain', ends: ['txt'], words: 'text', to: [] }, // comes out; goes in when a tool takes it
  XLSX: { door: 'data', type: `${OFFICE}spreadsheetml.sheet`, ends: ['xlsx'], words: 'excel sheet', to: ['CSV', 'HTML', 'MD'] },
  CSV: { door: 'data', type: 'text/csv', ends: ['csv'], words: 'table', to: ['XLSX', 'HTML', 'MD'] },
  ZIP: { door: 'archives', type: 'application/zip', also: ['application/x-zip-compressed'], ends: ['zip'], to: ['files', '7Z'] },
  // what comes out of an archive: files of any type. No file of its own goes in by this name
  files: { door: '', type: 'application/octet-stream', ends: [], to: [] },
  '7Z': { door: 'archives', type: 'application/x-7z-compressed', ends: ['7z'], to: ['ZIP'] },
  RAR: { door: 'archives', type: 'application/vnd.rar', also: ['application/x-rar-compressed'], ends: ['rar'], to: ['ZIP', '7Z'] },
};
