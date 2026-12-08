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

// ---------- パターン（モザイク以外） ----------
// 粗さスライダー（8〜64）を各パターンの強さとして流用する。
//   モザイク … ブロックの一辺（書き出し画像の px）
//   ぼかし   … ガウシアンの σ = 円の半径 × 粗さ / 160（円の大きさに比例。8→0.05r、24→0.15r、64→0.4r）
//   渦巻き   … 中心での回転角 = 粗さ / 16 × π（8→0.5π、24→1.5π、64→4π）。外周に向かって 0 に減衰
//   黒塗り   … 強さは使わない
// ぼかし・渦巻きは円の半径に比例するので、プレビュー（縮小コピー）と書き出しで見た目が揃う。
export const PATTERNS = ['mosaic', 'blur', 'black', 'swirl'];
export const blurSigma = (rad, strength) => (rad * strength) / 160;
export const swirlAngle = (strength) => (strength / 16) * Math.PI;

/** 円を含む矩形（写真内にクランプ）。pad px だけ外側に広げる。空なら null */
function circleBox(W, H, cx, cy, rad, pad = 0) {
  const x0 = Math.max(0, Math.floor(cx - rad - pad));
  const y0 = Math.max(0, Math.floor(cy - rad - pad));
  const x1 = Math.min(W, Math.ceil(cx + rad + pad));
  const y1 = Math.min(H, Math.ceil(cy + rad + pad));
  if (x1 - x0 <= 0 || y1 - y0 <= 0) return null;
  return { x0, y0, w: x1 - x0, h: y1 - y0 };
}

