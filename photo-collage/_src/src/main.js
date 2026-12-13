// Photo Collage — main thread
// Every photo is processed on this device. No network requests are made (CSP: connect-src 'none').
import heicWorkerUrl from './heic-worker.js?worker&url';
import exportWorkerUrl from './export-worker.js?worker&url';
import { layoutsFor } from './layouts.js';
import { canvasSize, cellRects, placement, drawCollage, maxLongSide } from './render.js';

// ---------- Constants ----------
const MAX_PHOTOS = 16;
const PREVIEW_MAX = 2048; // long side of the copy used for the live preview
const SMALL_MAX = 384; // long side of the copy used for layout thumbnails
const STAGE_MAX = 2048; // long side of the preview canvas backing store
const THUMB_BOX = 92; // layout thumbnail box (CSS px, keep in sync with .layout-thumb)
const ZOOM_MAX = 4;
const IOS_CANVAS_LIMIT = 16777216; // iOS Safari canvas area limit (px)
const ASPECTS = { '1:1': [1, 1], '4:3': [4, 3], '3:2': [3, 2], '16:9': [16, 9], '9:16': [9, 16], '3:4': [3, 4], '2:3': [2, 3] };
const BACKGROUNDS = [
  { color: '#ffffff', name: '白' },
  { color: '#000000', name: '黒' },
  { color: '#e5e7eb', name: 'ライトグレー' },
  { color: '#f3ead8', name: 'ベージュ' },
  { color: '#f6d9d5', name: 'ピンク' },
  { color: '#7d8c74', name: 'セージグリーン' },
  { color: '#17233a', name: 'ネイビー' },
];
const FORMAT_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const FORMAT_LABEL = { 'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/webp': 'WebP' };
// JPEG quality: slider position 1–9 -> encoder quality
const QUALITY_STEPS = [0.55, 0.62, 0.68, 0.74, 0.8, 0.85, 0.9, 0.94, 0.98];

// ---------- State (kept for this session only; never stored anywhere) ----------
const state = {
  photos: [], // the order is the order of the cells
  layoutId: null,
  selected: null, // id of the selected photo
  swap: false,
  aspect: '1:1',
  gap: 2, // % of the canvas short side
  margin: 2,
  radius: 0,
  bg: '#ffffff',
  longSide: 1920,
  format: 'image/jpeg',
  quality: 7,
  busy: false,
  busyText: '',
  result: null,
  exportError: '',
  version: 0, // bumped on every change that affects the output
  status: '',
};
let nextId = 1;

const $ = (id) => document.getElementById(id);
const el = {
  pick: $('pick-photos'), file: $('file-input'), introBody: $('intro-body'),
  messages: $('messages'), alerts: $('alerts'), workspace: $('workspace'),
  stripCount: $('strip-count'), strip: $('strip'), add: $('add-photos'), clear: $('clear-photos'),
  layouts: $('layouts'), layoutsNote: $('layouts-note'),
  statusLine: $('status-line'), stage: $('stage'), preview: $('preview'), overlay: $('overlay'),
  toggleSwap: $('toggle-swap'), resetPhoto: $('reset-photo'), removePhoto: $('remove-photo'),
  zoom: $('zoom'), zoomOut: $('zoom-out'), zoomField: $('zoom-field'), howto: $('howto'),
  aspectSeg: $('aspect-seg'), gap: $('gap'), gapOut: $('gap-out'), margin: $('margin'), marginOut: $('margin-out'),
  radius: $('radius'), radiusOut: $('radius-out'), bgSwatches: $('bg-swatches'), bgOut: $('bg-out'),
  sizeSeg: $('size-seg'), outSize: $('out-size'), noUpscale: $('no-upscale'),
  formatSeg: $('format-seg'), webpNote: $('webp-note'), qualityField: $('quality-field'),
  quality: $('quality'), qualityOut: $('quality-out'),
  exportBtn: $('export'), exportHint: $('export-hint'),
  resultsSection: $('results-section'), results: $('results'), dropOverlay: $('drop-overlay'),
};

// ---------- Small helpers ----------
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
  const close = h('button', { type: 'button', class: 'msg-close', 'aria-label': 'このお知らせを閉じる', text: '×' });
  const item = h('div', { class: 'msg msg-' + kind }, h('p', { text }), close);
  close.addEventListener('click', () => item.remove());
  box.append(item);
  if (timeout) setTimeout(() => item.remove(), timeout);
  return item;
}

const errText = (err) => String((err && err.message) || err || '不明なエラー');
const fmtBytes = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const selectedIndex = () => state.photos.findIndex((p) => p.id === state.selected);
const selectedPhoto = () => state.photos[selectedIndex()] || null;
const drawOpts = () => ({ gap: state.gap / 100, margin: state.margin / 100, radius: state.radius / 100, bg: state.bg });

