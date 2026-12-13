// Export worker: draws the collage on an OffscreenCanvas and encodes it (keeps the UI responsive)
import { drawCollage } from './render.js';

self.onmessage = async (e) => {
  const { id, width, height, spec, bitmaps, type, quality, colorSpace } = e.data;
  try {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d', colorSpace ? { colorSpace } : undefined);
    if (!ctx) throw new Error('2D canvas is not available in the worker');
    drawCollage(ctx, width, height, { ...spec, items: spec.items.map((it, i) => ({ ...it, src: bitmaps[i] })) });
    for (const b of bitmaps) b.close();
    const blob = await canvas.convertToBlob({ type, quality });
    self.postMessage({ id, blob });
  } catch (err) {
    for (const b of bitmaps || []) { try { b.close(); } catch {} }
    self.postMessage({ id, error: String((err && err.message) || err), name: err && err.name });
  }
};