/** 円の内側（画素中心が円内）を黒で塗る */
export function blackCircle(ctx, W, H, cx, cy, rad) {
  if (!(rad > 0)) return;
  const b = circleBox(W, H, cx, cy, rad);
  if (!b) return;
  const img = ctx.getImageData(b.x0, b.y0, b.w, b.h);
  const d = img.data;
  const r2 = rad * rad, lcx = cx - b.x0, lcy = cy - b.y0;
  for (let y = 0; y < b.h; y++) {
    const dy = y + 0.5 - lcy;
    for (let x = 0, i = y * b.w * 4; x < b.w; x++, i += 4) {
      const dx = x + 0.5 - lcx;
      if (dx * dx + dy * dy > r2) continue;
      d[i] = 0; d[i + 1] = 0; d[i + 2] = 0; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, b.x0, b.y0);
}

// 1 次元の箱型ぼかし（端は端の画素を延長）。RGBA の Float32 配列 src → dst。
// count 本の列を len 画素ずつ処理する。列 k の先頭は k * lineStep、列内の隣の画素は pxStep（いずれも配列の添字単位）
function boxBlur1D(src, dst, len, count, lineStep, pxStep, rBox) {
  const inv = 1 / (2 * rBox + 1), last = len - 1;
  for (let k = 0; k < count; k++) {
    const base = k * lineStep;
    for (let c = 0; c < 4; c++) {
      const o = base + c;
      let sum = src[o] * (rBox + 1);
      for (let j = 1; j <= rBox; j++) sum += src[o + Math.min(j, last) * pxStep];
      for (let j = 0; j < len; j++) {
        dst[o + j * pxStep] = sum * inv;
        const add = j + rBox + 1, sub = j - rBox;
        sum += src[o + (add < last ? add : last) * pxStep] - src[o + (sub > 0 ? sub : 0) * pxStep];
      }
    }
  }
}

/** σ のガウシアンを近似する 3 回分の箱の半径（W. Jarosz / P. Kovesi の方法） */
function boxRadii(sigma) {
  const n = 3;
  const wIdeal = Math.sqrt((12 * sigma * sigma) / n + 1);
  let wl = Math.floor(wIdeal); if (wl % 2 === 0) wl--;
  const wu = wl + 2;
  const m = Math.round((12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4));
  return [0, 1, 2].map((i) => ((i < m ? wl : wu) - 1) / 2).filter((r) => r > 0);
}

/** 円の内側をガウシアンぼかし（箱型ぼかし 3 回で近似）にする。周囲の画素も参照するが、書き込むのは円の内側だけ。
 *  σ が大きいときは k 分の 1 に縮小してからぼかし、双線形補間で戻す（見た目はほぼ同じで、時間とメモリを大きく減らせる） */
export function blurCircle(ctx, W, H, cx, cy, rad, sigma) {
  if (!(rad > 0) || !(sigma > 0)) return;
  const k = Math.max(1, Math.floor(sigma / 3));
  const radii = boxRadii(sigma / k);
  if (!radii.length) return;
  const pad = Math.ceil(radii.reduce((a, r) => a + r, 0) * k) + k;
  const b = circleBox(W, H, cx, cy, rad, pad);
  if (!b) return;
  const img = ctx.getImageData(b.x0, b.y0, b.w, b.h);
  const d = img.data;
  // 縮小（k×k 画素の平均。端の半端なブロックはある画素だけで平均）
  const lw = Math.ceil(b.w / k), lh = Math.ceil(b.h / k);
  let lo = new Float32Array(lw * lh * 4), tmp = new Float32Array(lw * lh * 4);
  for (let ly = 0; ly < lh; ly++) {
    const y0 = ly * k, y1 = Math.min(b.h, y0 + k);
    for (let lx = 0; lx < lw; lx++) {
      const x0 = lx * k, x1 = Math.min(b.w, x0 + k);
      let r = 0, g = 0, bl = 0, a = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0, i = (y * b.w + x0) * 4; x < x1; x++, i += 4) { r += d[i]; g += d[i + 1]; bl += d[i + 2]; a += d[i + 3]; }
      }
      const n = (x1 - x0) * (y1 - y0), o = (ly * lw + lx) * 4;
      lo[o] = r / n; lo[o + 1] = g / n; lo[o + 2] = bl / n; lo[o + 3] = a / n;
    }
  }
  for (const r of radii) {
    boxBlur1D(lo, tmp, lw, lh, lw * 4, 4, r); // 横
    boxBlur1D(tmp, lo, lh, lw, 4, lw * 4, r); // 縦
  }
  // 円の内側だけ書き戻す（k > 1 なら双線形補間）
  const r2 = rad * rad, lcx = cx - b.x0, lcy = cy - b.y0;
  for (let y = 0; y < b.h; y++) {
    const dy = y + 0.5 - lcy;
    const v = Math.min(lh - 1, Math.max(0, (y + 0.5) / k - 0.5));
    const vy = Math.floor(v), fy = v - vy, vy1 = Math.min(lh - 1, vy + 1);
    for (let x = 0, i = y * b.w * 4; x < b.w; x++, i += 4) {
      const dx = x + 0.5 - lcx;
      if (dx * dx + dy * dy > r2) continue;
      const u = Math.min(lw - 1, Math.max(0, (x + 0.5) / k - 0.5));
      const ux = Math.floor(u), fx = u - ux, ux1 = Math.min(lw - 1, ux + 1);
      const p00 = (vy * lw + ux) * 4, p10 = (vy * lw + ux1) * 4, p01 = (vy1 * lw + ux) * 4, p11 = (vy1 * lw + ux1) * 4;
      for (let c = 0; c < 4; c++) {
        const top = lo[p00 + c] + (lo[p10 + c] - lo[p00 + c]) * fx;
        const bot = lo[p01 + c] + (lo[p11 + c] - lo[p01 + c]) * fx;
        d[i + c] = top + (bot - top) * fy; // Uint8ClampedArray が丸める
      }
    }
  }
  ctx.putImageData(img, b.x0, b.y0);
}

/** 円の内側を、中心を軸に渦巻き状にねじる。回転角は中心で angle、外周で 0（(1 - d/r)² で減衰）。
 *  参照元は同じ距離の円周上なので円の内側に収まる（写真の端で切れている円は写真内にクランプ） */