// ---------- Colour space (Display P3 where the browser supports it) ----------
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

// ---------- Workers ----------
// Started through a blob: bootstrap so that the worker inherits the page CSP (connect-src 'none').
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
    worker.onerror = (e) => { e.preventDefault(); fail('処理用のワーカーを起動できませんでした' + (e.message ? '（' + e.message + '）' : '')); };
    return worker;
  };
  return {
    call(msg, transfer = []) {
      const id = ++seq;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        try {
          get().postMessage({ ...msg, id }, transfer);
        } catch (e) {
          pending.delete(id);
          reject(e);
        }
      });
    },
  };
}

const heicWorker = rpcWorker(heicWorkerUrl);
const exportWorker = rpcWorker(exportWorkerUrl);

// ---------- Loading photos ----------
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

// The browser's own decoder. EXIF Orientation is applied.
async function decodeNative(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // Fall back to <img> (which also applies the EXIF orientation)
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

// libheif (WASM) in a worker. libheif applies the rotation / mirroring stored in the HEIC file.
async function decodeHeic(file) {
  const buffer = await file.arrayBuffer();
  const r = await heicWorker.call({ buffer }, [buffer]);
  const img = new ImageData(new Uint8ClampedArray(r.data.buffer), r.width, r.height);
  return createImageBitmap(img);
}

async function resizeTo(src, width, height) {
  if (width === src.width && height === src.height) return createImageBitmap(src);
  try {
    return await createImageBitmap(src, { resizeWidth: width, resizeHeight: height, resizeQuality: 'high' });
  } catch {
    // Browsers without resize options: scale on a canvas instead
    const c = document.createElement('canvas');
    c.width = width; c.height = height;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(src, 0, 0, width, height);
    return createImageBitmap(c);
  }
}

function resizeBitmap(src, maxSide) {
  const s = Math.min(1, maxSide / Math.max(src.width, src.height));
  return resizeTo(src, Math.max(1, Math.round(src.width * s)), Math.max(1, Math.round(src.height * s)));
}

function largeImageMessage(err) {
  const m = errText(err);
  if (/memory|allocation|too large|exceed|RangeError/i.test(m) || (err && err.name === 'RangeError')) {
    return '画像が大きすぎます。端末のメモリが足りない可能性があります。写真を小さくするか、枚数を減らしてからもう一度お試しください。';
  }
  return m;
}

// Decode at full resolution. Tries the browser first (Safari reads HEIC natively), then libheif for HEIC / HEIF.
async function decodeFull(file) {
  try {
    return { bitmap: await decodeNative(file), native: true };
  } catch (e) {
    if (isHeicName(file) || (await looksLikeHeif(file))) {
      try {
        return { bitmap: await decodeHeic(file), native: false };
      } catch (e2) {
        throw new Error('HEIC を読み込めませんでした。ファイルが壊れているか、対応していない種類の HEIC です（' + largeImageMessage(e2) + '）');
      }
    }
    throw new Error('画像として読み込めませんでした。ファイルが壊れているか、対応していない形式です（' + largeImageMessage(e) + '）');
  }
}

async function loadPhoto(file) {
  if (!file.size) throw new Error('ファイルの中身が空です');
  const { bitmap: full, native } = await decodeFull(file);
  try {
    if (!full.width || !full.height) throw new Error('画像の大きさを読み取れませんでした');
    const preview = await resizeBitmap(full, PREVIEW_MAX);
    const small = await resizeBitmap(preview, SMALL_MAX);
    return {
      id: nextId++,
      file,
      name: file.name || '貼り付けた画像.png',
      width: full.width,
      height: full.height,
      native,
      preview, // also used for export when it has enough pixels; otherwise the file is decoded again
      small,
      thumb: makeThumb(small),
      zoom: 1,
      ox: 0,
      oy: 0,
    };
  } finally {
    full.close();
  }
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

let loadChain = Promise.resolve();
function addFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return loadChain;
  // One batch at a time, so that the 16-photo limit is counted correctly
  loadChain = loadChain.then(() => addFilesNow(files)).catch((e) => { console.error(e); notify('写真の読み込み中にエラーが発生しました（' + errText(e) + '）', 'error'); });
  return loadChain;
}

async function addFilesNow(files) {
  let images = files.filter(isImageFile);
  const others = files.filter((f) => !isImageFile(f));
  if (others.length) {
    notify(`画像ではないファイルが ${others.length} 件あったため、読み込みませんでした（${others.map((f) => f.name || '名前なし').slice(0, 5).join('、')}${others.length > 5 ? ' ほか' : ''}）。`, 'warn');
  }
  if (!images.length) return;
  const loading = notify(`写真を読み込んでいます…（0/${images.length}）`, 'info');
  let added = 0;
  let skipped = 0;
  for (const [k, f] of images.entries()) {
    if (state.photos.length >= MAX_PHOTOS) { skipped = images.length - k; break; }
    loading.querySelector('p').textContent = `写真を読み込んでいます…（${k + 1}/${images.length}）`;
    try {
      const photo = await loadPhoto(f);
      state.photos.push(photo);
      added++;
      changed();
    } catch (e) {
      console.error(e);
      // One message per photo, with the reason
      notify(`「${f.name || '名前なし'}」を読み込めませんでした：${largeImageMessage(e)}`, 'error');
    }
  }
  loading.remove();
  if (skipped) notify(`使える写真は ${MAX_PHOTOS} 枚までです。${skipped} 枚は読み込みませんでした。`, 'warn');
  if (added) say(`写真を ${added} 枚追加しました（合計 ${state.photos.length} 枚）。`);
  render();
}

function disposePhoto(p) {
  try { p.preview.close(); } catch {}
  try { p.small.close(); } catch {}
}

function removePhoto(id) {
  const i = state.photos.findIndex((p) => p.id === id);
  if (i < 0) return;
  const [p] = state.photos.splice(i, 1);
  disposePhoto(p);
  if (state.selected === id) { state.selected = null; state.swap = false; }
  say(`「${p.name}」を外しました（残り ${state.photos.length} 枚）。`);
  changed();
  render();
}

function clearPhotos() {
  for (const p of state.photos) disposePhoto(p);
  state.photos = [];
  state.selected = null;
  state.swap = false;
  state.status = '';
  changed();
  el.messages.replaceChildren();
  el.alerts.replaceChildren();
  render();
}

// ---------- Layout ----------
function candidates() { return layoutsFor(state.photos.length); }
function currentLayout() {
  const list = candidates();
  return list.find((l) => l.id === state.layoutId) || list[0] || null;
}

// Call after anything that changes the output: the created image no longer matches
function changed() {
  state.version++;
  if (state.result) { URL.revokeObjectURL(state.result.url); state.result = null; }
  state.exportError = '';
}

function say(text) { state.status = text; }

function collageSpec(sourceKey) {
  const layout = currentLayout();
  return {
    ...drawOpts(),
    cells: layout.cells,
    items: state.photos.map((p) => ({ src: p[sourceKey], zoom: p.zoom, ox: p.ox, oy: p.oy })),
  };
}

// Output size: the chosen long side, lowered when a photo would otherwise have to be enlarged
function outputSize() {
  const layout = currentLayout();
  const aspect = ASPECTS[state.aspect];
  const limit = maxLongSide(layout.cells, aspect, drawOpts(), state.photos);
  let longSide = Math.min(state.longSide, limit.longSide);
  let size = canvasSize(aspect, longSide);
  // Never exceed the iOS Safari canvas limit
  while (size.width * size.height > IOS_CANVAS_LIMIT && longSide > 1) {
    longSide = Math.floor(longSide * Math.sqrt(IOS_CANVAS_LIMIT / (size.width * size.height)) - 1);
    size = canvasSize(aspect, longSide);
  }
  return { ...size, limited: limit.longSide < state.longSide, limitIndex: limit.index };
}

// ---------- Rendering ----------
let raf = 0;
function render() {
  if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; renderAll(); });
}

