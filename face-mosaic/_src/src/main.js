// 顔モザイク加工 — メインスレッド
// 写真はすべてこの端末の中で処理する。ネットワーク通信は行わない（CSP で connect-src 'none'）。
import detectWorkerUrl from './detect-worker.js?worker&url';
import heicWorkerUrl from './heic-worker.js?worker&url';
import exportWorkerUrl from './export-worker.js?worker&url';
import { applyMosaic, exportSize, circleFromRect, radiusY, FACE_CIRCLE_SCALE } from './mosaic.js';
import { extractExif, rebuildExif, insertExif } from './exif.js';
import { estimateJpegQuality } from './jpeg-quality.js';
import { t, plural, localizeError } from './i18n.js';
import { Zip, ZipPassThrough } from 'fflate';

// ---------- 定数 ----------
const PREVIEW_MAX = 2048; // プレビュー用コピーの長辺
const DETECT_MAX = 1024; // 検出用コピーの長辺
const SMALL_MAX = 640; // 検出の全体パス用
const MIN_SIZE = 20; // 円の最小直径（正規化座標。縦横どちらの向きでもこれ以上）
const MIN_DRAW = 15; // 手動追加で円を作る最小直径（正規化座標。縦横どちらの向きでもこれ以上）
const NUDGE = 5;
const TAP_SLOP = 6; // 追加モードで「クリック（タップ）」とみなす指の移動量（px）。これを超えたらドラッグで大きさを指定
const DEFAULT_DIAMETER = 0.15; // クリックで追加する円の直径（範囲が無い写真のとき。写真の短辺に対する割合）
const HANDLE_HALF = 26; // リサイズハンドルの当たり判定（中心 ±26px）
const LABEL_H = 32; // 番号ラベルの高さ（px。style.css の .region-chip と揃える）
const LABEL_GAP = 16; // ラベルと円の隙間 = タテ線の長さ（px）
const STAGE_PAD_TOP = 56; // 写真の上の余白（px。style.css の .stage-wrap と揃える）
const IOS_CANVAS_LIMIT = 16777216;
const FORMAT_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const FORMAT_LABEL = { 'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/webp': 'WebP' };
// JPEG 画質: スライダー位置 1〜9 → エンコード画質。10 は「元の画質と同じ」
const QUALITY_STEPS = [0.55, 0.62, 0.68, 0.74, 0.8, 0.85, 0.9, 0.94, 0.98];
const QUALITY_ORIGINAL = 10;
const qualityLabel = (pos) => (pos === QUALITY_ORIGINAL ? t('元の画質と同じ', 'Same as original') : String(pos));

// ---------- 状態（セッション内のみ。どこにも保存しない） ----------
const state = {
  photos: [],
  current: -1,
  selected: null,
  addMode: false,
  compare: false,
  finish: false, // 仕上がり確認（編集用の表示を隠し、編集操作を止める）
  margin: 25,
  block: 24,
  pattern: 'mosaic', // 隠し方: mosaic / blur / black（粗さスライダーの値を各パターンの強さとして流用）
  longSide: 1920,
  format: 'image/jpeg',
  quality: 10, // 画質スライダーの位置（1〜9 = 数字、10 = 元の画質と同じ）
  exif: 'none',
  busy: false,
};
let nextId = 1;

const $ = (id) => document.getElementById(id);
const el = {
  pick: $('pick-photos'), file: $('file-input'), introBody: $('intro-body'),
  messages: $('messages'), alerts: $('alerts'), workspace: $('workspace'),
  stripCount: $('strip-count'), strip: $('strip'), add: $('add-photos'), clear: $('clear-photos'),
  statusLine: $('status-line'), detectStatus: $('detect-status'),
  toggleAdd: $('toggle-add'), del: $('delete-region'), toggleCompare: $('toggle-compare'), toggleFinish: $('toggle-finish'),
  stage: $('stage'), preview: $('preview'), overlay: $('overlay'), chips: $('chips'),
  nudge: $('nudge'), nudgeTitle: $('nudge-title'), howto: $('howto'),
  margin: $('margin'), marginOut: $('margin-out'), block: $('block'), blockOut: $('block-out'),
  patternSeg: $('pattern-seg'), blockField: $('block-field'), blockLabel: $('block-label'), blockNote: $('block-note'),
  sizeSeg: $('size-seg'), outSize: $('out-size'), noUpscale: $('no-upscale'),
  formatSeg: $('format-seg'), webpNote: $('webp-note'), qualityField: $('quality-field'),
  quality: $('quality'), qualityOut: $('quality-out'),
  exportOne: $('export-one'), exportAll: $('export-all'), exportZip: $('export-zip'), exportHint: $('export-hint'),
  bulkDownload: $('bulk-download'), zipResult: $('zip-result'),
  resultsSection: $('results-section'), results: $('results'), dropOverlay: $('drop-overlay'),
};

// ---------- 表示用ユーティリティ ----------
function h(tag, attrs = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'style') Object.assign(n.style, v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null) n.append(c);
  return n;
}

function notify(text, kind = 'info', { timeout = 0 } = {}) {
  const box = kind === 'error' ? el.alerts : el.messages;
  const close = h('button', { type: 'button', class: 'msg-close', 'aria-label': t('このお知らせを閉じる', 'Dismiss this message'), text: '×' });
  const item = h('div', { class: 'msg msg-' + kind }, h('p', { text }), close);
  close.addEventListener('click', () => item.remove());
  box.append(item);
  if (timeout) setTimeout(() => item.remove(), timeout);
  return item;
}

const errText = (err) => localizeError(String((err && err.message) || err || t('不明なエラー', 'Unknown error')));
const baseName = (name) => (name || 'photo').replace(/\.[^.]+$/, '') || 'photo';
const fmtBytes = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
const current = () => state.photos[state.current] || null;

// ---------- 色空間（Display P3 対応ブラウザでは P3 で処理） ----------
const P3_SUPPORTED = (() => {
  try {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d', { colorSpace: 'display-p3' });
    return !!(ctx && ctx.getContextAttributes && ctx.getContextAttributes().colorSpace === 'display-p3');
  } catch { return false; }
})();
const P3_DISPLAY = P3_SUPPORTED && matchMedia('(color-gamut: p3)').matches;
const EXPORT_COLOR_SPACE = P3_SUPPORTED ? 'display-p3' : undefined;
const WEBP_EXPORT = (() => {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    return c.toDataURL('image/webp').startsWith('data:image/webp');
  } catch { return false; }
})();

// ---------- ワーカー ----------
// blob: のブートストラップ経由で起動し、ページの CSP（connect-src 'none'）をワーカーにも継承させる。
function spawnWorker(url) {
  const abs = new URL(url, location.href).href;
  const blob = new Blob([`import ${JSON.stringify(abs)};`], { type: 'text/javascript' });
  const blobUrl = URL.createObjectURL(blob);
  const w = new Worker(blobUrl, { type: 'module' });
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  return w;
}

function rpcWorker(url) {
  let worker = null;
  const pending = new Map();
  let seq = 0;
  const fail = (message) => {
    for (const { reject } of pending.values()) reject(new Error(message));
    pending.clear();
    if (worker) worker.terminate();
    worker = null;
  };
  const get = () => {
    if (worker) return worker;
    worker = spawnWorker(url);
    worker.onmessage = (e) => {
      const p = pending.get(e.data.id);
      if (!p) return;
      pending.delete(e.data.id);
      if (e.data.error) {
        const err = new Error(e.data.error);
        err.name = e.data.name || 'Error';
        p.reject(err);
      } else p.resolve(e.data);
    };
    worker.onerror = (e) => { e.preventDefault(); fail(t('処理用のワーカーを起動できませんでした', 'Could not start the processing worker') + (e.message ? t('（' + e.message + '）', ' (' + e.message + ')') : '')); };
    return worker;
  };
  return {
    call(msg, transfer = []) {
      const id = ++seq;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        get().postMessage({ ...msg, id }, transfer);
      });
    },
  };
}

