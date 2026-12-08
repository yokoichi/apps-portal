// JPEG の画質推定（量子化テーブル DQT から IJG/libjpeg 互換の画質 1〜100 を推定する）
// 推定方法: IJG の標準テーブル（輝度・色差）を画質 q=1..100 で拡大縮小したものと、
// ファイル内のテーブルを係数ごとに比べ、差の合計が最小になる q を選ぶ（同点なら高い方）。

// IJG 標準量子化テーブル（JPEG 仕様 K.1 / K.2。自然順＝行優先）
const STD_LUMA = [
  16, 11, 10, 16, 24, 40, 51, 61,
  12, 12, 14, 19, 26, 58, 60, 55,
  14, 13, 16, 24, 40, 57, 69, 56,
  14, 17, 22, 29, 51, 87, 80, 62,
  18, 22, 37, 56, 68, 109, 103, 77,
  24, 35, 55, 64, 81, 104, 113, 92,
  49, 64, 78, 87, 103, 121, 120, 101,
  72, 92, 95, 98, 112, 100, 103, 99,
];
const STD_CHROMA = [
  17, 18, 24, 47, 99, 99, 99, 99,
  18, 21, 26, 66, 99, 99, 99, 99,
  24, 26, 56, 99, 99, 99, 99, 99,
  47, 66, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
];
// DQT はジグザグ順で格納される。ジグザグ位置 → 自然順の位置
const ZIGZAG = [
  0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5,
  12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28,
  35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51,
  58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63,
];

function scaledTable(std, q) {
  const scale = q < 50 ? Math.floor(5000 / q) : 200 - q * 2;
  return std.map((v) => Math.min(255, Math.max(1, Math.floor((v * scale + 50) / 100))));
}

/** JPEG のバイト列から量子化テーブル（自然順。id → 64 要素）を取り出す。JPEG でなければ null */
export function readQuantTables(d) {
  if (!(d.length > 4 && d[0] === 0xff && d[1] === 0xd8 && d[2] === 0xff)) return null;
  const tables = {};
  let p = 2;
  while (p + 4 <= d.length) {
    if (d[p] !== 0xff) return null;
    const m = d[p + 1];
    if (m === 0xff) { p++; continue; } // 埋め草
    if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) { p += 2; continue; }
    if (m === 0xd9 || m === 0xda) break; // EOI / SOS（DQT は SOS より前にある）
    const len = (d[p + 2] << 8) | d[p + 3];
    if (len < 2 || p + 2 + len > d.length) return null;
    if (m === 0xdb) {
      let q = p + 4;
      const end = p + 2 + len;
      while (q < end) {
        const pq = d[q] >> 4, tq = d[q] & 15;
        q++;
        const n = pq ? 128 : 64;
        if (q + n > end) return null;
        const t = new Array(64);
        for (let i = 0; i < 64; i++) t[ZIGZAG[i]] = pq ? (d[q + i * 2] << 8) | d[q + i * 2 + 1] : d[q + i];
        tables[tq] = t;
        q += n;
      }
    }
    p += 2 + len;
  }
  return Object.keys(tables).length ? tables : null;
}

/** 量子化テーブルから IJG 画質（1〜100）を推定。推定できなければ null */
export function estimateJpegQuality(bytes) {
  const d = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let tables;
  try { tables = readQuantTables(d); } catch { return null; }
  if (!tables || !tables[0]) return null;
  const luma = tables[0], chroma = tables[1];
  if (luma.some((v) => !(v >= 1))) return null;
  let best = null, bestErr = Infinity;
  for (let q = 1; q <= 100; q++) {
    const sl = scaledTable(STD_LUMA, q);
    let err = 0;
    for (let i = 0; i < 64; i++) err += Math.abs(luma[i] - sl[i]);
    if (chroma) {
      const sc = scaledTable(STD_CHROMA, q);
      for (let i = 0; i < 64; i++) err += Math.abs(chroma[i] - sc[i]);
    }
    if (err <= bestErr) { bestErr = err; best = q; } // 同点なら高い画質を採る
  }
  return best;
}
