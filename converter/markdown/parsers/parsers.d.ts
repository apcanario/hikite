/** Only what hikite uses. */
export interface Token { type: string; level: number; content: string; meta: { id: number; subId?: number }; children: Token[] | null }
export interface MarkdownIt {
  use(plugin: unknown): MarkdownIt;
  parse(text: string, env: object): Token[];
  renderer: { rules: Record<string, ((tokens: Token[], at: number) => string) | undefined>; render(tokens: Token[], options: object, env: object): string };
  options: object;
}
export function markdownit(preset: 'default', options: { html: boolean }): MarkdownIt;
export const footnote: unknown;
export interface Node { nodeName: string; tagName?: string; value?: string; attrs?: { name: string; value: string }[]; childNodes?: Node[]; content?: Node }
export function parse(html: string, options?: { treeAdapter?: object; scriptingEnabled?: boolean }): Node;
export const defaultTreeAdapter: Record<string, unknown>;