const heicWorker = rpcWorker(heicWorkerUrl);
const exportWorker = rpcWorker(exportWorkerUrl);

// 顔検出ワーカー（1 枚ずつ順番に処理）
const detector = (() => {
  let worker = null;
  let readyPromise = null;
  const pending = new Map();
  let seq = 0;
  const reset = (message) => {
    for (const p of pending.values()) p.reject(new Error(message));
    pending.clear();
    if (worker) worker.terminate();
    worker = null;
    readyPromise = null;
  };
  const start = () => {
    if (readyPromise) return readyPromise;
    readyPromise = new Promise((resolve, reject) => {
      worker = spawnWorker(detectWorkerUrl);
      worker.onmessage = (e) => {
        const m = e.data;
        if (m.type === 'ready') resolve();
        else if (m.type === 'init-error') { reject(new Error(m.message)); reset(t('顔検出の準備に失敗しました：', 'Failed to prepare face detection: ') + m.message); }
        else if (m.type === 'result' || m.type === 'error') {
          const p = pending.get(m.id);
          if (!p) return;
          pending.delete(m.id);
          if (m.type === 'result') p.resolve(m.boxes); else p.reject(new Error(m.message));
        }
      };
      worker.onerror = (e) => {
        e.preventDefault();
        const msg = t('顔検出の準備に失敗しました', 'Failed to prepare face detection') + (e.message ? t('（' + e.message + '）', ' (' + e.message + ')') : '');
        reject(new Error(msg));
        reset(msg);
      };
      worker.postMessage({ type: 'warmup' });
    });
    readyPromise.catch(() => {});
    return readyPromise;
  };
  let chain = Promise.resolve();
  return {
    warmup: start,
    detect(image, small) {
      const run = async () => {
        await start();
        const id = ++seq;
        return new Promise((resolve, reject) => {
          pending.set(id, { resolve, reject });
          worker.postMessage({ type: 'detect', id, image, small }, [image, small]);
        });
      };
      const p = chain.then(run, run);
      chain = p.catch(() => {});
      return p;
    },
  };
})();

// ---------- 読み込み ----------
const HEIC_EXT = /\.(heic|heif|hif)$/i;
const isHeicName = (f) => HEIC_EXT.test(f.name || '') || /image\/hei[cf]/i.test(f.type || '');
const isImageFile = (f) => (f.type && f.type.startsWith('image/')) || HEIC_EXT.test(f.name || '');

async function looksLikeHeif(file) {
  try {
    const b = new Uint8Array(await file.slice(0, 32).arrayBuffer());
    const s = String.fromCharCode(...b.subarray(4, 12));
    if (!s.startsWith('ftyp')) return false;
    const brands = String.fromCharCode(...b.subarray(8, 32));
    return /heic|heix|hevc|heim|heis|mif1|msf1|avif/.test(brands);
  } catch { return false; }
}

async function decodeNative(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // 通常の読み込みにフォールバック（<img> は EXIF の向きを反映する）
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return await createImageBitmap(img);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

async function decodeHeic(file) {
  const buffer = await file.arrayBuffer();
  const r = await heicWorker.call({ buffer }, [buffer]);
  const img = new ImageData(new Uint8ClampedArray(r.data.buffer), r.width, r.height);
  return createImageBitmap(img);
}

async function resizeBitmap(src, maxSide, allowUpscale = false) {
  const s = allowUpscale ? maxSide / Math.max(src.width, src.height) : Math.min(1, maxSide / Math.max(src.width, src.height));
  if (s === 1) return createImageBitmap(src);
  return createImageBitmap(src, {
    resizeWidth: Math.max(1, Math.round(src.width * s)),
    resizeHeight: Math.max(1, Math.round(src.height * s)),
    resizeQuality: 'high',
  });
}

function largeImageMessage(err) {
  const m = errText(err);
  if (/memory|allocation|too large|exceed|RangeError/i.test(m) || (err && err.name === 'RangeError')) {
    return t('画像が大きすぎます。端末のメモリが足りない可能性があります。写真を小さくしてから、もう一度お試しください。', 'The image is too large. Your device may be running out of memory. Please make the photo smaller and try again.');
  }
  return m;
}

async function loadPhoto(file) {
  let full = null;
  let native = true;
  try {
    full = await decodeNative(file);
  } catch (e) {
    if (isHeicName(file) || (await looksLikeHeif(file))) {
      native = false;
      full = await decodeHeic(file);
    } else {
      throw new Error(t('この形式の画像は読み込めませんでした（' + largeImageMessage(e) + '）', 'This image format could not be read (' + largeImageMessage(e) + ')'));
    }
  }
  const photo = {
    id: nextId++,
    file,
    name: file.name || t('貼り付けた画像.png', 'pasted-image.png'),
    width: full.width,
    height: full.height,
    native,
    full: null, // HEIC（WASM デコード）のときだけ元解像度を保持。それ以外は書き出し時に読み直す
    preview: await resizeBitmap(full, PREVIEW_MAX),
    thumb: null,
    regions: [],
    detect: 'pending',
    detectError: '',
    result: null,
    exportError: '',
  };
  const det = await resizeBitmap(full, DETECT_MAX);
  const small = await resizeBitmap(det, SMALL_MAX, true); // 小さい写真は拡大して小さな顔も拾う
  if (native) full.close(); else photo.full = full;
  photo.thumb = makeThumb(photo.preview);
  photo._detectInput = { det, small };
  return photo;
}

function makeThumb(bitmap) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const s = Math.max(128 / bitmap.width, 128 / bitmap.height);
  const w = bitmap.width * s, hh = bitmap.height * s;
  ctx.drawImage(bitmap, (128 - w) / 2, (128 - hh) / 2, w, hh);
  c.className = 'thumb-img';
  c.setAttribute('aria-hidden', 'true');
  return c;
}

async function addFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  detector.warmup();
  const images = files.filter(isImageFile);
  const others = files.filter((f) => !isImageFile(f));
  if (others.length) {
    notify(t(`画像ではないファイルが ${others.length} 件あったため、読み込みませんでした（${others.map((f) => f.name || '名前なし').slice(0, 5).join('、')}${others.length > 5 ? ' ほか' : ''}）。`,
    `${others.length} ${others.length === 1 ? 'file was' : 'files were'} skipped because ${others.length === 1 ? 'it is' : 'they are'} not an image (${others.map((f) => f.name || 'untitled').slice(0, 5).join(', ')}${others.length > 5 ? ', and more' : ''}).`), 'warn');
  }
  if (!images.length) return;
  const loading = notify(t(`写真を読み込んでいます…（${images.length} 枚）`, `Loading photos… (${images.length})`), 'info');
  const failed = [];
  let firstNew = -1;
  for (const f of images) {
    try {
      const photo = await loadPhoto(f);
      state.photos.push(photo);
      if (firstNew < 0) firstNew = state.photos.length - 1;
      if (photo.width * photo.height > IOS_CANVAS_LIMIT) photo.big = true;
      if (state.current < 0) selectPhoto(state.photos.length - 1);
      else renderAll();
      runDetect(photo);
    } catch (e) {
      console.error(e);
      failed.push(t(`${f.name || '名前なし'}（${largeImageMessage(e)}）`, `${f.name || 'untitled'} (${largeImageMessage(e)})`));
    }
  }
  loading.remove();
  if (failed.length) notify(t('読み込めなかった写真があります：' + failed.join('、'), 'Some photos could not be loaded: ' + failed.join(', ')), 'error');
  if (firstNew >= 0 && firstNew !== state.current) selectPhoto(firstNew);
  renderAll();
}

