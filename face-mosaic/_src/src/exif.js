// EXIF の取り出し・整理・書き込み（JPEG / PNG / WebP / HEIC）
// 書き出し画像は Canvas で再エンコードするため、元の EXIF は自動的にすべて消える。
// 「残す」設定のときだけ、元の EXIF から必要なタグを選んで作り直し、書き出し画像に入れ直す。
// その際、サムネイル（IFD1：モザイク前の顔が写っている）・MakerNote・XMP などは必ず捨てる。

const u8 = (b) => (b instanceof Uint8Array ? b : new Uint8Array(b));

// ---------- 取り出し ----------

function jpegExif(d) {
  if (d[0] !== 0xff || d[1] !== 0xd8) return null;
  let p = 2;
  while (p + 4 <= d.length) {
    if (d[p] !== 0xff) return null;
    const m = d[p + 1];
    if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) { p += 2; continue; }
    if (m === 0xda || m === 0xd9) return null;
    const len = (d[p + 2] << 8) | d[p + 3];
    if (m === 0xe1 && len >= 8 && d[p + 4] === 0x45 && d[p + 5] === 0x78 && d[p + 6] === 0x69 && d[p + 7] === 0x66 && d[p + 8] === 0 && d[p + 9] === 0) {
      return d.subarray(p + 10, p + 2 + len);
    }
    p += 2 + len;
  }
  return null;
}

function pngExif(d) {
  if (d[0] !== 0x89 || d[1] !== 0x50) return null;
  let p = 8;
  const dv = new DataView(d.buffer, d.byteOffset, d.byteLength);
  while (p + 8 <= d.length) {
    const len = dv.getUint32(p);
    const type = String.fromCharCode(d[p + 4], d[p + 5], d[p + 6], d[p + 7]);
    if (type === 'eXIf') return d.subarray(p + 8, p + 8 + len);
    if (type === 'IEND') return null;
    p += 12 + len;
  }
  return null;
}

function webpExif(d) {
  if (String.fromCharCode(d[0], d[1], d[2], d[3]) !== 'RIFF' || String.fromCharCode(d[8], d[9], d[10], d[11]) !== 'WEBP') return null;
  const dv = new DataView(d.buffer, d.byteOffset, d.byteLength);
  let p = 12;
  while (p + 8 <= d.length) {
    const type = String.fromCharCode(d[p], d[p + 1], d[p + 2], d[p + 3]);
    const len = dv.getUint32(p + 4, true);
    if (type === 'EXIF') {
      let s = d.subarray(p + 8, p + 8 + len);
      // "Exif\0\0" 前置きが付いている場合がある
      if (s[0] === 0x45 && s[1] === 0x78) s = s.subarray(6);
      return s;
    }
    p += 8 + len + (len & 1);
  }
  return null;
}

