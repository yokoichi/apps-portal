// 顔検出ワーカー（モジュールワーカー）。
// メインスレッドから blob: のブートストラップ経由で読み込まれるため、ページの CSP（connect-src 'none'）を継承する。
// ONNX Runtime の WASM とモデルはこのファイルに埋め込み済みで、ネットワーク取得は一切行わない。
import * as ort from 'onnxruntime-web/wasm';
import { ORT_WASM_B64 } from './gen/ort-wasm.b64.js';
import { YUNET_B64 } from './gen/yunet.b64.js';
import { detectFaces, NET } from './detect-core.js';

function fromBase64(b64) {
  if (typeof Uint8Array.fromBase64 === 'function') return Uint8Array.fromBase64(b64);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

let sessionPromise = null;
function getSession() {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.proxy = false;
      ort.env.wasm.wasmBinary = fromBase64(ORT_WASM_B64).buffer;
      return ort.InferenceSession.create(fromBase64(YUNET_B64), {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all',
      });
    })();
    sessionPromise.catch(() => { sessionPromise = null; });
  }
  return sessionPromise;
}

function pixels(bitmap) {
  const c = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0);
  const data = ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
  bitmap.close();
  return data;
}

const MAX_FACES = 50;

self.onmessage = async (e) => {
  const msg = e.data;
  if (msg.type === 'warmup') {
    try { await getSession(); self.postMessage({ type: 'ready' }); }
    catch (err) { self.postMessage({ type: 'init-error', message: String(err && err.message || err) }); }
    return;
  }
  if (msg.type !== 'detect') return;
  const { id, image, small } = msg;
  try {
    const session = await getSession();
    const infer = async (tensor) => {
      const r = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', tensor, [1, 3, NET, NET]) });
      const o = {};
      for (const k in r) o[k] = r[k].data;
      return o;
    };
    const W = image.width;
    const H = image.height;
    const rgba = pixels(image);
    const sw = small.width;
    const sh = small.height; // pixels() で close する前に読む
    const srgba = pixels(small);
    const faces = await detectFaces({ infer, rgba, width: W, height: H, small: { rgba: srgba, width: sw, height: sh, scale: sw / W } });
    const boxes = faces
      .map((f) => ({ x: (f.x / W) * 1000, y: (f.y / H) * 1000, w: (f.w / W) * 1000, h: (f.h / H) * 1000, score: f.score }))
      .filter((b) => b.w >= 8 && b.h >= 8)
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_FACES);
    self.postMessage({ type: 'result', id, boxes });
  } catch (err) {
    self.postMessage({ type: 'error', id, message: String(err && err.message || err) });
  }
};
