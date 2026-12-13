// Collage geometry and drawing. Shared by the live preview, the layout thumbnails and the export worker.
// A layout is a list of cells [x, y, w, h] in the unit square. Gap, margin and radius are fractions of the canvas short side.

const EPS = 1e-6;

// Canvas size for an aspect ratio [w, h] and a long side in px
export function canvasSize([aw, ah], longSide) {
  const L = Math.max(1, Math.round(longSide));
  return aw >= ah
    ? { width: L, height: Math.max(1, Math.round((L * ah) / aw)) }
    : { width: Math.max(1, Math.round((L * aw) / ah)), height: L };
}

// Pixel rectangles of the cells. Edges are snapped to whole pixels so that neighbours never leave a seam.
export function cellRects(cells, W, H, { gap = 0, margin = 0 } = {}) {
  const S = Math.min(W, H);
  const m = margin * S;
  const g = gap * S;
  const cw = W - 2 * m;
  const ch = H - 2 * m;
  return cells.map(([x, y, w, h]) => {
    let x0 = m + x * cw;
    let y0 = m + y * ch;
    let x1 = m + (x + w) * cw;
    let y1 = m + (y + h) * ch;
    if (x > EPS) x0 += g / 2;
    if (y > EPS) y0 += g / 2;
    if (x + w < 1 - EPS) x1 -= g / 2;
    if (y + h < 1 - EPS) y1 -= g / 2;
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
  });
}

// Where a photo (sw × sh) is drawn so that it covers the cell. zoom >= 1; ox / oy in [-1, 1] move it inside the overflow.
export function placement(rect, sw, sh, { zoom = 1, ox = 0, oy = 0 } = {}) {
  const scale = Math.max(rect.w / sw, rect.h / sh) * zoom;
  const dw = sw * scale;
  const dh = sh * scale;
  const ex = Math.max(0, dw - rect.w);
  const ey = Math.max(0, dh - rect.h);
  return { scale, dw, dh, ex, ey, dx: rect.x - ex / 2 + (ox * ex) / 2, dy: rect.y - ey / 2 + (oy * ey) / 2 };
}

// Largest output long side at which no photo has to be enlarged beyond its own pixels.
// items: [{ width, height, zoom, ox, oy }] (original pixel size). Returns { longSide, index } (index = the limiting photo).
export function maxLongSide(cells, aspect, opts, items) {
  const REF = 4000;
  const { width, height } = canvasSize(aspect, REF);
  const rects = cellRects(cells, width, height, opts);
  let best = Infinity;
  let index = -1;
  rects.forEach((r, i) => {
    const it = items[i];
    if (!it) return;
    const limit = REF / placement(r, it.width, it.height, it).scale;
    if (limit < best) { best = limit; index = i; }
  });
  return { longSide: Math.max(1, Math.floor(best + 1e-3)), index };
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (r <= 0) { ctx.rect(x, y, w, h); return; }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// spec: { cells, items: [{ src, zoom, ox, oy }], gap, margin, radius, bg }. src is anything drawImage accepts.
export function drawCollage(ctx, W, H, spec) {
  const rects = cellRects(spec.cells, W, H, spec);
  const S = Math.min(W, H);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = spec.bg || '#ffffff';
  ctx.fillRect(0, 0, W, H);
  rects.forEach((r, i) => {
    const it = spec.items[i];
    const radius = Math.min((spec.radius || 0) * S, r.w / 2, r.h / 2);
    ctx.save();
    roundedRect(ctx, r.x, r.y, r.w, r.h, radius);
    ctx.clip();
    if (it && it.src) {
      const p = placement(r, it.src.width, it.src.height, it);
      ctx.drawImage(it.src, p.dx, p.dy, p.dw, p.dh);
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    ctx.restore();
  });
  ctx.restore();
  return rects;
}
