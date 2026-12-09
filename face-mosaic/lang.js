// 顔モザイク加工：表示言語の自動判定（日本語版・英語版の両方で読み込む。外部への通信はしない）
// - 日本語版を開いたとき、言語を選んだ記録がなく、ブラウザの言語が英語系なら英語版へ移る（location.replace で履歴を残さない）
// - 「English」「日本語」のリンクを選ぶと、その選択をこのブラウザ（localStorage）に記録し、次回からはそれに従う
// - 英語版からは自動で移動しないので、行き来のループは起きない。日本語へのリンクには ?lang=ja を付け、
//   localStorage が使えない環境でも日本語版にとどまれるようにしている
(() => {
  const KEY = 'face-mosaic-language';
  const valid = (v) => v === 'ja' || v === 'en';
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch (_) { /* 保存できなくても表示は続ける */ } };

  const remember = (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a[data-lang-choice]') : null;
    if (a && valid(a.getAttribute('data-lang-choice'))) save(a.getAttribute('data-lang-choice'));
  };
  document.addEventListener('click', remember, true);
  document.addEventListener('auxclick', remember, true);

  const englishPage = /\/en\/(index\.html)?$/.test(location.pathname);
  const params = new URLSearchParams(location.search);
  const explicit = params.get('lang');
  if (valid(explicit)) save(explicit);
  if (englishPage) return;

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (_) { /* 読めなければ記録なしとして扱う */ }
  if (explicit === 'ja' || saved === 'ja') return;
  if (/bot|crawler|spider|slurp/i.test(navigator.userAgent || '')) return; // 検索エンジンには日本語版をそのまま見せる

  const browserEnglish = /^en\b/i.test(String(navigator.language || ''));
  if (explicit === 'en' || saved === 'en' || browserEnglish) {
    params.delete('lang');
    const q = params.toString();
    location.replace(new URL('./en/', location.href).pathname + (q ? '?' + q : '') + location.hash);
  }
})();