// ---------- 顔検出 ----------
async function runDetect(photo, redo = false) {
  photo.detect = 'pending';
  photo.detectError = '';
  renderAll();
  try {
    let input = photo._detectInput;
    photo._detectInput = null;
    if (!input || redo) {
      const src = await getFullBitmap(photo);
      const det = await resizeBitmap(src, DETECT_MAX);
      if (src !== photo.full) src.close();
      input = { det, small: await resizeBitmap(det, SMALL_MAX, true) };
    }
    const boxes = await detector.detect(input.det, input.small);
    if (!state.photos.includes(photo)) return;
    const manual = photo.regions.filter((r) => r.source === 'manual');
    const aspect = photo.width / photo.height;
    const auto = boxes.map((b) => ({ id: nextId++, source: 'auto', ...circleFromRect(b, aspect, FACE_CIRCLE_SCALE) }));
    photo.regions = [...auto, ...manual];
    photo.detect = 'done';
    if (current() === photo && state.selected && !photo.regions.some((r) => r.id === state.selected)) state.selected = null;
    invalidate(photo);
  } catch (e) {
    console.error(e);
    if (!state.photos.includes(photo)) return;
    photo.detect = 'error';
    photo.detectError = errText(e);
  }
  renderAll();
}

async function getFullBitmap(photo) {
  if (photo.full) return photo.full;
  return decodeNative(photo.file);
}

// ---------- 写真の切り替え・削除 ----------
function selectPhoto(i) {
  state.current = i;
  state.selected = null;
  state.addMode = false;
  state.compare = false;
  state.finish = false;
  renderAll();
}

function removePhoto(i) {
  const p = state.photos[i];
  if (!p) return;
  disposePhoto(p);
  clearZip();
  state.photos.splice(i, 1);
  if (!state.photos.length) state.current = -1;
  else if (i < state.current) state.current--;
  else if (i === state.current) {
    state.current = Math.min(i, state.photos.length - 1);
    state.selected = null; state.addMode = false; state.compare = false; state.finish = false;
  }
  renderAll();
}

function disposePhoto(p) {
  try { p.preview && p.preview.close(); } catch {}
  try { p.full && p.full.close(); } catch {}
  if (p._detectInput) { try { p._detectInput.det.close(); p._detectInput.small.close(); } catch {} }
  if (p.result) URL.revokeObjectURL(p.result.url);
  p.result = null;
}

function clearPhotos() {
  for (const p of state.photos) disposePhoto(p);
  clearZip();
  state.photos = [];
  state.current = -1;
  state.selected = null; state.addMode = false; state.compare = false; state.finish = false;
  renderAll();
}

// ---------- 書き出し画像の無効化 ----------
// 作成済みの画像が変わると、それをまとめた ZIP も古くなるので消す
function invalidate(photo) {
  if (photo.result) { URL.revokeObjectURL(photo.result.url); photo.result = null; }
  photo.exportError = '';
  clearZip();
}
function invalidateAll() { for (const p of state.photos) invalidate(p); }

// ---------- 描画 ----------
let rafPending = false;
function scheduleRender() {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => { rafPending = false; renderStage(); renderSide(); });
}

function renderAll() {
  const has = state.photos.length > 0;
  el.workspace.hidden = !has;
  el.introBody.classList.toggle('compact', has);
  renderStrip();
  renderStage();
  renderSide();
  renderResults();
}

function renderStrip() {
  el.stripCount.textContent = t(`写真 ${state.photos.length} 枚`, plural(state.photos.length, 'photo'));
  el.strip.replaceChildren(...state.photos.map((p, i) => {
    let badge;
    if (p.detect === 'pending') badge = h('span', { class: 'badge badge-busy', text: t('検出中', 'Detecting') });
    else if (p.detect === 'error') badge = h('span', { class: 'badge badge-error', text: t('検出失敗', 'Detection failed') });
    else badge = h('span', { class: 'badge', text: t(`範囲 ${p.regions.length} 件`, plural(p.regions.length, 'area')) });
    const pick = h('button', {
      type: 'button', class: 'thumb', 'aria-current': i === state.current ? 'true' : null,
      'aria-label': t(`写真 ${i + 1}：${p.name}（${badge.textContent}）を表示`, `Show photo ${i + 1}: ${p.name} (${badge.textContent})`),
      onclick: () => selectPhoto(i),
    }, p.thumb, badge);
    const rm = h('button', { type: 'button', class: 'thumb-remove', 'aria-label': t(`写真 ${i + 1}：${p.name} を外す`, `Remove photo ${i + 1}: ${p.name}`), text: '×', onclick: () => removePhoto(i) });
    return h('li', { class: 'strip-item' }, pick, rm);
  }));
}

function previewBlock(photo) {
  const out = exportSize(photo.width, photo.height, state.longSide);
  return Math.max(1, state.block * (photo.preview.width / out.width));
}

// 粗さスライダーの表示。パターンごとに意味が変わる（黒塗りでは使わない）
function blockSetting() {
  const level = `${(state.block - 8) / 4 + 1} / 15`; // 8〜64（4刻み）→ 1〜15
  switch (state.pattern) {
    case 'blur': return { label: t('ぼかしの強さ', 'Blur strength'), value: level, note: t('数字が大きいほど強くぼかし、顔が分かりにくくなります（全写真共通）', 'Higher numbers blur more strongly, making faces harder to recognize (applies to all photos)'), off: false };
    case 'black': return { label: t('モザイクの粗さ', 'Mosaic coarseness'), value: '—', note: t('黒塗りでは使いません（円の内側をすべて黒で塗ります）', 'Not used for black fill (the whole inside of the circle is filled with black)'), off: true };
    default: return { label: t('モザイクの粗さ', 'Mosaic coarseness'), value: state.block + 'px', note: t('数字が大きいほど粗く、顔が分かりにくくなります（全写真共通）', 'Higher numbers make the mosaic coarser and faces harder to recognize (applies to all photos)'), off: false };
  }
}

let previewCtx = null;
function renderStage() {
  const p = current();
  if (!p) { el.overlay.replaceChildren(); return; }
  const c = el.preview;
  if (c.width !== p.preview.width || c.height !== p.preview.height || !previewCtx) {
    c.width = p.preview.width;
    c.height = p.preview.height;
    const opts = { willReadFrequently: true };
    if (P3_DISPLAY) opts.colorSpace = 'display-p3';
    previewCtx = c.getContext('2d', opts);
  }
  el.stage.style.aspectRatio = `${p.preview.width} / ${p.preview.height}`;
  el.stage.style.setProperty('--ar', String(p.preview.width / p.preview.height));
  previewCtx.drawImage(p.preview, 0, 0);
  if (!state.compare) applyMosaic(previewCtx, c.width, c.height, p.regions, state.margin, previewBlock(p), state.pattern, state.block);
  c.setAttribute('aria-label', state.compare ? t(`元の写真：${p.name}`, `Original photo: ${p.name}`)
    : state.finish ? t(`仕上がりの確認：${p.name}（範囲 ${p.regions.length} 件）`, `Final result: ${p.name} (${plural(p.regions.length, 'area')})`)
    : t(`モザイクのプレビュー：${p.name}（範囲 ${p.regions.length} 件）`, `Mosaic preview: ${p.name} (${plural(p.regions.length, 'area')})`));
  renderOverlay(p);
}

