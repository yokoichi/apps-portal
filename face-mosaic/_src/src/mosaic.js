// モザイク処理（メイン・書き出しワーカー共通）

/** 正規化座標 (0〜1000) の範囲を、各範囲自身の幅・高さに対する割合で上下左右へ広げ、写真内にクランプする */
export function expandRegion(r, marginPct) {
  const mx = (r.w * marginPct) / 100;
  const my = (r.h * marginPct) / 100;
  return {
    x1: Math.max(0, r.x - mx),
    y1: Math.max(0, r.y - my),
    x2: Math.min(1000, r.x + r.w + mx),
    y2: Math.min(1000, r.y + r.h + my),
  };
}

/** 範囲内を block px 四方の平均色で塗りつぶす（ブロックは範囲の左上を起点に並べる） */
export function mosaicRect(ctx, x, y, w, h, block) {
  if (w <= 0 || h <= 0) return;
  const b = Math.max(1, Math.round(block));
  const img = ctx.getImageData(x, y, w, h);
  const d = img.data;
  for (let by = 0; by < h; by += b) {
    const bh = Math.min(b, h - by);
    for (let bx = 0; bx < w; bx += b) {
      const bw = Math.min(b, w - bx);
      let r = 0, g = 0, bl = 0, a = 0;
      for (let yy = by; yy < by + bh; yy++) {
        let i = (yy * w + bx) * 4;
        for (let xx = 0; xx < bw; xx++, i += 4) {
          r += d[i]; g += d[i + 1]; bl += d[i + 2]; a += d[i + 3];
        }
      }
      const n = bw * bh;
      r = Math.round(r / n); g = Math.round(g / n); bl = Math.round(bl / n); a = Math.round(a / n);
      for (let yy = by; yy < by + bh; yy++) {
        let i = (yy * w + bx) * 4;
        for (let xx = 0; xx < bw; xx++, i += 4) {
          d[i] = r; d[i + 1] = g; d[i + 2] = bl; d[i + 3] = a;
        }
      }
    }
  }
  ctx.putImageData(img, x, y);
}

/** 描画済みキャンバス（W×H）の各範囲にモザイクをかける */
export function applyMosaic(ctx, W, H, regions, marginPct, block) {
  for (const r of regions) {
    const e = expandRegion(r, marginPct);
    const x1 = Math.floor((e.x1 / 1000) * W);
    const y1 = Math.floor((e.y1 / 1000) * H);
    const x2 = Math.min(W, Math.ceil((e.x2 / 1000) * W));
    const y2 = Math.min(H, Math.ceil((e.y2 / 1000) * H));
    mosaicRect(ctx, x1, y1, x2 - x1, y2 - y1, block);
  }
}

/** 書き出し寸法: 拡大はしない */
export function exportSize(srcW, srcH, longSide) {
  const scale = Math.min(1, longSide / Math.max(srcW, srcH));
  return { width: Math.max(1, Math.round(srcW * scale)), height: Math.max(1, Math.round(srcH * scale)), scale, upscaleBlocked: scale === 1 && Math.max(srcW, srcH) < longSide };
}

/** 書き出し本体: source（ImageBitmap 等）を out 寸法で描画しモザイクをかける */
export function renderExport(canvas, source, { width, height, regions, marginPct, block, colorSpace }) {
  const opts = { alpha: true };
  if (colorSpace) opts.colorSpace = colorSpace;
  const ctx = canvas.getContext('2d', opts) || canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);
  applyMosaic(ctx, width, height, regions, marginPct, block);
  return ctx;
}
