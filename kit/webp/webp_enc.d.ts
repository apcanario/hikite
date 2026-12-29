declare const make: (options?: object) => Promise<{ encode(data: Uint8ClampedArray, width: number, height: number, options: object): Uint8Array | null }>;
export default make;
