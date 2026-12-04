// c2pa.js
// Pure functions that locate and remove C2PA (JUMBF in APP11) segments from a
// JPEG byte array. Port of StripAIMetadata AILabelRemover.lrplugin/C2PA.lua:
// same detection, same error conditions, byte-identical output.
// Offsets are 0-based; a segment covers bytes[start .. end - 1].

// C2PA manifest store UUID (JUMBF description box type).
const C2PA_UUID = [0x63, 0x32, 0x70, 0x61, 0x00, 0x11, 0x00, 0x10,
  0x80, 0x00, 0x00, 0xaa, 0x00, 0x38, 0x9b, 0x71];

const MARKER_SOS = 0xda;
const MARKER_EOI = 0xd9;
const MARKER_APP11 = 0xeb;

export function isJpegName(name) {
  if (typeof name !== 'string') {
    return false;
  }
  const m = /\.([^./]+)$/.exec(name);
  if (!m) {
    return false;
  }
  const ext = m[1].toLowerCase();
  return ext === 'jpg' || ext === 'jpeg';
}

const u16 = (b, pos) => b[pos] * 256 + b[pos + 1];
const u32 = (b, pos) => ((b[pos] * 256 + b[pos + 1]) * 256 + b[pos + 2]) * 256 + b[pos + 3];
const isStandalone = (m) => m === 0x01 || (m >= 0xd0 && m <= 0xd7);

function matches(b, pos, ascii) {
  for (let i = 0; i < ascii.length; i++) {
    if (b[pos + i] !== ascii.charCodeAt(i)) {
      return false;
    }
  }
  return true;
}

// Inspects one APP11 segment. Returns { en, z, isHeader } for a JPEG XT ("JP")
// segment, or null otherwise. isHeader is true only for a Z == 1 segment whose
// first JUMBF box is a "jumb" superbox starting with a "jumd" box with the C2PA
// UUID and label "c2pa".
export function inspectApp11(b, seg) {
  if (seg.marker !== MARKER_APP11) {
    return null;
  }
  const p = seg.start + 4; // payload start (after FF EB Lp Lp)
  const end = seg.end;
  if (p + 7 >= end || !matches(b, p, 'JP')) {
    return null;
  }
  const en = u16(b, p + 2);
  const z = u32(b, p + 4);
  if (z !== 1) {
    return { en, z, isHeader: false };
  }
  // jumb box at payload offset 8, jumd box right after its header,
  // then UUID(16), Toggles(1), NUL-terminated label.
  const jumb = p + 8;
  const jumd = jumb + 8;
  const uuid = jumd + 8;
  const label = uuid + 16 + 1;
  if (label + 4 >= end) {
    return { en, z, isHeader: false };
  }
  if (!matches(b, jumb + 4, 'jumb') || !matches(b, jumd + 4, 'jumd')) {
    return { en, z, isHeader: false };
  }
  for (let i = 0; i < 16; i++) {
    if (b[uuid + i] !== C2PA_UUID[i]) {
      return { en, z, isHeader: false };
    }
  }
  if (!matches(b, label, 'c2pa\0')) {
    return { en, z, isHeader: false };
  }
  return { en, z, isHeader: true };
}

// Returns { segments, tailStart } or { error }. segments lists every marker
// segment between SOI and SOS (SOS included) as { marker, start, end };
// tailStart is the offset of the SOS marker. C2PA APP11 segments carry
// c2paEn (their En value).
export function scan(b) {
  if (!(b instanceof Uint8Array) || b.length < 2 || b[0] !== 0xff || b[1] !== 0xd8) {
    return { error: 'not a JPEG' };
  }
  const len = b.length;
  const segments = [];
  let tailStart;
  let pos = 2;
  for (;;) {
    if (pos >= len) {
      return { error: 'no SOS' };
    }
    if (b[pos] !== 0xff) {
      return { error: 'invalid marker' };
    }
    let start = pos;
    pos += 1;
    let m = b[pos];
    while (m === 0xff) {
      // fill byte: the marker starts at the last 0xFF
      start = pos;
      pos += 1;
      m = b[pos];
    }
    if (m === undefined) {
      return { error: 'no SOS' };
    }
    // pos now points at the marker code byte
    if (isStandalone(m)) {
      pos += 1;
    } else if (m === MARKER_EOI) {
      return { error: 'no image data' };
    } else {
      const truncated = m === MARKER_SOS ? 'truncated SOS' : 'truncated segment';
      if (pos + 2 >= len) {
        return { error: truncated };
      }
      const lp = u16(b, pos + 1);
      const end = pos + 1 + lp;
      if (lp < 2 || end > len) {
        return { error: truncated };
      }
      segments.push({ marker: m, start, end });
      if (m === MARKER_SOS) {
        tailStart = start;
        break;
      }
      pos = end;
    }
  }

  // Pass 1: find En values that start a C2PA manifest store.
  const c2paEns = new Set();
  for (const seg of segments) {
    const info = inspectApp11(b, seg);
    seg.en = info ? info.en : undefined;
    if (info && info.isHeader) {
      c2paEns.add(info.en);
    }
  }
  // Pass 2: mark every APP11 segment (first or continuation) of those En.
  for (const seg of segments) {
    if (seg.en !== undefined && c2paEns.has(seg.en)) {
      seg.c2paEn = seg.en;
    }
  }
  return { segments, tailStart };
}

// Returns { data, removed } or { error }. When removed === 0, data is the input.
export function strip(b) {
  const r = scan(b);
  if (r.error) {
    return { error: r.error };
  }
  const keep = [];
  let removed = 0;
  let pos = 0; // next byte of b not yet copied
  for (const seg of r.segments) {
    if (seg.c2paEn !== undefined) {
      keep.push([pos, seg.start]);
      pos = seg.end;
      removed += 1;
    }
  }
  if (removed === 0) {
    return { data: b, removed: 0 };
  }
  keep.push([pos, b.length]);
  const size = keep.reduce((n, [s, e]) => n + (e - s), 0);
  const out = new Uint8Array(size);
  let offset = 0;
  for (const [s, e] of keep) {
    out.set(b.subarray(s, e), offset);
    offset += e - s;
  }
  return { data: out, removed };
}

// Returns { n } (number of C2PA segments) or { error }.
export function count(b) {
  const r = scan(b);
  if (r.error) {
    return { error: r.error };
  }
  return { n: r.segments.filter((seg) => seg.c2paEn !== undefined).length };
}