function renderAll() {
  const has = state.photos.length > 0;
  el.workspace.hidden = !has;
  el.introBody.classList.toggle('compact', has);
  if (!has) return;
  if (!candidates().some((l) => l.id === state.layoutId)) state.layoutId = candidates()[0].id;
  renderStrip();
  renderLayouts();
  renderStage();
  renderDock();
  renderSide();
  renderResults();
}

let stripKey = '';
function renderStrip() {
  const n = state.photos.length;
  el.stripCount.textContent = `写真 ${n} 枚`;
  el.add.disabled = n >= MAX_PHOTOS;
  el.add.textContent = n >= MAX_PHOTOS ? `写真を追加（${MAX_PHOTOS} 枚まで）` : '写真を追加';
  const key = state.photos.map((p) => p.id).join(',');
  if (key !== stripKey) {
    stripKey = key;
    el.strip.replaceChildren(...state.photos.map((p, i) => h('li', { class: 'strip-item' },
      h('button', { type: 'button', class: 'thumb', 'data-id': p.id, onclick: () => selectPhoto(p.id) },
        p.thumb, h('span', { class: 'badge', text: String(i + 1) })),
      h('button', { type: 'button', class: 'thumb-remove', 'aria-label': `写真 ${i + 1}（${p.name}）を外す`, text: '×', onclick: () => removePhoto(p.id) }))));
  }
  state.photos.forEach((p, i) => {
    const b = el.strip.children[i].firstElementChild;
    const on = p.id === state.selected;
    b.setAttribute('aria-current', on ? 'true' : 'false');
    b.setAttribute('aria-label', `写真 ${i + 1}：${p.name}${on ? '（選択中）' : ''}`);
  });
}