// HEIC (ISOBMFF): meta > iinf の 'Exif' アイテムを iloc から読む
function heicExif(d) {
  const dv = new DataView(d.buffer, d.byteOffset, d.byteLength);
  const str = (p) => String.fromCharCode(d[p], d[p + 1], d[p + 2], d[p + 3]);
  const boxes = (start, end) => {
    const out = [];
    let p = start;
    while (p + 8 <= end) {
      let size = dv.getUint32(p);
      const type = str(p + 4);
      let hdr = 8;
      if (size === 1) { size = Number(dv.getBigUint64(p + 8)); hdr = 16; }
      else if (size === 0) size = end - p;
      if (size < hdr || p + size > end) break;
      out.push({ type, start: p, body: p + hdr, end: p + size });
      p += size;
    }
    return out;
  };
  if (str(4) !== 'ftyp') return null;
  const meta = boxes(0, d.length).find((b) => b.type === 'meta');
  if (!meta) return null;
  const inner = boxes(meta.body + 4, meta.end);
  const iinf = inner.find((b) => b.type === 'iinf');
  const iloc = inner.find((b) => b.type === 'iloc');
  if (!iinf || !iloc) return null;
  let exifId = -1;
  {
    const ver = d[iinf.body];
    const off = iinf.body + 4 + (ver === 0 ? 2 : 4);
    for (const infe of boxes(off, iinf.end)) {
      if (infe.type !== 'infe') continue;
      const v = d[infe.body];
      if (v < 2) continue;
      const id = v === 2 ? dv.getUint16(infe.body + 4) : dv.getUint32(infe.body + 4);
      const typeOff = infe.body + 4 + (v === 2 ? 2 : 4) + 2;
      if (str(typeOff) === 'Exif') { exifId = id; break; }
    }
  }
  if (exifId < 0) return null;
  const v = d[iloc.body];
  let p = iloc.body + 4;
  const b1 = d[p], b2 = d[p + 1];
  const offSize = b1 >> 4, lenSize = b1 & 15, baseSize = b2 >> 4, idxSize = v === 1 || v === 2 ? b2 & 15 : 0;
  p += 2;
  const readN = (n) => {
    let val = 0;
    for (let i = 0; i < n; i++) val = val * 256 + d[p + i];
    p += n;
    return val;
  };
  const count = v < 2 ? readN(2) : readN(4);
  for (let i = 0; i < count; i++) {
    const id = v < 2 ? readN(2) : readN(4);
    let method = 0;
    if (v === 1 || v === 2) method = readN(2) & 15;
    readN(2); // data_reference_index
    const base = readN(baseSize);
    const extents = readN(2);
    const parts = [];
    for (let k = 0; k < extents; k++) {
      if (idxSize) readN(idxSize);
      const off = readN(offSize);
      const len = readN(lenSize);
      parts.push([base + off, len]);
    }
    if (id !== exifId) continue;
    if (method !== 0 || !parts.length) return null; // idat 参照などは非対応
    const [off, len] = parts[0];
    if (off + len > d.length) return null;
    const item = d.subarray(off, off + len);
    const hdrOff = new DataView(item.buffer, item.byteOffset, item.byteLength).getUint32(0);
    return item.subarray(4 + hdrOff);
  }
  return null;
}

export function extractExif(buffer) {
  try {
    const d = u8(buffer);
    const t = jpegExif(d) || pngExif(d) || webpExif(d) || heicExif(d);
    if (!t || t.length < 8) return null;
    const bo = String.fromCharCode(t[0], t[1]);
    if (bo !== 'II' && bo !== 'MM') return null;
    return t.slice();
  } catch {
    return null;
  }
}

// ---------- 整理（作り直し） ----------

const TYPE_SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };
const PTR_EXIF = 0x8769, PTR_GPS = 0x8825, PTR_INTEROP = 0xa005;
// 捨てるタグ: サムネイル関連、MakerNote、XMP、IPTC、ICC、Photoshop、印刷情報、オフセット系
const DROP = new Set([0x0111, 0x0117, 0x0201, 0x0202, 0x927c, 0x02bc, 0x83bb, 0x8773, 0x8649, 0xc4a5, 0x014a, 0xea1c, 0xa005]);

function readIfd(t, dv, le, off) {
  if (off <= 0 || off + 2 > t.length) return [];
  const n = dv.getUint16(off, le);
  const entries = [];
  for (let i = 0; i < n; i++) {
    const e = off + 2 + i * 12;
    if (e + 12 > t.length) break;
    const tag = dv.getUint16(e, le);
    const type = dv.getUint16(e + 2, le);
    const count = dv.getUint32(e + 4, le);
    const size = (TYPE_SIZE[type] || 0) * count;
    if (!TYPE_SIZE[type] || size > 1 << 20) continue;
    const at = size <= 4 ? e + 8 : dv.getUint32(e + 8, le);
    if (at + size > t.length) continue;
    entries.push({ tag, type, count, bytes: t.slice(at, at + size) });
  }
  return entries;
}

/**
 * 元の TIFF(EXIF) から、書き出し用の新しい TIFF を作る。
 * - Orientation は 1 に（画素は回転済み）
 * - PixelXDimension / PixelYDimension は書き出し寸法に
 * - keepGps=false なら GPS IFD を入れない
 * - IFD1（サムネイル）、MakerNote、XMP 等は入れない
 */