// 範囲マーカー: 横長の番号ラベル ─ タテ線 ─ 円 ─ 円の最下点の丸い点（リサイズハンドル）
function renderOverlay(p) {
  el.overlay.classList.toggle('adding', state.addMode);
  el.overlay.classList.toggle('comparing', state.compare);
  el.overlay.classList.toggle('finishing', state.finish);
  const aspect = aspectOf(p);
  const overlayH = el.overlay.clientHeight || 1;
  const nodes = [];
  const pct = (v) => v / 10 + '%';
  if (!state.compare && !state.finish) {
    p.regions.forEach((r, i) => {
      const sel = r.id === state.selected;
      const ry = radiusY(r.r, aspect);
      const cls = (sel ? ' selected' : '') + (r.source === 'manual' ? ' manual' : '');
      const top = r.cy - ry; // 円の上端（正規化座標）
      nodes.push(h('div', {
        class: 'region' + cls, 'data-id': r.id, 'data-part': 'circle',
        style: { left: pct(r.cx - r.r), top: pct(top), width: pct(2 * r.r), height: pct(2 * ry) },
      }));
      // ラベルは円の真上に LABEL_GAP 離して置く。写真の上の余白にも収まらないときだけ、写真の上端に寄せて線を省く
      const topPx = (top / 1000) * overlayH;
      const pinned = topPx - LABEL_GAP - LABEL_H < -STAGE_PAD_TOP + 4;
      if (!pinned) {
        nodes.push(h('span', {
          class: 'region-stem' + cls, 'aria-hidden': 'true',
          style: { left: pct(r.cx), top: `calc(${pct(top)} - ${LABEL_GAP}px)`, height: LABEL_GAP + 'px' },
        }));
      }
      nodes.push(h('span', {
        class: 'region-chip' + cls, 'data-id': r.id, 'data-part': 'chip', text: String(i + 1),
        style: { left: pct(r.cx), top: pinned ? `${-STAGE_PAD_TOP + 4}px` : `calc(${pct(top)} - ${LABEL_GAP + LABEL_H}px)` },
      }));
      nodes.push(h('span', {
        class: 'region-handle' + cls, 'data-id': r.id, 'data-part': 'handle', 'aria-hidden': 'true',
        style: { left: pct(r.cx), top: pct(r.cy + ry) },
      }));
    });
  }
  if (drag && drag.mode === 'draw' && drag.circle) {
    const c = drag.circle;
    const ry = radiusY(c.r, aspect);
    nodes.push(h('div', { class: 'region drawing', style: { left: pct(c.cx - c.r), top: pct(c.cy - ry), width: pct(2 * c.r), height: pct(2 * ry) } }));
  }
  el.overlay.replaceChildren(...nodes);
}

function renderSide() {
  const p = current();
  if (!p) return;
  const i = state.current;
  const sel = p.regions.find((r) => r.id === state.selected) || null;
  const selIndex = sel ? p.regions.indexOf(sel) + 1 : 0;

  // ステータス
  const parts = [t(`写真 ${i + 1}/${state.photos.length}`, `Photo ${i + 1}/${state.photos.length}`), p.name, t(`モザイク範囲 ${p.regions.length} 件`, plural(p.regions.length, 'mosaic area')), t(`元画像 ${p.width}×${p.height} px`, `Original ${p.width}×${p.height} px`)];
  if (sel) parts.push(t(`選択中：${selIndex}番（${sel.source === 'auto' ? '自動検出' : '手動追加'}）`, `Selected: #${selIndex} (${sel.source === 'auto' ? 'auto-detected' : 'added manually'})`));
  el.statusLine.replaceChildren(...parts.map((s) => h('span', { text: s })));

  // 検出の状態
  const ds = el.detectStatus;
  if (p.detect === 'pending') ds.replaceChildren(h('p', { class: 'detecting' }, h('span', { class: 'spinner', 'aria-hidden': 'true' }), t('検出中…', 'Detecting…')));
  else if (p.detect === 'error') {
    ds.replaceChildren(h('div', { class: 'detect-error' },
      h('p', { text: t(`顔の検出に失敗しました（${p.detectError}）。「もう一度検出」を押すか、写真の下の「範囲を追加」から手動で囲んでください。`, `Face detection failed (${p.detectError}). Press “Detect again”, or mark faces manually with “Add area” below the photo.`) }),
      h('button', { type: 'button', class: 'btn', text: t('もう一度検出', 'Detect again'), onclick: () => runDetect(p, true) })));
  } else {
    const autoN = p.regions.filter((r) => r.source === 'auto').length;
    ds.replaceChildren(h('p', { text: autoN === 0 ? t('顔は検出されませんでした。写真の下の「範囲を追加」から手動で囲えます。', 'No faces were detected. You can mark them manually with “Add area” below the photo.') : t(`顔を ${autoN} 件検出しました。`, `Detected ${plural(autoN, 'face')}.`) }));
  }

  // ツールバー
  el.toggleAdd.setAttribute('aria-pressed', String(state.addMode));
  el.toggleAdd.textContent = state.addMode ? t('範囲の追加をやめる', 'Stop adding areas') : t('範囲を追加', 'Add area');
  el.toggleAdd.disabled = state.compare || state.finish;
  el.del.disabled = !sel || state.compare || state.finish;
  el.toggleCompare.setAttribute('aria-pressed', String(state.compare));
  el.toggleCompare.textContent = state.compare ? t('モザイク表示に戻す', 'Back to mosaic view') : t('元の写真と比べる', 'Compare with original');
  el.toggleFinish.setAttribute('aria-pressed', String(state.finish));
  el.toggleFinish.textContent = state.finish ? t('編集表示に戻す', 'Back to editing') : t('仕上がりを確認', 'Preview result');
  el.overlay.setAttribute('aria-label', state.addMode ? t('写真をクリックするとその位置に範囲を追加、ドラッグすると大きさを決めて追加', 'Click the photo to add an area there, or drag to add one of a chosen size')
    : state.finish ? t('仕上がりの確認中（編集はできません）', 'Previewing the result (editing is disabled)') : t('モザイク範囲', 'Mosaic areas'));

  // 操作の案内（編集メニューのすぐ下）
  const tip = (mark, markCls, text) => h('li', {}, h('span', { class: 'howto-mark' + markCls, 'aria-hidden': 'true', text: mark }), h('span', { text }));
  if (state.compare || state.finish) el.howto.replaceChildren();
  else if (state.addMode) {
    el.howto.replaceChildren(
      tip(t('タップ', 'Tap'), ' add', t('写真をクリック（タップ）すると、その位置に範囲を追加', 'Click (tap) the photo to add an area at that spot')),
      tip(t('ドラッグ', 'Drag'), ' add', t('写真の上をドラッグすると、大きさを決めて追加', 'Drag across the photo to add an area of a chosen size')));
  } else if (p.regions.length) {
    el.howto.replaceChildren(
      tip('1', '', t('番号ラベルを押したままドラッグすると、範囲を移動', 'Drag a number label to move its area')),
      tip('', ' dot', t('円の下の丸い点をつまんでドラッグすると、大きさを変更', 'Drag the round dot below a circle to resize it')));
  } else el.howto.replaceChildren();

  // 範囲チップ一覧
  el.chips.replaceChildren(...p.regions.map((r, k) => h('button', {
    type: 'button', class: 'chip' + (r.source === 'manual' ? ' manual' : ''), 'aria-pressed': String(r.id === state.selected && !state.finish), disabled: state.finish,
    'aria-label': t(`${k + 1}番の範囲（${r.source === 'auto' ? '自動検出' : '手動追加'}）を選択`, `Select area #${k + 1} (${r.source === 'auto' ? 'auto-detected' : 'added manually'})`),
    onclick: () => { state.selected = r.id === state.selected ? null : r.id; state.compare = false; scheduleRender(); },
  }, h('span', { class: 'chip-num', text: String(k + 1) }), r.source === 'auto' ? t('自動', 'Auto') : t('手動', 'Manual'))));

  // 微調整
  el.nudge.hidden = !sel || state.compare || state.finish;
  if (sel) el.nudgeTitle.textContent = t(`${selIndex}番の範囲を微調整`, `Fine-tune area #${selIndex}`);

  // 設定表示
  el.marginOut.textContent = state.margin + '%';
  const bs = blockSetting();
  el.blockLabel.textContent = bs.label;
  el.blockOut.textContent = bs.value;
  el.blockNote.textContent = bs.note;
  el.block.disabled = bs.off;
  el.block.setAttribute('aria-valuetext', bs.value);
  el.blockField.classList.toggle('is-off', bs.off);
  for (const b of el.patternSeg.querySelectorAll('[data-pattern]')) b.setAttribute('aria-pressed', String(b.dataset.pattern === state.pattern));
  const qLabel = qualityLabel(state.quality);
  el.qualityOut.textContent = qLabel;
  el.quality.setAttribute('aria-valuetext', qLabel);
  for (const b of el.sizeSeg.querySelectorAll('[data-size]')) b.setAttribute('aria-pressed', String(Number(b.dataset.size) === state.longSide));
  for (const b of el.formatSeg.querySelectorAll('[data-format]')) b.setAttribute('aria-pressed', String(b.dataset.format === state.format));
  el.qualityField.hidden = state.format !== 'image/jpeg';
  el.webpNote.hidden = !(state.format === 'image/webp' && !WEBP_EXPORT);

  // 出力寸法
  const out = exportSize(p.width, p.height, state.longSide);
  el.outSize.textContent = t(`この写真の書き出しサイズ：${out.width} × ${out.height} px`, `Output size for this photo: ${out.width} × ${out.height} px`);
  el.noUpscale.hidden = !out.upscaleBlocked;

  // 書き出しボタン
  const can = p.regions.length > 0;
  el.exportOne.textContent = p.result ? t('この写真のモザイク画像を作り直す', 'Recreate the mosaic image for this photo') : t('この写真のモザイク画像を作成', 'Create the mosaic image for this photo');
  el.exportOne.disabled = !can || state.busy;
  const targets = state.photos.filter((x) => x.regions.length > 0).length;
  el.exportAll.hidden = state.photos.length < 2;
  el.exportAll.textContent = t(`すべての写真をまとめて作成（範囲のある ${targets} 枚）`, `Create all at once (${plural(targets, 'photo')} with areas)`);
  el.exportAll.disabled = targets === 0 || state.busy;
  el.exportHint.textContent = state.busy ? t('作成しています…', 'Creating…') : can ? '' : t('モザイク範囲が1件以上ある写真だけ作成できます。', 'Only photos with at least one mosaic area can be created.');
}