let layoutsKey = '';
let layoutViews = [];
function renderLayouts() {
  const list = candidates();
  const aspect = ASPECTS[state.aspect];
  const key = `${state.photos.length}|${state.aspect}`;
  if (key !== layoutsKey) {
    layoutsKey = key;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const css = canvasSize(aspect, THUMB_BOX);
    const px = canvasSize(aspect, THUMB_BOX * dpr);
    layoutViews = list.map((layout) => {
      const canvas = h('canvas', { width: px.width, height: px.height, 'aria-hidden': 'true', style: { width: css.width + 'px', height: css.height + 'px' } });
      const button = h('button', { type: 'button', class: 'layout-btn', 'data-layout': layout.id, onclick: () => chooseLayout(layout.id) },
        h('span', { class: 'layout-thumb' }, canvas), h('span', { class: 'layout-name', text: layout.name }));
      return { layout, canvas, button };
    });
    el.layouts.replaceChildren(...layoutViews.map((v) => h('li', {}, v.button)));
  }
  el.layoutsNote.textContent = list.length > 1
    ? `写真 ${state.photos.length} 枚で使えるレイアウトは ${list.length} 種類です。タップ（クリック）で選べます。`
    : '写真が1枚のときは、全面に表示するレイアウトだけです。写真を追加すると候補が増えます。';
  const current = currentLayout();
  const opts = drawOpts();
  for (const v of layoutViews) {
    const on = v.layout.id === current.id;
    v.button.setAttribute('aria-pressed', on ? 'true' : 'false');
    v.button.setAttribute('aria-label', `レイアウト：${v.layout.name}${on ? '（選択中）' : ''}`);
    drawCollage(v.canvas.getContext('2d'), v.canvas.width, v.canvas.height, {
      ...opts, cells: v.layout.cells, items: state.photos.map((p) => ({ src: p.small, zoom: p.zoom, ox: p.ox, oy: p.oy })),
    });
  }
}

let stageRects = [];
let stageScale = 1; // canvas px per CSS px
function renderStage() {
  const layout = currentLayout();
  const aspect = ASPECTS[state.aspect];
  el.stage.style.setProperty('--ar', String(aspect[0] / aspect[1]));
  const cssW = el.stage.clientWidth;
  if (!cssW) return;
  const dpr = window.devicePixelRatio || 1;
  const long = Math.min(STAGE_MAX, Math.round(Math.max(cssW, (cssW * aspect[1]) / aspect[0]) * dpr));
  const { width, height } = canvasSize(aspect, long);
  if (el.preview.width !== width || el.preview.height !== height) { el.preview.width = width; el.preview.height = height; }
  stageScale = width / cssW;
  const ctx = el.preview.getContext('2d', P3_DISPLAY ? { colorSpace: 'display-p3' } : undefined);
  stageRects = drawCollage(ctx, width, height, collageSpec('preview'));

  // One button per cell on top of the canvas (selection, dragging, keyboard)
  while (el.overlay.children.length > layout.cells.length) el.overlay.lastElementChild.remove();
  while (el.overlay.children.length < layout.cells.length) {
    el.overlay.append(h('button', { type: 'button', class: 'cell' }, h('span', { class: 'cell-num', 'aria-hidden': 'true' })));
  }
  el.overlay.classList.toggle('swapping', state.swap);
  stageRects.forEach((r, i) => {
    const p = state.photos[i];
    const c = el.overlay.children[i];
    const on = p.id === state.selected;
    c.dataset.index = String(i);
    c.style.left = (r.x / width) * 100 + '%';
    c.style.top = (r.y / height) * 100 + '%';
    c.style.width = (r.w / width) * 100 + '%';
    c.style.height = (r.h / height) * 100 + '%';
    c.classList.toggle('selected', on);
    c.setAttribute('aria-pressed', on ? 'true' : 'false');
    c.setAttribute('aria-label', state.swap && !on ? `写真 ${i + 1}（${p.name}）と入れ替える` : `写真 ${i + 1}：${p.name}${on ? '（選択中）' : ''}`);
    c.firstElementChild.textContent = String(i + 1);
  });
}