export function rebuildExif(tiff, { keepGps, width, height }) {
  const t = u8(tiff);
  const le = t[0] === 0x49;
  const dv = new DataView(t.buffer, t.byteOffset, t.byteLength);
  const ifd0Off = dv.getUint32(4, le);
  const ifd0 = readIfd(t, dv, le, ifd0Off);
  const ptr = (list, tag) => {
    const e = list.find((x) => x.tag === tag);
    if (!e || e.bytes.length < 4) return 0;
    return new DataView(e.bytes.buffer).getUint32(0, le);
  };
  const exifIfd = readIfd(t, dv, le, ptr(ifd0, PTR_EXIF));
  const gpsIfd = keepGps ? readIfd(t, dv, le, ptr(ifd0, PTR_GPS)) : [];

  const clean = (list) => list.filter((e) => !DROP.has(e.tag) && e.tag !== PTR_EXIF && e.tag !== PTR_GPS && e.tag !== PTR_INTEROP);
  const ifd0Out = clean(ifd0);
  const exifOut = clean(exifIfd);
  const gpsOut = gpsIfd.slice();

  const u16 = (v) => { const b = new Uint8Array(2); new DataView(b.buffer).setUint16(0, v, le); return b; };
  const u32 = (v) => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, v, le); return b; };
  const setTag = (list, tag, type, count, bytes) => {
    const i = list.findIndex((e) => e.tag === tag);
    const e = { tag, type, count, bytes };
    if (i >= 0) list[i] = e; else list.push(e);
  };
  setTag(ifd0Out, 0x0112, 3, 1, u16(1));
  if (exifOut.length) {
    setTag(exifOut, 0xa002, 4, 1, u32(width));
    setTag(exifOut, 0xa003, 4, 1, u32(height));
  }
  if (exifOut.length) setTag(ifd0Out, PTR_EXIF, 4, 1, u32(0));
  if (gpsOut.length) setTag(ifd0Out, PTR_GPS, 4, 1, u32(0));
  for (const l of [ifd0Out, exifOut, gpsOut]) l.sort((a, b) => a.tag - b.tag);

  const ifdSize = (l) => 2 + l.length * 12 + 4;
  const dataSize = (l) => l.reduce((s, e) => s + (e.bytes.length > 4 ? (e.bytes.length + 1) & ~1 : 0), 0);
  const groups = [ifd0Out, exifOut, gpsOut].filter((l) => l.length);
  const total = 8 + groups.reduce((s, l) => s + ifdSize(l) + dataSize(l), 0);
  const out = new Uint8Array(total);
  const odv = new DataView(out.buffer);
  out[0] = out[1] = le ? 0x49 : 0x4d;
  odv.setUint16(2, 42, le);
  odv.setUint32(4, 8, le);

  // 各 IFD の開始位置を先に決める
  const offsets = new Map();
  let p = 8;
  for (const l of groups) { offsets.set(l, p); p += ifdSize(l) + dataSize(l); }
  for (const l of groups) {
    const start = offsets.get(l);
    let dataP = start + ifdSize(l);
    odv.setUint16(start, l.length, le);
    l.forEach((e, i) => {
      const at = start + 2 + i * 12;
      odv.setUint16(at, e.tag, le);
      odv.setUint16(at + 2, e.type, le);
      odv.setUint32(at + 4, e.count, le);
      let bytes = e.bytes;
      if (l === ifd0Out && e.tag === PTR_EXIF) bytes = u32(offsets.get(exifOut));
      if (l === ifd0Out && e.tag === PTR_GPS) bytes = u32(offsets.get(gpsOut));
      if (bytes.length <= 4) out.set(bytes, at + 8);
      else {
        odv.setUint32(at + 8, dataP, le);
        out.set(bytes, dataP);
        dataP += (bytes.length + 1) & ~1;
      }
    });
    odv.setUint32(start + 2 + l.length * 12, 0, le); // 次の IFD なし（IFD1 サムネイルは入れない）
  }
  return out;
}

/** TIFF に GPS 情報が含まれるか */
export function hasGps(tiff) {
  try {
    const t = u8(tiff);
    const le = t[0] === 0x49;
    const dv = new DataView(t.buffer, t.byteOffset, t.byteLength);
    const ifd0 = readIfd(t, dv, le, dv.getUint32(4, le));
    const e = ifd0.find((x) => x.tag === PTR_GPS);
    if (!e) return false;
    const gps = readIfd(t, dv, le, new DataView(e.bytes.buffer).getUint32(0, le));
    return gps.some((g) => g.tag >= 1 && g.tag <= 4);
  } catch {
    return false;
  }
}

// ---------- 書き込み ----------

