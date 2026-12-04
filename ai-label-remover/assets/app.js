// app.js
// File picker / drop UI for the C2PA remover. Everything runs in this browser:
// files are read with File.arrayBuffer() and saved through a local Blob URL.
import { strip, count, isJpegName } from './c2pa.js';

const MAX_FILE_BYTES = 100 * 1024 * 1024;
const MAX_FILES = 20;
const MAX_TOTAL_BYTES = 300 * 1024 * 1024;

const MESSAGES = {
  ja: {
    processing: '処理中です…',
    busy: '処理中です。終わってから、もう一度お試しください。',
    done: '処理が終わりました。',
    unsupported: '未対応のファイルです（JPEG のみ対応）。',
    unreadable: (reason) => `読み取れませんでした（${reason}）。`,
    none: 'C2PA は含まれていません。',
    removed: (n) => `C2PA を ${n} か所削除しました。`,
    verifyFailed: '削除後の確認で C2PA が残っていたため、保存できません。',
    limit: '上限を超えたため処理していません。',
    download: '保存する',
    reasons: {
      'not a JPEG': 'JPEG の形式ではありません',
      'no SOS': '画像データが見つかりません',
      'invalid marker': 'ファイルの構造が正しくありません',
      'truncated segment': 'ファイルが途中で切れています',
      'truncated SOS': 'ファイルが途中で切れています',
      'no image data': '画像データがありません',
      read: 'ファイルを開けませんでした',
    },
  },
  en: {
    processing: 'Processing…',
    busy: 'Still processing. Please try again when it finishes.',
    done: 'Finished.',
    unsupported: 'Unsupported file (JPEG only).',
    unreadable: (reason) => `Could not read this file (${reason}).`,
    none: 'No C2PA found.',
    removed: (n) => `Removed C2PA from ${n} ${n === 1 ? 'segment' : 'segments'}.`,
    verifyFailed: 'C2PA was still found after removal, so the file was not saved.',
    limit: 'Not processed: over the size or file limit.',
    download: 'Save',
    reasons: {
      'not a JPEG': 'not a JPEG',
      'no SOS': 'no image data found',
      'invalid marker': 'invalid file structure',
      'truncated segment': 'the file is truncated',
      'truncated SOS': 'the file is truncated',
      'no image data': 'no image data',
      read: 'the file could not be opened',
    },
  },
};

const msg = document.documentElement.lang === 'ja' ? MESSAGES.ja : MESSAGES.en;
const input = document.getElementById('ailr-input');
const drop = document.getElementById('ailr-drop');
const status = document.getElementById('ailr-status');
const results = document.getElementById('ailr-results');

let busy = false;
let objectUrls = [];

function releaseUrls() {
  for (const url of objectUrls) {
    URL.revokeObjectURL(url);
  }
  objectUrls = [];
}

function setBusy(value) {
  busy = value;
  input.disabled = value;
  drop.classList.toggle('is-busy', value);
  drop.setAttribute('aria-disabled', value ? 'true' : 'false');
  results.setAttribute('aria-busy', value ? 'true' : 'false');
}

function addRow(name) {
  const li = document.createElement('li');
  li.className = 'ailr-result';
  const nameEl = document.createElement('span');
  nameEl.className = 'ailr-result-name';
  nameEl.textContent = name;
  const message = document.createElement('span');
  message.className = 'ailr-result-message';
  message.textContent = msg.processing;
  li.append(nameEl, message);
  results.append(li);
  return { li, message };
}

function finishRow(row, text, kind) {
  row.message.textContent = text;
  row.li.dataset.state = kind;
}

const reasonText = (code) => msg.reasons[code] || code;

async function processFile(file, row) {
  let bytes;
  try {
    const head = new Uint8Array(await file.slice(0, 2).arrayBuffer());
    const looksJpeg = head.length === 2 && head[0] === 0xff && head[1] === 0xd8;
    if (!isJpegName(file.name) && !looksJpeg) {
      finishRow(row, msg.unsupported, 'skipped');
      return;
    }
    bytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    finishRow(row, msg.unreadable(reasonText('read')), 'error');
    return;
  }
  const result = strip(bytes);
  if (result.error) {
    finishRow(row, msg.unreadable(reasonText(result.error)), 'error');
    return;
  }
  if (result.removed === 0) {
    finishRow(row, msg.none, 'none');
    return;
  }
  const check = count(result.data);
  if (check.error || check.n !== 0) {
    finishRow(row, msg.verifyFailed, 'error');
    return;
  }
  const url = URL.createObjectURL(new Blob([result.data], { type: 'image/jpeg' }));
  objectUrls.push(url);
  finishRow(row, msg.removed(result.removed), 'removed');
  const link = document.createElement('a');
  link.className = 'ailr-download';
  link.href = url;
  link.download = file.name;
  link.textContent = msg.download;
  row.li.append(link);
}

async function run(fileList) {
  if (busy) {
    status.textContent = msg.busy;
    return;
  }
  const files = Array.from(fileList || []);
  if (files.length === 0) {
    return;
  }
  setBusy(true);
  releaseUrls();
  results.replaceChildren();
  status.textContent = msg.processing;
  try {
    let accepted = 0;
    let total = 0;
    for (const file of files) {
      const row = addRow(file.name);
      if (accepted >= MAX_FILES || file.size > MAX_FILE_BYTES || total + file.size > MAX_TOTAL_BYTES) {
        finishRow(row, msg.limit, 'skipped');
        continue;
      }
      accepted += 1;
      total += file.size;
      await processFile(file, row);
    }
    status.textContent = msg.done;
  } finally {
    input.value = '';
    setBusy(false);
  }
}

input.addEventListener('change', () => {
  run(input.files);
});

drop.addEventListener('dragover', (event) => {
  event.preventDefault();
  event.dataTransfer.dropEffect = busy ? 'none' : 'copy';
  drop.classList.add('is-over');
});
drop.addEventListener('dragleave', () => {
  drop.classList.remove('is-over');
});
drop.addEventListener('drop', (event) => {
  event.preventDefault();
  drop.classList.remove('is-over');
  run(event.dataTransfer.files);
});

// A file dropped outside the drop area must not replace this page.
window.addEventListener('dragover', (event) => event.preventDefault());
window.addEventListener('drop', (event) => event.preventDefault());
window.addEventListener('pagehide', releaseUrls);