function renderDock() {
  const p = selectedPhoto();
  const n = state.photos.length;
  el.statusLine.textContent = state.status;
  el.toggleSwap.disabled = !p || n < 2;
  el.toggleSwap.setAttribute('aria-pressed', state.swap ? 'true' : 'false');
  el.toggleSwap.textContent = state.swap ? '入れ替えをやめる' : 'ほかの写真と入れ替える';
  el.resetPhoto.disabled = !p || (p.zoom === 1 && p.ox === 0 && p.oy === 0);
  el.removePhoto.disabled = !p;
  el.zoom.disabled = !p;
  el.zoomField.classList.toggle('is-off', !p);
  const z = p ? Math.round(p.zoom * 100) : 100;
  el.zoom.value = String(z);
  el.zoomOut.textContent = p ? z + '%' : '—';
  let lines;
  if (state.swap) {
    lines = ['入れ替えたい相手の写真をタップ（クリック）すると、2枚の場所が入れ替わります。', 'やめるときは「入れ替えをやめる」を押します。'];
  } else if (p) {
    lines = [
      '選択中の写真（赤い枠）をドラッグすると、枠の中で見える位置を動かせます。',
      'ピンチ操作・マウスホイール・上のスライダーで、拡大／縮小できます。',
      n > 1 ? '場所を変えるときは「ほかの写真と入れ替える」を押してから、相手の写真をタップ（クリック）します。' : null,
    ];
  } else {
    lines = [
      'プレビューの写真をタップ（クリック）すると、その写真を選択できます。',
      '選択した写真は、ドラッグで見える位置を動かしたり、拡大したり、ほかの写真と場所を入れ替えたりできます。',
    ];
  }
  const key = lines.filter(Boolean).join('\n');
  if (el.howto.dataset.key !== key) {
    el.howto.dataset.key = key;
    el.howto.replaceChildren(...lines.filter(Boolean).map((text) => h('li', { text })));
  }
}

function setPressed(seg, attr, value) {
  for (const b of seg.querySelectorAll('button')) b.setAttribute('aria-pressed', b.getAttribute(attr) === String(value) ? 'true' : 'false');
}

function renderSide() {
  setPressed(el.aspectSeg, 'data-aspect', state.aspect);
  setPressed(el.sizeSeg, 'data-size', state.longSide);
  setPressed(el.formatSeg, 'data-format', state.format);
  setPressed(el.bgSwatches, 'data-color', state.bg);
  el.gapOut.textContent = state.gap + '%';
  el.marginOut.textContent = state.margin + '%';
  el.radiusOut.textContent = state.radius + '%';
  el.bgOut.textContent = (BACKGROUNDS.find((b) => b.color === state.bg) || {}).name || '';
  el.qualityField.hidden = state.format !== 'image/jpeg';
  el.qualityOut.textContent = String(state.quality);
  el.webpNote.hidden = WEBP_EXPORT;
  const out = outputSize();
  el.outSize.textContent = `出力解像度：${out.width} × ${out.height} px`;
  el.noUpscale.hidden = !out.limited;
  if (out.limited) {
    const p = state.photos[out.limitIndex];
    el.noUpscale.textContent = `※写真 ${out.limitIndex + 1}（${p.name}・${p.width} × ${p.height} px）の解像度が足りないため、拡大はせず、この大きさで書き出します。`;
  }
  el.exportBtn.disabled = state.busy;
  el.exportBtn.textContent = state.busy ? '作成しています…' : 'コラージュ画像を作成';
  el.exportHint.textContent = state.busy ? state.busyText : '';
}

let resultShown = null;
function renderResults() {
  const r = state.result;
  el.resultsSection.hidden = !r && !state.exportError;
  if (state.exportError) {
    resultShown = null;
    el.results.replaceChildren(h('div', { class: 'result result-error' }, h('p', { text: `作成に失敗しました（${state.exportError}）` })));
    return;
  }
  if (r === resultShown) return;
  resultShown = r;
  if (!r) { el.results.replaceChildren(); return; }
  const actions = [h('a', { class: 'btn btn-primary', href: r.url, download: r.filename, text: 'ダウンロード' })];
  if (r.shareable) actions.push(h('button', { type: 'button', class: 'btn', text: '共有', onclick: () => shareResult(r) }));
  el.results.replaceChildren(h('div', { class: 'result' },
    h('img', { src: r.url, alt: `作成したコラージュ画像（写真 ${r.count} 枚）`, width: r.width, height: r.height, decoding: 'async' }),
    h('div', { class: 'result-body' },
      h('p', { class: 'result-name', text: r.filename }),
      h('p', { class: 'note', text: `${r.width} × ${r.height} px・${FORMAT_LABEL[r.type] || r.type}・${fmtBytes(r.blob.size)}・撮影情報（EXIF・GPS）：なし` }),
      r.warning ? h('p', { class: 'note warn', text: r.warning }) : null,
      h('div', { class: 'result-actions' }, actions))));
}