let crcTable = null;
function crc32(bytes) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function concat(parts) {
  const n = parts.reduce((s, p) => s + p.length, 0);
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

function insertJpeg(d, tiff) {
  if (tiff.length + 8 > 0xffff) throw new Error('EXIF が大きすぎるため書き込めませんでした');
  const seg = new Uint8Array(10 + tiff.length);
  seg[0] = 0xff; seg[1] = 0xe1;
  const len = tiff.length + 8;
  seg[2] = len >> 8; seg[3] = len & 0xff;
  seg.set([0x45, 0x78, 0x69, 0x66, 0, 0], 4);
  seg.set(tiff, 10);
  // SOI の直後（JFIF APP0 があればその後ろ）に入れる
  let p = 2;
  if (d[2] === 0xff && d[3] === 0xe0) p = 4 + ((d[4] << 8) | d[5]);
  return concat([d.subarray(0, p), seg, d.subarray(p)]);
}

function insertPng(d, tiff) {
  const dv = new DataView(d.buffer, d.byteOffset, d.byteLength);
  let p = 8;
  while (p + 8 <= d.length) {
    const len = dv.getUint32(p);
    const type = String.fromCharCode(d[p + 4], d[p + 5], d[p + 6], d[p + 7]);
    if (type === 'IDAT') break;
    p += 12 + len;
  }
  const chunk = new Uint8Array(12 + tiff.length);
  const cdv = new DataView(chunk.buffer);
  cdv.setUint32(0, tiff.length);
  chunk.set([0x65, 0x58, 0x49, 0x66], 4); // eXIf
  chunk.set(tiff, 8);
  cdv.setUint32(8 + tiff.length, crc32(chunk.subarray(4, 8 + tiff.length)));
  return concat([d.subarray(0, p), chunk, d.subarray(p)]);
}

function insertWebp(d, tiff, width, height) {
  const dv = new DataView(d.buffer, d.byteOffset, d.byteLength);
  const chunks = [];
  let p = 12;
  while (p + 8 <= d.length) {
    const type = String.fromCharCode(d[p], d[p + 1], d[p + 2], d[p + 3]);
    const len = dv.getUint32(p + 4, true);
    const end = Math.min(d.length, p + 8 + len + (len & 1));
    chunks.push({ type, bytes: d.subarray(p, end) });
    p = end;
  }
  let vp8x = chunks.find((c) => c.type === 'VP8X');
  const rest = chunks.filter((c) => c.type !== 'VP8X' && c.type !== 'EXIF');
  let header;
  if (vp8x) {
    header = vp8x.bytes.slice();
    header[8] |= 0x08;
  } else {
    header = new Uint8Array(18);
    header.set([0x56, 0x50, 0x38, 0x58], 0); // VP8X
    new DataView(header.buffer).setUint32(4, 10, true);
    let flags = 0x08;
    if (rest.some((c) => c.type === 'ALPH') || (rest[0] && rest[0].type === 'VP8L' && (rest[0].bytes[8 + 4] & 0x10))) flags |= 0x10;
    header[8] = flags;
    const w = width - 1, h = height - 1;
    header[12] = w & 255; header[13] = (w >> 8) & 255; header[14] = (w >> 16) & 255;
    header[15] = h & 255; header[16] = (h >> 8) & 255; header[17] = (h >> 16) & 255;
  }
  const ex = new Uint8Array(8 + tiff.length + (tiff.length & 1));
  ex.set([0x45, 0x58, 0x49, 0x46], 0); // EXIF
  new DataView(ex.buffer).setUint32(4, tiff.length, true);
  ex.set(tiff, 8);
  const body = concat([header, ...rest.map((c) => c.bytes), ex]);
  const riff = new Uint8Array(12);
  riff.set([0x52, 0x49, 0x46, 0x46], 0);
  new DataView(riff.buffer).setUint32(4, 4 + body.length, true);
  riff.set([0x57, 0x45, 0x42, 0x50], 8);
  return concat([riff, body]);
}

/** エンコード済み画像に TIFF(EXIF) を書き込む */
export function insertExif(bytes, type, tiff, width, height) {
  const d = u8(bytes);
  if (type === 'image/jpeg') return insertJpeg(d, tiff);
  if (type === 'image/png') return insertPng(d, tiff);
  if (type === 'image/webp') return insertWebp(d, tiff, width, height);
  return d;
}