function renderResults() {
  const done = state.photos.filter((p) => p.result || p.exportError);
  el.resultsSection.hidden = done.length === 0;
  // 一括ダウンロード：作成済みの画像が 2 枚以上あるときだけ出す
  const made = done.filter((p) => p.result).length;
  el.bulkDownload.hidden = made < 2;
  el.exportZip.textContent = t(`一括ダウンロード（ZIP・作成した画像 ${made} 枚）`, `Download all (ZIP, ${plural(made, 'image')})`);
  el.exportZip.disabled = state.busy;
  el.results.replaceChildren(...done.map((p) => {
    if (!p.result) {
      return h('li', { class: 'result result-error' }, h('p', { text: t(`${p.name}：作成に失敗しました（${p.exportError}）`, `${p.name}: could not be created (${p.exportError})`) }));
    }
    const r = p.result;
    const actions = [h('a', { class: 'btn btn-primary', href: r.url, download: r.filename, text: t('ダウンロード', 'Download') })];
    if (r.shareable) {
      actions.push(h('button', { type: 'button', class: 'btn', text: t('共有', 'Share'), onclick: () => shareResult(r) }));
    }
    return h('li', { class: 'result' },
      h('img', { src: r.url, alt: t(`${p.name} のモザイク画像`, `Mosaic image of ${p.name}`), width: r.width, height: r.height, loading: 'lazy', decoding: 'async' }),
      h('div', { class: 'result-body' },
        h('p', { class: 'result-name', text: r.filename }),
        h('p', { class: 'note', text: t(`${r.width} × ${r.height} px・${FORMAT_LABEL[r.type] || r.type}・${fmtBytes(r.blob.size)}・撮影情報：${r.exifNote}`, `${r.width} × ${r.height} px · ${FORMAT_LABEL[r.type] || r.type} · ${fmtBytes(r.blob.size)} · EXIF: ${r.exifNote}`) }),
        r.warning ? h('p', { class: 'note warn', text: r.warning }) : null,
        h('div', { class: 'result-actions' }, actions)));
  }));
}

async function shareResult(r) {
  try {
    await navigator.share({ files: [r.file], title: r.filename });
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    notify(t('共有できませんでした。「ダウンロード」を使うか、画像を長押し（パソコンでは右クリック）して保存してください。', 'Could not share. Use “Download”, or long-press the image (right-click on a computer) to save it.'), 'warn', { timeout: 8000 });
  }
}

// ---------- 範囲の操作（ポインター） ----------
let drag = null;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// 画像の幅 / 高さ（オーバーレイ・プレビューと同じ比率）
const aspectOf = (p) => p.preview.width / p.preview.height;
// 半径（幅の千分率）の範囲: 直径が縦横どちらの向きでも MIN_SIZE 以上、最大は長辺の 2 倍の直径まで
const minRadius = (aspect) => (MIN_SIZE / 2) * Math.max(1, 1 / aspect);
const maxRadius = (aspect) => 1000 * Math.max(1, 1 / aspect);
const clampRadius = (r, aspect) => clamp(r, minRadius(aspect), maxRadius(aspect));

// クリックで追加する円の半径: この写真の既存の範囲の平均（画像ピクセル上の大きさ）。範囲が無ければ短辺の DEFAULT_DIAMETER
function defaultRadius(p) {
  const aspect = aspectOf(p);
  const r = p.regions.length
    ? p.regions.reduce((sum, x) => sum + x.r, 0) / p.regions.length
    : (DEFAULT_DIAMETER * 1000 * Math.min(1, 1 / aspect)) / 2;
  return clampRadius(r, aspect);
}

function toNorm(e) {
  const rect = el.overlay.getBoundingClientRect();
  return { x: ((e.clientX - rect.left) / rect.width) * 1000, y: ((e.clientY - rect.top) / rect.height) * 1000, rect };
}

