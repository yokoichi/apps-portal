// モザイク処理（メイン・書き出しワーカー共通）

// 範囲は円で持つ: { cx, cy, r }
//   cx, cy … 中心（正規化座標 0〜1000。cx は幅、cy は高さに対する千分率）
//   r      … 半径（幅に対する千分率）。画像ピクセル上で正円になるよう、縦方向の半径は r × (幅 / 高さ) で求める

/** 顔検出の矩形を囲む円の直径を、矩形の長辺に対して何倍にするか（長辺 = 顔の縦か横。顎・髪の生え際まで収める） */
export const FACE_CIRCLE_SCALE = 1.2;

/** 正規化座標の矩形 { x, y, w, h } から円 { cx, cy, r } を導く。aspect = 画像の幅 / 高さ
 *  中心は矩形の中心、直径は画像ピクセル上での矩形の長辺 × scale */
export function circleFromRect(rect, aspect, scale = 1) {
  const longSide = Math.max(rect.w, rect.h / aspect); // 幅の千分率に揃えた長辺
  return { cx: rect.x + rect.w / 2, cy: rect.y + rect.h / 2, r: (longSide * scale) / 2 };
}

/** 円の縦方向の半径（高さに対する千分率） */
export const radiusY = (r, aspect) => r * aspect;

/** 円の内側を block px 四方の平均色で塗りつぶす（cx, cy, rad は px）。
 *  ブロックは円の外接正方形の左上（写真内にクランプ）を起点に並べ、各ブロックの平均色を円の内側の画素だけに書き込む */
export function mosaicCircle(ctx, W, H, cx, cy, rad, block) {
  if (!(rad > 0)) return;
  const x0 = Math.max(0, Math.floor(cx - rad));
  const y0 = Math.max(0, Math.floor(cy - rad));
  const x1 = Math.min(W, Math.ceil(cx + rad));
  const y1 = Math.min(H, Math.ceil(cy + rad));
  const w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0) return;
  const b = Math.max(1, Math.round(block));
  const img = ctx.getImageData(x0, y0, w, h);
  const d = img.data;
  const r2 = rad * rad;
  const lcx = cx - x0, lcy = cy - y0; // ローカル座標での中心
  for (let by = 0; by < h; by += b) {
    const bh = Math.min(b, h - by);
    for (let bx = 0; bx < w; bx += b) {
      const bw = Math.min(b, w - bx);
      // ブロックが円とまったく交わらなければ飛ばす
      const nx = Math.min(Math.max(lcx, bx), bx + bw), ny = Math.min(Math.max(lcy, by), by + bh);
      if ((nx - lcx) ** 2 + (ny - lcy) ** 2 > r2) continue;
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
        const dy = yy + 0.5 - lcy;
        let i = (yy * w + bx) * 4;
        for (let xx = bx; xx < bx + bw; xx++, i += 4) {
          const dx = xx + 0.5 - lcx;
          if (dx * dx + dy * dy > r2) continue;
          d[i] = r; d[i + 1] = g; d[i + 2] = bl; d[i + 3] = a;
        }
      }
    }
  }
  ctx.putImageData(img, x0, y0);
}

/** 描画済みキャンバス（W×H）の各円にモザイクをかける。余白は半径に対する割合で足す */
export function applyMosaic(ctx, W, H, regions, marginPct, block) {
  for (const c of regions) {
    const rad = (c.r / 1000) * W * (1 + marginPct / 100);
    mosaicCircle(ctx, W, H, (c.cx / 1000) * W, (c.cy / 1000) * H, rad, block);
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