async function shareResult(r) {
  try {
    await navigator.share({ files: [r.file], title: r.filename });
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    notify('共有できませんでした。「ダウンロード」を使うか、画像を長押し（パソコンでは右クリック）して保存してください。', 'warn', { timeout: 8000 });
  }
}

// ---------- Actions ----------
function selectPhoto(id) {
  if (state.selected !== id) state.swap = false;
  state.selected = id;
  render();
}

function chooseLayout(id) {
  if (state.layoutId === id) return;
  state.layoutId = id;
  const layout = currentLayout();
  say(`レイアウトを「${layout.name}」に変更しました。`);
  changed();
  render();
}

function swapWith(index) {
  const from = selectedIndex();
  if (from < 0 || index === from || !state.photos[index]) return;
  [state.photos[from], state.photos[index]] = [state.photos[index], state.photos[from]];
  state.swap = false;
  say(`写真 ${from + 1} と写真 ${index + 1} の場所を入れ替えました。`);
  changed();
  render();
}

function setZoom(p, zoom) {
  const z = clamp(zoom, 1, ZOOM_MAX);
  if (z === p.zoom) return;
  p.zoom = z;
  changed();
}

// Move the photo inside its cell by a distance given in canvas px
function panBy(p, index, dx, dy) {
  const r = stageRects[index];
  if (!r) return;
  const pl = placement(r, p.preview.width, p.preview.height, p);
  const ox = pl.ex > 0 ? clamp(p.ox + (2 * dx) / pl.ex, -1, 1) : p.ox;
  const oy = pl.ey > 0 ? clamp(p.oy + (2 * dy) / pl.ey, -1, 1) : p.oy;
  if (ox === p.ox && oy === p.oy) return;
  p.ox = ox; p.oy = oy;
  changed();
}

// ---------- Pointer: select, drag to move, pinch / wheel to zoom ----------
const pointers = new Map();
let gesture = null;
const cellOf = (e) => (e.target instanceof Element ? e.target.closest('.cell') : null);

// While dragging only the preview is redrawn; everything else catches up when the gesture ends
let liveRaf = 0;
function renderLive() {
  if (liveRaf) return;
  liveRaf = requestAnimationFrame(() => { liveRaf = 0; renderStage(); renderDock(); });
}

el.overlay.addEventListener('pointerdown', (e) => {
  const cell = cellOf(e);
  if (!cell || state.swap) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const index = Number(cell.dataset.index);
  const p = state.photos[index];
  if (!p) return;
  const wasSelected = p.id === state.selected;
  // Touch: the first tap only selects (so the page can still be scrolled over the preview)
  if (e.pointerType !== 'mouse' && !wasSelected) return;
  if (gesture && gesture.photo !== p) return;
  if (!wasSelected) { state.selected = p.id; render(); }
  e.preventDefault();
  cell.focus({ preventScroll: true });
  try { el.overlay.setPointerCapture(e.pointerId); } catch {}
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!gesture) gesture = { photo: p, index, cell, pinch: null };
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    gesture.pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: p.zoom };
  }
  cell.classList.add('dragging');
});

el.overlay.addEventListener('pointermove', (e) => {
  const prev = pointers.get(e.pointerId);
  if (!prev || !gesture) return;
  const p = gesture.photo;
  const index = state.photos.indexOf(p);
  if (index < 0) return;
  const dx = e.clientX - prev.x;
  const dy = e.clientY - prev.y;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size >= 2 && gesture.pinch) {
    const [a, b] = [...pointers.values()];
    setZoom(p, gesture.pinch.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / gesture.pinch.dist));
    panBy(p, index, (dx * stageScale) / 2, (dy * stageScale) / 2);
  } else {
    panBy(p, index, dx * stageScale, dy * stageScale);
  }
  renderLive();
});

function endPointer(e) {
  if (!pointers.delete(e.pointerId)) return;
  if (gesture) gesture.pinch = null;
  if (pointers.size === 0) {
    if (gesture) gesture.cell.classList.remove('dragging');
    gesture = null;
    render();
  }
}
el.overlay.addEventListener('pointerup', endPointer);
el.overlay.addEventListener('pointercancel', endPointer);

el.overlay.addEventListener('click', (e) => {
  const cell = cellOf(e);
  if (!cell) return;
  const index = Number(cell.dataset.index);
  const p = state.photos[index];
  if (!p) return;
  if (state.swap) {
    if (p.id === state.selected) { state.swap = false; render(); } else swapWith(index);
    return;
  }
  selectPhoto(p.id);
});

