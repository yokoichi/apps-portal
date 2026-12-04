// Unit tests for ai-label-remover/assets/c2pa.js (port of StripAIMetadata C2PA.lua).
// Run from the repository root: node --test tests/ai_label_remover_c2pa.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scan, strip, count, isJpegName } from '../ai-label-remover/assets/c2pa.js';

// Synthetic JPEGs are built as latin1 strings (one char per byte), then converted.
const ch = (...codes) => String.fromCharCode(...codes);
const toBytes = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
const toStr = (b) => String.fromCharCode(...b);

const be16 = (n) => ch(Math.floor(n / 256) % 256, n % 256);
const be32 = (n) => ch(Math.floor(n / 16777216) % 256, Math.floor(n / 65536) % 256, Math.floor(n / 256) % 256, n % 256);
const seg = (marker, payload) => ch(0xff, marker) + be16(payload.length + 2) + payload;

const C2PA_UUID = ch(0x63, 0x32, 0x70, 0x61, 0x00, 0x11, 0x00, 0x10, 0x80, 0x00, 0x00, 0xaa, 0x00, 0x38, 0x9b, 0x71);
const OTHER_UUID = ch(0x63, 0x32, 0x70, 0x61, 0x00, 0x11, 0x00, 0x10, 0x80, 0x00, 0x00, 0xaa, 0x00, 0x38, 0x9b, 0x72);

function app11First(en, label, uuid = C2PA_UUID, body = 'manifest-bytes') {
  const jumdContent = uuid + ch(3) + label + ch(0);
  const jumd = be32(8 + jumdContent.length) + 'jumd' + jumdContent;
  const jumbPayload = jumd + body;
  const jumb = be32(8 + jumbPayload.length) + 'jumb' + jumbPayload;
  return seg(0xeb, 'JP' + be16(en) + be32(1) + jumb);
}

const app11Cont = (en, z, body) => seg(0xeb, 'JP' + be16(en) + be32(z) + be32(1000) + 'jumb' + body);

const SOI = ch(0xff, 0xd8);
const APP1 = seg(0xe1, 'Exif' + ch(0, 0) + 'fake-exif-data');
const APP13 = seg(0xed, 'Photoshop 3.0' + ch(0) + 'copyright');
const DQT = seg(0xdb, ch(1).repeat(65));
const SOF = seg(0xc0, ch(8, 0, 16, 0, 16, 1, 1, 17, 0));
const SOS = seg(0xda, ch(1, 1, 0, 0, 63, 0));
const SCAN = ch(18, 52, 86, 255, 0, 120, 255, 208, 154); // entropy data incl. stuffed FF00 and RST0
const EOI = ch(0xff, 0xd9);
const TAIL = SOS + SCAN + EOI;

const jpeg = (...parts) => SOI + parts.join('') + TAIL;

function stripStr(s) {
  const r = strip(toBytes(s));
  return r.error ? r : { data: toStr(r.data), removed: r.removed };
}
const countStr = (s) => count(toBytes(s)).n;

test('isJpegName', () => {
  assert.equal(isJpegName('/a/b/IMG_0001.JPG'), true);
  assert.equal(isJpegName('photo.jpeg'), true);
  assert.equal(isJpegName('photo.tif'), false);
  assert.equal(isJpegName('photo.jpg.tif'), false);
  assert.equal(isJpegName('/a/jpg'), false);
  assert.equal(isJpegName(null), false);
});

test('scan structure', () => {
  const data = jpeg(APP1, app11First(1, 'c2pa'), DQT, SOF);
  const r = scan(toBytes(data));
  assert.equal(r.error, undefined);
  const segs = r.segments;
  assert.equal(segs.length, 5); // APP1, APP11, DQT, SOF, SOS
  assert.equal(segs[0].marker, 0xe1);
  assert.equal(segs[0].start, 2);
  assert.equal(segs[0].end, 2 + APP1.length);
  assert.equal(segs[1].marker, 0xeb);
  assert.equal(segs[1].c2paEn, 1);
  assert.equal(segs[0].c2paEn, undefined);
  assert.equal(segs[segs.length - 1].marker, 0xda);
  assert.equal(r.tailStart, segs[segs.length - 1].start);
  assert.equal(data.slice(r.tailStart), TAIL);
});

