// A picture of a slide, cut as the slide shows it: what a person cut away must not come out in the new file. The rest is as for a DOCX. For a worker.
import { lookAt as open } from '../../kit/doc-picture.ts';
import type { LookAt } from './read.ts';

export const lookAt: LookAt = async (data, crop) => {
  const picture = await open(data);
  if (!crop || 'not' in picture) return picture;
  const map = await createImageBitmap(picture.data).catch(() => null);
  if (!map) return { not: 'broken' };
  try {
    const x = Math.round(map.width * crop.left), y = Math.round(map.height * crop.top);
    const width = Math.max(1, Math.round(map.width * (1 - crop.left - crop.right))), height = Math.max(1, Math.round(map.height * (1 - crop.top - crop.bottom)));
    const canvas = new OffscreenCanvas(width, height);
    canvas.getContext('2d')!.drawImage(map, x, y, width, height, 0, 0, width, height);
    return { data: await canvas.convertToBlob({ type: picture.type, quality: .92 }), type: picture.type, width, height };
  } finally { map.close(); }
};