el.overlay.addEventListener('pointerdown', (e) => {
  const p = current();
  if (!p || state.compare || state.finish || drag) return;
  if (e.button !== undefined && e.button !== 0) return;
  const pt = toNorm(e);
  const sel = p.regions.find((r) => r.id === state.selected);

  // 1) 円の最下点の丸い点（リサイズハンドル）。選択中の範囲は点の中心 ±26px でも反応させる
  const hit = e.target.closest('[data-id]');
  const hitRegion = hit && p.regions.find((r) => r.id === Number(hit.dataset.id));
  const startResize = (region) => {
    state.selected = region.id;
    drag = { mode: 'resize', region, start: pt, orig: { ...region }, pointerId: e.pointerId };
  };
  if (hitRegion && hit.dataset.part === 'handle') startResize(hitRegion);
  if (!drag && sel) {
    const cx = pt.rect.left + (sel.cx / 1000) * pt.rect.width;
    const cy = pt.rect.top + ((sel.cy + radiusY(sel.r, aspectOf(p))) / 1000) * pt.rect.height;
    if (Math.abs(e.clientX - cx) <= HANDLE_HALF && Math.abs(e.clientY - cy) <= HANDLE_HALF) startResize(sel);
  }
  // 2) 番号ラベル／円の内側 → 移動
  if (!drag && hitRegion) {
    state.selected = hitRegion.id;
    drag = { mode: 'move', region: hitRegion, start: pt, orig: { ...hitRegion }, pointerId: e.pointerId, moved: false };
  }
  // 3) 追加モード → 新しい範囲を描く
  if (!drag && state.addMode) {
    drag = { mode: 'draw', start: pt, circle: null, pointerId: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false };
  }
  if (!drag) {
    if (state.selected) { state.selected = null; scheduleRender(); }
    return;
  }
  e.preventDefault();
  el.overlay.setPointerCapture(e.pointerId);
  scheduleRender();
});

el.overlay.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.pointerId) return;
  e.preventDefault();
  const pt = toNorm(e);
  const dx = pt.x - drag.start.x;
  const dy = pt.y - drag.start.y;
  const aspect = aspectOf(current());
  if (drag.mode === 'move') {
    const r = drag.region, o = drag.orig;
    r.cx = clamp(o.cx + dx, 0, 1000);
    r.cy = clamp(o.cy + dy, 0, 1000);
    if (Math.abs(dx) + Math.abs(dy) > 0.5) drag.moved = true;
  } else if (drag.mode === 'resize') {
    // 最下点がポインターの縦位置に付いていくよう半径を変える（縦の移動量を幅の千分率に換算）
    const r = drag.region, o = drag.orig;
    r.r = clampRadius(o.r + dy / aspect, aspect);
    drag.moved = true;
  } else if (drag.mode === 'draw') {
    // 少し動いただけ（タップのぶれ）はクリック扱い。TAP_SLOP を超えたらドラッグで大きさを指定する
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) <= TAP_SLOP) return;
    drag.moved = true;
    // ドラッグした矩形に内接する円: 中心は矩形の中心、直径は矩形の長辺（画像ピクセル上）
    const x1 = clamp(Math.min(drag.start.x, pt.x), 0, 1000);
    const y1 = clamp(Math.min(drag.start.y, pt.y), 0, 1000);
    const x2 = clamp(Math.max(drag.start.x, pt.x), 0, 1000);
    const y2 = clamp(Math.max(drag.start.y, pt.y), 0, 1000);
    drag.circle = circleFromRect({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 }, aspect);
  }
  scheduleRender();
});

function endDrag(e) {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const p = current();
  const d = drag;
  drag = null;
  try { el.overlay.releasePointerCapture(e.pointerId); } catch {}
  if (!p) return;
  if (d.mode === 'draw') {
    const aspect = aspectOf(p);
    // クリック（タップ）だけなら、その位置に既定の大きさの円を追加する
    const c = d.moved ? d.circle : { cx: clamp(d.start.x, 0, 1000), cy: clamp(d.start.y, 0, 1000), r: defaultRadius(p) };
    const bigEnough = !d.moved || (2 * c.r >= MIN_DRAW && 2 * radiusY(c.r, aspect) >= MIN_DRAW); // クリック追加の円は clampRadius 済み
    if (c && bigEnough && e.type !== 'pointercancel') {
      const region = { id: nextId++, source: 'manual', cx: c.cx, cy: c.cy, r: Math.min(c.r, maxRadius(aspect)) };
      p.regions.push(region);
      state.selected = region.id;
      invalidate(p);
    }
  } else if (d.moved) {
    invalidate(p);
  }
  renderAll();
}
el.overlay.addEventListener('pointerup', endDrag);
el.overlay.addEventListener('pointercancel', endDrag);

// ---------- ボタン類 ----------
el.pick.addEventListener('click', () => { detector.warmup(); el.file.click(); });
el.add.addEventListener('click', () => el.file.click());
el.file.addEventListener('change', () => {
  const files = Array.from(el.file.files || []);
  el.file.value = '';
  addFiles(files);
});
el.clear.addEventListener('click', clearPhotos);

el.toggleAdd.addEventListener('click', () => {
  if (state.finish) return;
  state.addMode = !state.addMode;
  if (state.addMode) state.compare = false;
  scheduleRender();
});
el.toggleCompare.addEventListener('click', () => {
  state.compare = !state.compare;
  if (state.compare) { state.addMode = false; state.finish = false; }
  scheduleRender();
});
// 仕上がりを確認: モザイクだけを残し、番号ラベル・タテ線・円・丸い点を隠す。確認中は編集操作を受け付けない
el.toggleFinish.addEventListener('click', () => {
  state.finish = !state.finish;
  if (state.finish) { state.addMode = false; state.compare = false; }
  scheduleRender();
});
el.del.addEventListener('click', () => {
  const p = current();
  if (!p || !state.selected || state.finish) return;
  p.regions = p.regions.filter((r) => r.id !== state.selected);
  state.selected = null;
  invalidate(p);
  renderAll();
});

el.nudge.addEventListener('click', (e) => {
  const b = e.target.closest('[data-nudge]');
  const p = current();
  const r = p && p.regions.find((x) => x.id === state.selected);
  if (!b || !r || state.finish) return;
  const aspect = aspectOf(p);
  // 移動は円の中心、大きさは半径に作用する（大きさは 1 回で直径が NUDGE 変わる）
  switch (b.dataset.nudge) {
    case 'left': r.cx = clamp(r.cx - NUDGE, 0, 1000); break;
    case 'right': r.cx = clamp(r.cx + NUDGE, 0, 1000); break;
    case 'up': r.cy = clamp(r.cy - NUDGE, 0, 1000); break;
    case 'down': r.cy = clamp(r.cy + NUDGE, 0, 1000); break;
    case 'bigger': r.r = clampRadius(r.r + NUDGE / 2, aspect); break;
    case 'smaller': r.r = clampRadius(r.r - NUDGE / 2, aspect); break;
  }
  invalidate(p);
  renderAll();
});

// 設定（全写真共通）。変更したら全写真の作成済み画像をクリア
function settingChanged() { invalidateAll(); renderAll(); }
el.margin.addEventListener('input', () => { state.margin = Number(el.margin.value); settingChanged(); });
el.block.addEventListener('input', () => { state.block = Number(el.block.value); settingChanged(); });
el.patternSeg.addEventListener('click', (e) => {
  const b = e.target.closest('[data-pattern]');
  if (!b || b.dataset.pattern === state.pattern) return;
  state.pattern = b.dataset.pattern;
  settingChanged();
});
el.quality.addEventListener('input', () => { state.quality = Number(el.quality.value); settingChanged(); });
el.sizeSeg.addEventListener('click', (e) => {
  const b = e.target.closest('[data-size]');
  if (!b || Number(b.dataset.size) === state.longSide) return;
  state.longSide = Number(b.dataset.size);
  settingChanged();
});
el.formatSeg.addEventListener('click', (e) => {
  const b = e.target.closest('[data-format]');
  if (!b || b.dataset.format === state.format) return;
  state.format = b.dataset.format;
  settingChanged();
});
for (const r of document.querySelectorAll('input[name="exif"]')) {
  r.addEventListener('change', () => { if (r.checked) { state.exif = r.value; settingChanged(); } });
}