el.overlay.addEventListener('wheel', (e) => {
  const cell = cellOf(e);
  const p = cell && state.photos[Number(cell.dataset.index)];
  if (!p || p.id !== state.selected || state.swap) return; // only the selected photo, so the page still scrolls normally
  e.preventDefault();
  setZoom(p, p.zoom * Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0015)));
  renderLive();
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(render, 200);
}, { passive: false });
let wheelTimer = 0;

// ---------- Buttons and settings ----------
el.pick.addEventListener('click', () => el.file.click());
el.add.addEventListener('click', () => el.file.click());
el.file.addEventListener('change', () => {
  const files = Array.from(el.file.files || []);
  el.file.value = '';
  addFiles(files);
});
el.clear.addEventListener('click', clearPhotos);

el.toggleSwap.addEventListener('click', () => {
  if (!selectedPhoto()) return;
  state.swap = !state.swap;
  render();
});
el.resetPhoto.addEventListener('click', () => {
  const p = selectedPhoto();
  if (!p) return;
  p.zoom = 1; p.ox = 0; p.oy = 0;
  changed();
  render();
});
el.removePhoto.addEventListener('click', () => { if (state.selected != null) removePhoto(state.selected); });
el.zoom.addEventListener('input', () => {
  const p = selectedPhoto();
  if (!p) return;
  setZoom(p, Number(el.zoom.value) / 100);
  render();
});

function bindRange(input, key) {
  input.addEventListener('input', () => { state[key] = Number(input.value); changed(); render(); });
}
bindRange(el.gap, 'gap');
bindRange(el.margin, 'margin');
bindRange(el.radius, 'radius');
bindRange(el.quality, 'quality');

function bindSeg(seg, attr, apply) {
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !seg.contains(b)) return;
    apply(b.getAttribute(attr));
    changed();
    render();
  });
}
bindSeg(el.aspectSeg, 'data-aspect', (v) => { if (ASPECTS[v]) state.aspect = v; });
bindSeg(el.sizeSeg, 'data-size', (v) => { state.longSide = Number(v); });
bindSeg(el.formatSeg, 'data-format', (v) => { if (FORMAT_EXT[v]) state.format = v; });
el.bgSwatches.append(...BACKGROUNDS.map((b) => h('button', {
  type: 'button', class: 'swatch', 'data-color': b.color, 'aria-label': `背景の色：${b.name}`, title: b.name, 'aria-pressed': 'false', style: { backgroundColor: b.color },
})));
bindSeg(el.bgSwatches, 'data-color', (v) => { state.bg = v; });

// ---------- Export ----------
async function fullBitmap(photo) {
  const { bitmap } = await decodeFull(photo.file);
  return bitmap;
}

// Build the output image for the current state (does not change the state)
async function buildExport() {
  const layout = currentLayout();
  const out = outputSize();
  const spec = { ...drawOpts(), cells: layout.cells, items: state.photos.map((p) => ({ zoom: p.zoom, ox: p.ox, oy: p.oy })) };
  const rects = cellRects(layout.cells, out.width, out.height, spec);
  const bitmaps = [];
  try {
    for (const [i, p] of state.photos.entries()) {
      state.busyText = `写真を準備しています…（${i + 1}/${state.photos.length}）`;
      renderSide();
      // Each photo is scaled to the size it is drawn at (never enlarged), with high-quality resampling
      const pl = placement(rects[i], p.width, p.height, p);
      const s = Math.min(1, pl.scale);
      const w = Math.max(1, Math.round(p.width * s));
      const hh = Math.max(1, Math.round(p.height * s));
      if (w <= p.preview.width) {
        bitmaps.push(await resizeTo(p.preview, w, hh));
      } else {
        const full = await fullBitmap(p);
        try { bitmaps.push(await resizeTo(full, w, hh)); } finally { full.close(); }
      }
    }
    state.busyText = '画像を書き出しています…';
    renderSide();
    const type = state.format;
    const quality = type === 'image/jpeg' ? QUALITY_STEPS[state.quality - 1] : undefined;
    let blob;
    if (typeof OffscreenCanvas === 'function') {
      const r = await exportWorker.call({ width: out.width, height: out.height, spec, bitmaps, type, quality, colorSpace: EXPORT_COLOR_SPACE }, bitmaps);
      blob = r.blob;
    } else {
      // Older browsers without OffscreenCanvas: draw on the main thread
      const c = document.createElement('canvas');
      c.width = out.width; c.height = out.height;
      const ctx = c.getContext('2d', EXPORT_COLOR_SPACE ? { colorSpace: EXPORT_COLOR_SPACE } : undefined);
      drawCollage(ctx, out.width, out.height, { ...spec, items: spec.items.map((it, i) => ({ ...it, src: bitmaps[i] })) });
      blob = await new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), type, quality));
    }
    const actualType = blob.type || type;
    const warning = actualType !== type ? `このブラウザは ${FORMAT_LABEL[type]} で書き出せないため、${FORMAT_LABEL[actualType] || actualType} で保存しました。` : '';
    const filename = `collage_${out.width}x${out.height}.${FORMAT_EXT[actualType] || 'img'}`;
    return { blob, filename, width: out.width, height: out.height, type: actualType, warning, count: state.photos.length };
  } finally {
    for (const b of bitmaps) { try { b.close(); } catch {} }
  }
}

