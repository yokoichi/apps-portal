// YuNet (OpenCV Zoo, MIT) の推論前後処理。ランタイム非依存。
// infer(Float32Array[1x3x640x640], BGR 0-255) => { cls_8, obj_8, bbox_8, ... } (各 Float32Array)

export const NET = 640;
const STRIDES = [8, 16, 32];

/**
 * RGBA 画像の一部 (sx, sy, sw, sh) を scale 倍して 640x640 の左上に置いたテンソルを作る。
 * 余白は 0（黒）。最近傍ではなく、呼び出し側で事前に縮小済みの画像を渡す想定。
 */
function toTensor(rgba, width, sx, sy, sw, sh, out) {
  out.fill(0);
  const plane = NET * NET;
  for (let y = 0; y < sh; y++) {
    let src = ((sy + y) * width + sx) * 4;
    let dst = y * NET;
    for (let x = 0; x < sw; x++, src += 4, dst++) {
      out[dst] = rgba[src + 2]; // B
      out[plane + dst] = rgba[src + 1]; // G
      out[2 * plane + dst] = rgba[src]; // R
    }
  }
  return out;
}

function decode(outputs, scoreThreshold) {
  const faces = [];
  for (const s of STRIDES) {
    const cls = outputs['cls_' + s];
    const obj = outputs['obj_' + s];
    const bbox = outputs['bbox_' + s];
    const cols = NET / s;
    const n = cls.length;
    for (let i = 0; i < n; i++) {
      const c = Math.min(1, Math.max(0, cls[i]));
      const o = Math.min(1, Math.max(0, obj[i]));
      const score = Math.sqrt(c * o);
      if (score < scoreThreshold) continue;
      const r = Math.floor(i / cols);
      const col = i % cols;
      const cx = (col + bbox[i * 4]) * s;
      const cy = (r + bbox[i * 4 + 1]) * s;
      const w = Math.exp(bbox[i * 4 + 2]) * s;
      const h = Math.exp(bbox[i * 4 + 3]) * s;
      faces.push({ x: cx - w / 2, y: cy - h / 2, w, h, score });
    }
  }
  return faces;
}

function iou(a, b) {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.w, b.x + b.w);
  const y2 = Math.min(a.y + a.h, b.y + b.h);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  if (inter <= 0) return { iou: 0, iomin: 0 };
  const ua = a.w * a.h + b.w * b.h - inter;
  return { iou: inter / ua, iomin: inter / Math.min(a.w * a.h, b.w * b.h) };
}

export function nms(faces, iouThreshold = 0.3, iominThreshold = 0.7) {
  const sorted = faces.slice().sort((a, b) => b.score - a.score);
  const kept = [];
  for (const f of sorted) {
    if (kept.every((k) => {
      const m = iou(k, f);
      return m.iou < iouThreshold && m.iomin < iominThreshold;
    })) kept.push(f);
  }
  return kept;
}

/**
 * 画像全体（長辺 1024px 程度）から顔を検出する。
 * 1) 全体を 640 に縮小して 1 回（大きな顔向け）
 * 2) 長辺が 640 を超える場合は、等倍で 640 四方のタイルに分けて検出（小さな顔向け）
 * 戻り値は入力画像のピクセル座標。
 */
export async function detectFaces({ infer, rgba, width, height, small, scoreThreshold = 0.6 }) {
  const tensor = new Float32Array(3 * NET * NET);
  const all = [];

  // 1) 全体パス: small = { rgba, width, height, scale }（640 以内に縮小済みのコピー）
  {
    const out = await infer(toTensor(small.rgba, small.width, 0, 0, small.width, small.height, tensor));
    for (const f of decode(out, scoreThreshold)) {
      all.push({ x: f.x / small.scale, y: f.y / small.scale, w: f.w / small.scale, h: f.h / small.scale, score: f.score });
    }
  }

  // 2) タイルパス
  if (Math.max(width, height) > NET) {
    const overlap = 192;
    const starts = (len) => {
      if (len <= NET) return [0];
      const n = Math.ceil((len - overlap) / (NET - overlap));
      const step = (len - NET) / (n - 1);
      return Array.from({ length: n }, (_, i) => Math.round(i * step));
    };
    for (const ty of starts(height)) {
      for (const tx of starts(width)) {
        const tw = Math.min(NET, width - tx);
        const th = Math.min(NET, height - ty);
        const out = await infer(toTensor(rgba, width, tx, ty, tw, th, tensor));
        for (const f of decode(out, scoreThreshold)) {
          // タイル内側の境界で切れた検出は捨てる（別タイル・全体パスで拾う）
          const m = 3;
          if ((tx > 0 && f.x < m) || (ty > 0 && f.y < m) ||
              (tx + tw < width && f.x + f.w > tw - m) || (ty + th < height && f.y + f.h > th - m)) continue;
          all.push({ x: f.x + tx, y: f.y + ty, w: f.w, h: f.h, score: f.score });
        }
      }
    }
  }

  return nms(all).map((f) => {
    const x1 = Math.max(0, f.x);
    const y1 = Math.max(0, f.y);
    const x2 = Math.min(width, f.x + f.w);
    const y2 = Math.min(height, f.y + f.h);
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1, score: f.score };
  }).filter((f) => f.w > 0 && f.h > 0);
}