test('single-segment C2PA is removed', () => {
  const data = jpeg(APP1, app11First(1, 'c2pa'), APP13, DQT, SOF);
  const r = stripStr(data);
  assert.equal(r.error, undefined);
  assert.equal(r.removed, 1);
  assert.equal(r.data, jpeg(APP1, APP13, DQT, SOF));
  assert.equal(countStr(data), 1);
  assert.equal(countStr(r.data), 0);
  assert.equal(r.data.slice(-TAIL.length), TAIL);
});

test('split C2PA (continuation after the first) is removed', () => {
  const data = jpeg(app11First(3, 'c2pa'), APP1, app11Cont(3, 2, 'more-manifest'), DQT, SOF);
  const r = stripStr(data);
  assert.equal(r.error, undefined);
  assert.equal(r.removed, 2);
  assert.equal(r.data, jpeg(APP1, DQT, SOF));
  assert.equal(countStr(data), 2);
});

test('continuation appearing before the first segment is removed', () => {
  const r = stripStr(jpeg(app11Cont(4, 2, 'tail'), app11First(4, 'c2pa'), DQT, SOF));
  assert.equal(r.removed, 2);
  assert.equal(r.data, jpeg(DQT, SOF));
});

test('non-c2pa label JP APP11 and its continuation are kept', () => {
  const xt = app11First(5, 'jpxt');
  const xtc = app11Cont(5, 2, 'xt-more');
  const data = jpeg(xt, app11First(1, 'c2pa'), xtc, DQT, SOF);
  const r = stripStr(data);
  assert.equal(r.error, undefined);
  assert.equal(r.removed, 1);
  assert.equal(r.data, jpeg(xt, xtc, DQT, SOF));
  assert.equal(countStr(data), 1);
});

test('label c2pa with a different UUID is kept', () => {
  const data = jpeg(app11First(2, 'c2pa', OTHER_UUID), DQT, SOF);
  const r = stripStr(data);
  assert.equal(r.error, undefined);
  assert.equal(r.removed, 0);
  assert.equal(r.data, data);
  assert.equal(countStr(data), 0);
});

test('label prefix c2pa.x is kept', () => {
  const data = jpeg(app11First(2, 'c2pa.x'), DQT, SOF);
  const r = stripStr(data);
  assert.equal(r.removed, 0);
  assert.equal(r.data, data);
});

test('APP11 without JP is kept', () => {
  const data = jpeg(seg(0xeb, 'XX' + ch(0).repeat(40)), DQT, SOF);
  const r = stripStr(data);
  assert.equal(r.removed, 0);
  assert.equal(r.data, data);
});

test('truncated JP APP11 header is kept without error', () => {
  const data = jpeg(seg(0xeb, 'JP' + ch(0, 1, 0, 0, 0, 1)), DQT, SOF);
  const r = stripStr(data);
  assert.equal(r.error, undefined);
  assert.equal(r.removed, 0);
  assert.equal(r.data, data);
});

test('no C2PA returns identical bytes', () => {
  const bytes = toBytes(jpeg(APP1, APP13, DQT, SOF));
  const r = strip(bytes);
  assert.equal(r.error, undefined);
  assert.equal(r.removed, 0);
  assert.deepEqual(r.data, bytes);
  assert.equal(count(bytes).n, 0);
});