function exportErrorMessage(e) {
  const m = largeImageMessage(e);
  if (/encod|convertToBlob|toBlob/i.test(m)) return '画像の書き出しに失敗しました。書き出しサイズを小さくするか、形式を変えてお試しください。（' + m + '）';
  return m;
}

async function runExport() {
  if (state.busy || !state.photos.length) return;
  state.busy = true;
  state.busyText = '';
  const version = state.version;
  renderSide();
  let made = null;
  let error = '';
  try {
    made = await buildExport();
  } catch (e) {
    console.error(e);
    error = exportErrorMessage(e);
  }
  state.busy = false;
  if (version !== state.version) {
    // The collage was edited while the image was being made: do not show an image that no longer matches
    notify('作成中に内容が変更されたため、画像は表示していません。もう一度「コラージュ画像を作成」を押してください。', 'warn', { timeout: 10000 });
    renderAll();
    return;
  }
  if (made) {
    const file = new File([made.blob], made.filename, { type: made.type });
    let shareable = false;
    try { shareable = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); } catch {}
    state.result = { ...made, file, url: URL.createObjectURL(made.blob), shareable };
    say(`コラージュ画像を作成しました（${made.width} × ${made.height} px）。`);
  } else {
    state.exportError = error;
    notify('コラージュ画像を作成できませんでした。「作成した画像」の欄で理由を確認してください。', 'error');
  }
  renderAll();
  el.resultsSection.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
el.exportBtn.addEventListener('click', runExport);

// ---------- Drag & drop, paste ----------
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
  addFiles(files.map((f, i) => (f.name && f.name !== 'image.png' ? f : new File([f], `貼り付けた画像${files.length > 1 ? '-' + (i + 1) : ''}.${(f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`, { type: f.type }))));
});

// ---------- Keyboard (selected photo: arrows move, + / − zoom, Esc clears the selection) ----------
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (state.swap || state.selected != null)) {
    if (state.swap) state.swap = false; else state.selected = null;
    render();
    return;
  }
  const cell = cellOf(e);
  const p = selectedPhoto();
  if (!cell || !p || state.swap || state.photos[Number(cell.dataset.index)] !== p) return;
  const index = selectedIndex();
  const step = 24 * stageScale;
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  if (moves[e.key]) { panBy(p, index, ...moves[e.key]); }
  else if (e.key === '+' || e.key === '=' || e.key === ';') setZoom(p, p.zoom + 0.1);
  else if (e.key === '-' || e.key === '_') setZoom(p, p.zoom - 0.1);
  else return;
  e.preventDefault();
  render();
});

// ---------- Never leave a blank screen on errors ----------
window.addEventListener('error', (e) => {
  if (!e.message) return;
  notify('予期しないエラーが発生しました（' + e.message + '）。ページを再読み込みすると直る場合があります。', 'error');
});
window.addEventListener('unhandledrejection', (e) => {
  notify('予期しないエラーが発生しました（' + errText(e.reason) + '）。ページを再読み込みすると直る場合があります。', 'error');
});

// ---------- Init ----------
if (typeof createImageBitmap !== 'function' || typeof Worker !== 'function') {
  notify('このブラウザは古いため、一部の機能が動かない可能性があります。最新の Safari・Chrome・Edge・Firefox でお試しください。', 'error');
}
renderAll();
// The preview canvas follows the displayed size
if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (state.photos.length) render(); }).observe(el.stage);

// PWA: Service Worker for offline use (same-origin files only). Registered after load so it never delays first paint
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    const reg = () => navigator.serviceWorker && navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', { scope: import.meta.env.BASE_URL }).catch((e) => console.warn('SW', e));
    if ('requestIdleCallback' in window) requestIdleCallback(() => setTimeout(reg, 3000)); else setTimeout(reg, 4000);
  });
}