// ---------- 書き出し ----------


// 元が JPEG なら量子化テーブルから推定した画質、推定できない・JPEG 以外なら 1.0
async function originalQuality(photo) {
  if (photo.srcQuality === undefined) {
    let q = null;
    try { q = estimateJpegQuality(new Uint8Array(await photo.file.arrayBuffer())); } catch {}
    photo.srcQuality = q ? q / 100 : 1;
  }
  return photo.srcQuality;
}

async function jpegQuality(photo) {
  return state.quality === QUALITY_ORIGINAL ? originalQuality(photo) : QUALITY_STEPS[state.quality - 1];
}

// 現在の共通設定で書き出し画像を作る（状態は変えない）
async function buildExport(photo) {
  const out = exportSize(photo.width, photo.height, state.longSide);
  const src = await getFullBitmap(photo);
  let bitmap;
  try {
    bitmap = await createImageBitmap(src, { resizeWidth: out.width, resizeHeight: out.height, resizeQuality: 'high' });
  } finally {
    if (src !== photo.full) src.close();
  }
  const type = state.format;
  const r = await exportWorker.call({
    bitmap, width: out.width, height: out.height, regions: photo.regions.map(({ cx, cy, r }) => ({ cx, cy, r })),
    marginPct: state.margin, block: state.block, pattern: state.pattern, strength: state.block, type, quality: type === 'image/jpeg' ? await jpegQuality(photo) : undefined,
    colorSpace: EXPORT_COLOR_SPACE,
  }, [bitmap]);
  let blob = r.blob;
  let warning = '';
  const actualType = blob.type || type;
  if (actualType !== type) warning = t(`このブラウザは ${FORMAT_LABEL[type]} で書き出せないため、${FORMAT_LABEL[actualType] || actualType} で保存しました。`, `This browser cannot export ${FORMAT_LABEL[type]}, so the image was saved as ${FORMAT_LABEL[actualType] || actualType}.`);

  // EXIF（初期設定はすべて削除。Canvas で再エンコードした時点で元の EXIF は消えている）
  let exifNote = t('すべて削除', 'all removed');
  if (state.exif !== 'none' && FORMAT_EXT[actualType]) {
    const tiff = extractExif(await photo.file.arrayBuffer());
    if (tiff) {
      const keepGps = state.exif === 'all';
      try {
        const rebuilt = rebuildExif(tiff, { keepGps, width: out.width, height: out.height });
        const bytes = insertExif(new Uint8Array(await blob.arrayBuffer()), actualType, rebuilt, out.width, out.height);
        blob = new Blob([bytes], { type: actualType });
        exifNote = keepGps ? t('位置情報を含めて残す', 'kept, including location') : t('位置情報を削除して残す', 'kept, location removed');
      } catch (e) {
        console.warn(e);
        exifNote = t('すべて削除', 'all removed');
        warning = (warning ? warning + ' ' : '') + t('撮影情報を書き込めなかったため、撮影情報なしで保存しました。', 'EXIF data could not be written, so the image was saved without it.');
      }
    } else {
      exifNote = t('元の写真に撮影情報がありません', 'none in the original photo');
    }
  }
  const ext = FORMAT_EXT[actualType] || 'img';
  const filename = `${baseName(photo.name)}_mosaic_${out.width}x${out.height}.${ext}`;
  return { blob, filename, width: out.width, height: out.height, type: actualType, exifNote, warning };
}

async function exportPhoto(photo) {
  const r = await buildExport(photo);
  const file = new File([r.blob], r.filename, { type: r.type });
  let shareable = false;
  try { shareable = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); } catch {}
  invalidate(photo);
  photo.result = { ...r, file, url: URL.createObjectURL(r.blob), shareable };
}

function exportErrorMessage(e) {
  const m = largeImageMessage(e);
  if (/encod|convertToBlob|toBlob/i.test(m)) return t('画像の書き出しに失敗しました。書き出しサイズを小さくするか、形式を変えてお試しください。（' + m + '）', 'Failed to export the image. Try a smaller output size or a different format. (' + m + ')');
  return m;
}

async function runExport(list) {
  if (state.busy || !list.length) return;
  state.busy = true;
  renderSide();
  const progress = list.length > 1 ? notify(t(`作成しています…（0/${list.length}）`, `Creating… (0/${list.length})`), 'info') : null;
  let ok = 0;
  for (const [k, p] of list.entries()) {
    try {
      await exportPhoto(p);
      ok++;
    } catch (e) {
      console.error(e);
      invalidate(p);
      p.exportError = exportErrorMessage(e);
    }
    if (progress) progress.querySelector('p').textContent = t(`作成しています…（${k + 1}/${list.length}）`, `Creating… (${k + 1}/${list.length})`);
    renderResults();
  }
  state.busy = false;
  if (progress) progress.remove();
  renderAll();
  if (ok) {
    const first = state.photos.find((p) => list.includes(p) && p.result);
    el.resultsSection.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    if (first && list.length > 1) notify(t(`${ok} 枚のモザイク画像を作成しました。`, `Created ${plural(ok, 'mosaic image')}.`), 'info', { timeout: 6000 });
  }
  if (ok < list.length) notify(t('作成できなかった写真があります。「作成した画像」の欄で理由を確認してください。', 'Some photos could not be created. See “Created images” for the reasons.'), 'error');
}

el.exportOne.addEventListener('click', () => { const p = current(); if (p && p.regions.length) runExport([p]); });
el.exportAll.addEventListener('click', () => runExport(state.photos.filter((p) => p.regions.length > 0)));
el.exportZip.addEventListener('click', () => runZip(state.photos.filter((p) => p.result)));

// ---------- 作成した画像の一括ダウンロード（ZIP） ----------
// 「作成した画像」に並んでいる書き出し結果を 1 枚ずつ ZIP に順に追加する。
// JPEG / PNG / WebP は再圧縮しても縮まないため、無圧縮（STORE）で格納する。
let zipUrl = null;
function clearZip() {
  if (zipUrl) { URL.revokeObjectURL(zipUrl); zipUrl = null; }
  if (el.zipResult) { el.zipResult.hidden = true; el.zipResult.replaceChildren(); }
}

function zipFileName(d = new Date()) {
  const p2 = (n) => String(n).padStart(2, '0');
  return `face-mosaic-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}.zip`;
}

// 同じ名前が重なったときだけ「-2」「-3」…を付ける
function uniqueName(name, used) {
  if (!used.has(name)) { used.add(name); return name; }
  const dot = name.lastIndexOf('.');
  const stem = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : '';
  for (let k = 2; ; k++) {
    const n = `${stem}-${k}${ext}`;
    if (!used.has(n)) { used.add(n); return n; }
  }
}

