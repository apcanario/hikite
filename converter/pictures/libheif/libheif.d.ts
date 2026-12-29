export interface Picture { get_width(): number; get_height(): number; is_primary(): boolean; is_premultiplied_alpha(): boolean; free(): void; display(to: { data: Uint8ClampedArray }, done: (made: unknown) => void): void }
declare const make: (options?: object) => { HeifDecoder: new () => { decode(file: Uint8Array): Picture[] } };
export default make;