test('fill bytes before markers', () => {
  const filled = SOI + ch(0xff) + APP1 + ch(0xff, 0xff) + app11First(1, 'c2pa') + DQT + SOF + ch(0xff) + TAIL;
  const r = stripStr(filled);
  assert.equal(r.error, undefined);
  assert.equal(r.removed, 1);
  assert.equal(r.data.slice(-TAIL.length), TAIL);
  assert.equal(countStr(r.data), 0);
  assert.equal(filled.length - r.data.length, app11First(1, 'c2pa').length);
  assert.equal(r.data, SOI + ch(0xff) + APP1 + ch(0xff, 0xff) + DQT + SOF + ch(0xff) + TAIL);
});

test('standalone markers before SOS are skipped', () => {
  const data = SOI + ch(0xff, 1) + app11First(1, 'c2pa') + ch(0xff, 0xd0) + DQT + SOF + TAIL;
  const r = stripStr(data);
  assert.equal(r.error, undefined);
  assert.equal(r.removed, 1);
  assert.equal(r.data, SOI + ch(0xff, 1) + ch(0xff, 0xd0) + DQT + SOF + TAIL);
});

const errorCases = [
  ['no SOI', ch(0xff, 0xd9) + app11First(1, 'c2pa') + TAIL, 'not a JPEG'],
  ['empty', '', 'not a JPEG'],
  ['length overflow', SOI + app11First(1, 'c2pa') + ch(0xff, 0xe1, 1, 0) + 'abc', 'truncated segment'],
  ['length < 2', SOI + ch(0xff, 0xe1, 0, 1) + DQT + SOF + TAIL, 'truncated segment'],
  ['length cut', SOI + app11First(1, 'c2pa') + ch(0xff, 0xe1), 'truncated segment'],
  ['invalid marker', SOI + app11First(1, 'c2pa') + ch(0, 1) + TAIL, 'invalid marker'],
  ['SOS header cut', SOI + app11First(1, 'c2pa') + DQT + ch(0xff, 0xda, 0, 12, 1, 1), 'truncated SOS'],
  ['SOS length < 2', SOI + DQT + ch(0xff, 0xda, 0, 1), 'truncated SOS'],
  ['SOS length missing', SOI + DQT + ch(0xff, 0xda, 0), 'truncated SOS'],
  ['no SOS', SOI + app11First(1, 'c2pa') + DQT + SOF, 'no SOS'],
  ['no SOS (fill at end)', SOI + DQT + ch(0xff, 0xff), 'no SOS'],
  ['EOI before SOS', SOI + app11First(1, 'c2pa') + DQT + EOI + TAIL, 'no image data'],
];

for (const [name, s, pattern] of errorCases) {
  test(`error: ${name}`, () => {
    const bytes = toBytes(s);
    const copy = bytes.slice();
    const r = strip(bytes);
    assert.equal(r.data, undefined);
    assert.ok(r.error && r.error.includes(pattern), r.error);
    assert.deepEqual(bytes, copy);
    const c = count(bytes);
    assert.equal(c.n, undefined);
    assert.ok(c.error);
    const sc = scan(bytes);
    assert.equal(sc.segments, undefined);
    assert.ok(sc.error && sc.error.includes(pattern), sc.error);
  });
}

test('non-Uint8Array input is not a JPEG', () => {
  assert.equal(scan('\xff\xd8').error, 'not a JPEG');
  assert.equal(strip(null).error, 'not a JPEG');
});

test('bytes after SOS are never parsed', () => {
  const fakeAfter = app11First(9, 'c2pa');
  const data = SOI + app11First(1, 'c2pa') + DQT + SOF + SOS + fakeAfter + SCAN + EOI;
  const r = stripStr(data);
  assert.equal(r.removed, 1);
  assert.equal(r.data, SOI + DQT + SOF + SOS + fakeAfter + SCAN + EOI);
});

test('count values', () => {
  assert.equal(countStr(jpeg(DQT, SOF)), 0);
  assert.equal(countStr(jpeg(app11First(1, 'c2pa'), app11Cont(1, 2, 'a'), app11Cont(1, 3, 'b'), SOF)), 3);
  assert.equal(countStr(jpeg(app11First(1, 'c2pa'), app11First(2, 'c2pa'), SOF)), 2);
});
