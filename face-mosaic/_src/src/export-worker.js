// 書き出しワーカー: OffscreenCanvas で縮小・モザイク・エンコードを行う（UI を固めない）
import { renderExport } from './mosaic.js';

self.onmessage = async (e) => {
  const { id, bitmap, width, height, regions, marginPct, block, pattern, strength, type, quality, colorSpace } = e.data;
  try {
    const canvas = new OffscreenCanvas(width, height);
    renderExport(canvas, bitmap, { width, height, regions, marginPct, block, pattern, strength, colorSpace });
    bitmap.close();
    const blob = await canvas.convertToBlob({ type, quality });
    self.postMessage({ id, blob });
  } catch (err) {
    try { bitmap.close(); } catch {}
    self.postMessage({ id, error: String(err && err.message || err), name: err && err.name });
  }
};