export function swirlCircle(ctx, W, H, cx, cy, rad, angle) {
  if (!(rad > 0)) return;
  const b = circleBox(W, H, cx, cy, rad);
  if (!b) return;
  const img = ctx.getImageData(b.x0, b.y0, b.w, b.h);
  const d = img.data;
  const s = Uint8ClampedArray.from(d);
  const r2 = rad * rad, lcx = cx - b.x0, lcy = cy - b.y0;
  const maxX = b.w - 1, maxY = b.h - 1;
  for (let y = 0; y < b.h; y++) {
    const dy = y + 0.5 - lcy;
    for (let x = 0, i = y * b.w * 4; x < b.w; x++, i += 4) {
      const dx = x + 0.5 - lcx;
      const dist2 = dx * dx + dy * dy;
      if (dist2 > r2) continue;
      const f = 1 - Math.sqrt(dist2) / rad;
      const th = angle * f * f;
      const cos = Math.cos(th), sin = Math.sin(th);
      // 参照元（画素中心座標 → 画素インデックス座標）
      const sx = Math.min(maxX, Math.max(0, lcx + dx * cos - dy * sin - 0.5));
      const sy = Math.min(maxY, Math.max(0, lcy + dx * sin + dy * cos - 0.5));
      const ix = Math.floor(sx), iy = Math.floor(sy);
      const fx = sx - ix, fy = sy - iy;
      const ix1 = Math.min(maxX, ix + 1), iy1 = Math.min(maxY, iy + 1);
      const p00 = (iy * b.w + ix) * 4, p10 = (iy * b.w + ix1) * 4, p01 = (iy1 * b.w + ix) * 4, p11 = (iy1 * b.w + ix1) * 4;
      for (let c = 0; c < 4; c++) {
        const top = s[p00 + c] + (s[p10 + c] - s[p00 + c]) * fx;
        const bot = s[p01 + c] + (s[p11 + c] - s[p01 + c]) * fx;
        d[i + c] = top + (bot - top) * fy;
      }
    }
  }
  ctx.putImageData(img, b.x0, b.y0);
}

/** 描画済みキャンバス（W×H）の各円に、選んだパターンをかける。余白は半径に対する割合で足す
 *  block … モザイクのブロックの一辺（このキャンバス上の px）
 *  strength … 粗さスライダーの値（ぼかし・渦巻きの強さ。円の半径に対する比率で効くので縮尺に依存しない） */
export function applyMosaic(ctx, W, H, regions, marginPct, block, pattern = 'mosaic', strength = block) {
  for (const c of regions) {
    const rad = (c.r / 1000) * W * (1 + marginPct / 100);
    const cx = (c.cx / 1000) * W, cy = (c.cy / 1000) * H;
    if (pattern === 'blur') blurCircle(ctx, W, H, cx, cy, rad, blurSigma(rad, strength));
    else if (pattern === 'black') blackCircle(ctx, W, H, cx, cy, rad);
    else if (pattern === 'swirl') swirlCircle(ctx, W, H, cx, cy, rad, swirlAngle(strength));
    else mosaicCircle(ctx, W, H, cx, cy, rad, block);
  }
}

/** 書き出し寸法: 拡大はしない */
export function exportSize(srcW, srcH, longSide) {
  const scale = Math.min(1, longSide / Math.max(srcW, srcH));
  return { width: Math.max(1, Math.round(srcW * scale)), height: Math.max(1, Math.round(srcH * scale)), scale, upscaleBlocked: scale === 1 && Math.max(srcW, srcH) < longSide };
}

/** 書き出し本体: source（ImageBitmap 等）を out 寸法で描画し、選んだパターンをかける */
export function renderExport(canvas, source, { width, height, regions, marginPct, block, pattern, strength, colorSpace }) {
  const opts = { alpha: true };
  if (colorSpace) opts.colorSpace = colorSpace;
  const ctx = canvas.getContext('2d', opts) || canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);
  applyMosaic(ctx, width, height, regions, marginPct, block, pattern, strength ?? block);
  return ctx;
}
