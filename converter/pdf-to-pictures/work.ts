// libwebp, for a browser that cannot write WebP: kit/libwebp/README.md.
import engineAt from '../../kit/libwebp/webp_enc.js?url&no-inline';
import wasmAt from '../../kit/libwebp/webp_enc.wasm?url&no-inline';

onmessage = async ({ data: { data, width, height, quality } }: MessageEvent<{ data: Uint8ClampedArray; width: number; height: number; quality: number }>) => {
  const there = (at: string) => new URL(at, self.location.href).href;
  try {
    const { default: make } = await import(/* @vite-ignore */ there(engineAt)) as typeof import('../../kit/libwebp/webp_enc.js');
    const engine = await make({ noInitialRun: true, locateFile: () => there(wasmAt) });
    const bytes = engine.encode(data, width, height, { quality, target_size: 0, target_PSNR: 0, method: 4, sns_strength: 50, filter_strength: 60, filter_sharpness: 0, filter_type: 1, partitions: 0, segments: 4, pass: 1, show_compressed: 0, preprocessing: 0, autofilter: 0, partition_limit: 0, alpha_compression: 1, alpha_filtering: 1, alpha_quality: 100, lossless: 0, exact: 0, image_hint: 0, emulate_jpeg_size: 0, thread_level: 0, low_memory: 0, near_lossless: 100, use_delta_palette: 0, use_sharp_yuv: 0 });
    postMessage(bytes ? new Blob([bytes.slice()], { type: 'image/webp' }) : null);
  } catch { postMessage(null); }
};