async function runZip(list) {
  if (state.busy || !list.length) return;
  clearZip();
  state.busy = true;
  renderSide();
  el.exportZip.disabled = true;
  const progress = notify(t(`ZIP を作成しています…（0/${list.length}）`, `Creating ZIP… (0/${list.length})`), 'info');
  const setProgress = (s) => { const n = progress.querySelector('p'); if (n) n.textContent = s; };
  const parts = [];
  const failed = [];
  const used = new Set();
  let ok = 0;
  try {
    let zipError = null;
    let resolveDone;
    const done = new Promise((r) => { resolveDone = r; });
    const zip = new Zip((err, chunk, final) => {
      if (err) { zipError = err; resolveDone(); return; }
      if (chunk && chunk.length) parts.push(new Blob([chunk]));
      if (final) resolveDone();
    });
    for (const [k, p] of list.entries()) {
      setProgress(t(`ZIP を作成しています…（${k}/${list.length}）${p.name}`, `Creating ZIP… (${k}/${list.length}) ${p.name}`));
      try {
        const r = p.result;
        if (!r) throw new Error(t('作成した画像がありません', 'No created image'));
        const bytes = new Uint8Array(await r.blob.arrayBuffer());
        const entry = new ZipPassThrough(uniqueName(r.filename, used));
        entry.mtime = Date.now();
        zip.add(entry);
        entry.push(bytes, true);
        ok++;
      } catch (e) {
        console.error(e);
        failed.push({ name: p.name, message: exportErrorMessage(e) });
      }
      if (zipError) throw zipError;
    }
    setProgress(t(`ZIP を作成しています…（${list.length}/${list.length}）`, `Creating ZIP… (${list.length}/${list.length})`));
    zip.end();
    await done;
    if (zipError) throw zipError;
    if (!ok) throw new Error(t('ZIP に入れられる画像を作成できませんでした', 'No images could be created for the ZIP'));

    const name = zipFileName();
    const blob = new Blob(parts, { type: 'application/zip' });
    parts.length = 0;
    zipUrl = URL.createObjectURL(blob);
    const link = h('a', { class: 'btn btn-primary', href: zipUrl, download: name, text: t('ZIP をダウンロード', 'Download ZIP') });
    el.zipResult.replaceChildren(h('div', { class: 'zip-body' },
      h('p', { class: 'zip-name', text: name }),
      h('p', { class: 'note', text: t(`${ok} 枚・${fmtBytes(blob.size)}` + (failed.length ? `（${failed.length} 枚は作成できませんでした）` : ''), `${plural(ok, 'image')} · ${fmtBytes(blob.size)}` + (failed.length ? ` (${failed.length} could not be created)` : '')) }),
      failed.length ? h('ul', { class: 'zip-failed' }, failed.map((f) => h('li', { text: t(`${f.name}：${f.message}`, `${f.name}: ${f.message}`) }))) : null,
      link));
    el.zipResult.hidden = false;
    link.click(); // 自動でダウンロードを始める（始まらない環境ではボタンから保存できる）
    notify(t(`${ok} 枚の画像を ZIP にまとめました。`, `Packed ${plural(ok, 'image')} into a ZIP.`), 'info', { timeout: 6000 });
  } catch (e) {
    console.error(e);
    parts.length = 0;
    clearZip();
    el.zipResult.replaceChildren(h('div', { class: 'zip-body' },
      h('p', { class: 'note warn', text: t(`ZIP を作成できませんでした（${errText(e)}）`, `Could not create the ZIP (${errText(e)})`) }),
      failed.length ? h('ul', { class: 'zip-failed' }, failed.map((f) => h('li', { text: t(`${f.name}：${f.message}`, `${f.name}: ${f.message}`) }))) : null));
    el.zipResult.hidden = false;
  } finally {
    state.busy = false;
    progress.remove();
    renderAll();
  }
  if (failed.length) notify(t(`ZIP に入れられなかった写真があります：${failed.map((f) => f.name).join('、')}`, `Some photos could not be added to the ZIP: ${failed.map((f) => f.name).join(', ')}`), 'error');
}

// ---------- ドラッグ＆ドロップ・貼り付け ----------
let dragDepth = 0;
const hasFiles = (e) => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
window.addEventListener('dragenter', (e) => {
  if (!hasFiles(e)) return;
  e.preventDefault();
  dragDepth++;
  el.dropOverlay.hidden = false;
});
window.addEventListener('dragover', (e) => {
  if (!hasFiles(e)) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
});
window.addEventListener('dragleave', (e) => {
  if (!hasFiles(e)) return;
  dragDepth = Math.max(0, dragDepth - 1);
  if (!dragDepth) el.dropOverlay.hidden = true;
});
window.addEventListener('drop', (e) => {
  if (!hasFiles(e)) return;
  e.preventDefault();
  dragDepth = 0;
  el.dropOverlay.hidden = true;
  addFiles(e.dataTransfer.files);
});
document.addEventListener('paste', (e) => {
  const dt = e.clipboardData;
  if (!dt) return;
  let files = Array.from(dt.files || []);
  if (!files.length) files = Array.from(dt.items || []).filter((i) => i.kind === 'file').map((i) => i.getAsFile()).filter(Boolean);
  if (!files.length) return;
  e.preventDefault();
  addFiles(files.map((f, i) => (f.name && f.name !== 'image.png' ? f : new File([f], `${t('貼り付けた画像', 'pasted-image')}${files.length > 1 ? '-' + (i + 1) : ''}.${(f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`, { type: f.type }))));
});

// ---------- キーボード（選択中の範囲を矢印キーで移動、Delete で削除） ----------
document.addEventListener('keydown', (e) => {
  const p = current();
  const r = p && p.regions.find((x) => x.id === state.selected);
  if (!r || state.compare || state.finish) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
  if (map[e.key] && (e.target === document.body || e.target.closest('.stage, .chips'))) {
    e.preventDefault();
    el.nudge.querySelector(`[data-nudge="${map[e.key]}"]`).click();
  } else if ((e.key === 'Delete' || e.key === 'Backspace') && (e.target === document.body || e.target.closest('.stage, .chips'))) {
    e.preventDefault();
    el.del.click();
  } else if (e.key === 'Escape') {
    state.selected = null; state.addMode = false; scheduleRender();
  }
});

// ---------- エラー時に画面を真っ白にしない ----------
window.addEventListener('error', (e) => {
  if (!e.message) return;
  notify(t('予期しないエラーが発生しました（' + e.message + '）。ページを再読み込みすると直る場合があります。', 'An unexpected error occurred (' + e.message + '). Reloading the page may fix it.'), 'error');
});
window.addEventListener('unhandledrejection', (e) => {
  notify(t('予期しないエラーが発生しました（' + errText(e.reason) + '）。ページを再読み込みすると直る場合があります。', 'An unexpected error occurred (' + errText(e.reason) + '). Reloading the page may fix it.'), 'error');
});

// ---------- 初期化 ----------
if (typeof createImageBitmap !== 'function' || typeof OffscreenCanvas !== 'function' || typeof Worker !== 'function') {
  notify(t('このブラウザは古いため、一部の機能が動かない可能性があります。最新の Safari・Chrome・Edge・Firefox でお試しください。', 'This browser is outdated and some features may not work. Please try the latest Safari, Chrome, Edge or Firefox.'), 'error');
}
renderAll();
// ラベルの位置決めに表示サイズ（px）を使うため、プレビューの大きさが変わったら描き直す
if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (current()) scheduleRender(); }).observe(el.stage);

// PWA: オフライン用の Service Worker（同一オリジンのファイルだけをキャッシュ）。初回表示の邪魔をしないよう読み込み後に登録
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    const reg = () => navigator.serviceWorker && navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', { scope: import.meta.env.BASE_URL }).catch((e) => console.warn('SW', e));
    if ('requestIdleCallback' in window) requestIdleCallback(() => setTimeout(reg, 3000)); else setTimeout(reg, 4000);
  });
}
