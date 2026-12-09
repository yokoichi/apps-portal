// 表示言語（ページの <html lang> で決まる。日本語版 index.html と英語版 en/index.html が同じコードを使う）
export const LANG = document.documentElement.lang === 'en' ? 'en' : 'ja';

// 日本語と英語の文言を並べて書き、表示中の言語のほうを返す
export const t = (ja, en) => (LANG === 'en' ? en : ja);

// 英語の数量表現（1 photo / 2 photos）
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ワーカーなど日本語で投げられるエラーを、英語版では英語にする
const ERRORS_EN = [
  [/^HEIC の画像データが見つかりませんでした$/, 'No image data was found in the HEIC file'],
  [/^HEIC のデコードに失敗しました$/, 'Failed to decode the HEIC image'],
  [/^EXIF が大きすぎるため書き込めませんでした$/, 'The EXIF data is too large to write'],
];
export const localizeError = (message) => {
  if (LANG !== 'en') return message;
  for (const [re, en] of ERRORS_EN) if (re.test(message)) return en;
  return message;
};
