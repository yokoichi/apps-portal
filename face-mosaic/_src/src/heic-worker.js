// HEIC デコードワーカー（libheif-js、WASM 同梱版）。ネットワーク取得なし。
import createLibheif from 'libheif-js/libheif-wasm/libheif-bundle.mjs';

let libPromise = null;
const getLib = () => (libPromise ||= Promise.resolve(createLibheif()));

self.onmessage = async (e) => {
  const { id, buffer } = e.data;
  try {
    const libheif = await getLib();
    const decoder = new libheif.HeifDecoder();
    const images = decoder.decode(new Uint8Array(buffer));
    if (!images || !images.length) throw new Error('HEIC の画像データが見つかりませんでした');
    // 主画像（primary）を優先
    const img = images.find((i) => i.is_primary && i.is_primary()) || images[0];
    const width = img.get_width();
    const height = img.get_height();
    const data = new Uint8ClampedArray(width * height * 4);
    await new Promise((resolve, reject) => {
      img.display({ data, width, height }, (result) => (result ? resolve() : reject(new Error('HEIC のデコードに失敗しました'))));
    });
    for (const i of images) i.free && i.free();
    self.postMessage({ id, width, height, data }, [data.buffer]);
  } catch (err) {
    self.postMessage({ id, error: String(err && err.message || err) });
  }
};
