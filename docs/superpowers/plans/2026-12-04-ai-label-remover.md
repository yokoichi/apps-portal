# AI Label Remover ページ追加 実装計画（2026-12-04）

## 目的
`https://apps.yokoichi.jp/ai-label-remover/`（日本語）と `/ai-label-remover/en/`（英語）に、
JPEG をブラウザで読み込み C2PA（APP11/JUMBF）だけを取り除いて保存し直す Web ツールを置く。
同じページから Lightroom Classic プラグイン（AI Label Remover v1.1.0）の zip も配布する。ポータルの JA/EN トップ末尾に行を追加する。

## 決定事項（ユーザー確認済み 2026-12-04）
- パス `/ai-label-remover/`、ツール＋プラグイン配布、日英両方、ポータル一覧に追加
- 処理はすべてブラウザ内。画像をサーバーへ送らない（fetch/XHR/外部スクリプト・フォント・解析タグなし）
- 対象は JPEG（.jpg/.jpeg または先頭 FF D8）。それ以外は「未対応」と表示し何もしない
- 公開（git push）はユーザーの明示指示があるまでしない

## 参照する既存実装
- C2PA 判定・除去仕様の正本: `/Users/yokoichi/claudeprojects/StripAIMetadata/AILabelRemover.lrplugin/C2PA.lua`
  と `/Users/yokoichi/claudeprojects/StripAIMetadata/docs/plan-v1.1.md`（scan / strip / count、UUID＋ラベル判定、SOS・切り詰め検査、継続セグメント）
- ページ構成・文体: `ichikeshi/index.html`・`ichikeshi/en/index.html`（製品ページ）、`index.html`・`en/index.html`（ポータル行・サポート行）
- 独自アイコンの台帳記載: `assets/portal-media.json` の x-bookmark-exporter（オリジナル SVG）
- テスト: `tests/test_portal_journeys.py`

## 作るもの
```
ai-label-remover/
├── index.html                 # 日本語（ツール＋説明＋プラグイン配布＋悪用しないお願い＋プライバシー節 id="privacy"）
├── en/index.html              # 英語（同構成）
├── assets/c2pa.js             # ES module。C2PA.lua を Uint8Array 向けに移植した純関数 scan/strip/count/isJpegName
├── assets/app.js              # ES module。UI（ファイル選択・ドロップ・処理・ダウンロード）
├── assets/tool.css            # ツール UI 用の最小スタイル（portal.css の後に読む）
└── downloads/AILabelRemover-1.1.0.zip   # StripAIMetadata/dist/AILabelRemover-1.1.0.zip のコピー
assets/portal-icons/ai-label-remover.svg # オリジナル幾何学アイコン（96x96、第三者ロゴ不使用）
tests/ai_label_remover_c2pa.test.mjs      # node --test。c2pa.js の単体テスト（合成 JPEG）
```

## c2pa.js 仕様
- C2PA.lua と同じ判定・同じエラー条件・同じ出力（バイト単位で一致すること）
- `scan(bytes) -> {segments, tailStart} | {error}`、`strip(bytes) -> {data, removed} | {error}`、`count(bytes) -> {n} | {error}`
- `removed === 0` のとき入力と同一内容を返す

## app.js の動作
- `<input type="file" accept="image/jpeg" multiple>` とドロップ領域。ファイルごとに 1 行の結果
- 各ファイル: 非 JPEG → 未対応 / strip エラー → 「読み取れませんでした（理由）」/ removed=0 → 「C2PA は含まれていません」（ダウンロードは出さない）/
  removed>0 → 出力を再 `count` し 0 件のときだけ「C2PA を n か所削除しました」＋ダウンロードリンク（`Blob` + `URL.createObjectURL`、ファイル名は元の名前のまま、MIME image/jpeg）。0 件でなければエラー表示
- 1 ファイル上限 100MB、1 回の選択（バッチ）は最大 20 ファイルかつ合計 300MB。超えた分は処理せず「上限を超えたため処理していません」と表示
- 処理は 1 件ずつ順番に。**処理中はファイル選択とドロップを無効化**し（input disabled・ドロップ時は無視して「処理中です」表示）、完了後に戻す
- 新しいバッチを始めるとき、前のバッチの結果行と Object URL をすべて破棄してから開始
- 生成した Object URL は、再選択時とページ離脱時に `revokeObjectURL`
- 表示文言は `textContent` で設定（ファイル名を innerHTML に入れない）

## ページ文言（日英）
- リード: 生成 AI 削除などで付いた C2PA（Content Credentials）の記録を、画質を変えずに取り除く
- 明記: 「C2PA の記録はまるごと削除します。AI に関する項目だけを選んで消すものではありません（撮影者・編集履歴などの来歴情報も消えます）」
- 「画像はこのブラウザの中だけで処理され、どこにも送信されません」
- 悪用しないお願い（note 記事と同趣旨: 撮影写真の小修正で AI ラベルが付く状況のためのもの。AI 画像を撮影写真と偽る目的で使わない。コンテスト・ストック・報道の申告義務はなくならない）
- 制限: JPEG のみ、不可視透かし・クラウド上の記録には影響しない
- Lightroom Classic プラグイン節: zip のダウンロードリンク（`downloads/AILabelRemover-1.1.0.zip`）、導入手順 4 行、macOS のみ・LrC 16.0.1 で確認・MIT
- プライバシー節（id="privacy"）: ツールは画像・メタデータを送信しない、アクセス解析なし、GitHub Pages のサーバーログは GitHub の取り扱いに従う
- 問い合わせ: mailto:main@yokoichi.jp
- en 版は同内容の英訳。`hreflang` / `canonical` / 言語切替は ichikeshi と同じ方式
- **共有資産のパス**: assets/ と downloads/ は `ai-label-remover/` 直下の 1 か所だけ。ja ページは `./assets/…`・`./downloads/…`、en ページは `../assets/…`・`../downloads/…` で参照する

## ポータル変更
- `index.html` / `en/index.html` の `portal-list` 末尾（Video Fixer の後）に行を追加: 名前「AI Label Remover」、用途「写真から、C2PA（Content Credentials）の記録を削除。」（en は英訳）、プラットフォーム「Web・Lightroom」、アイコン `assets/portal-icons/ai-label-remover.svg`
- サポート行に AI Label Remover（プライバシー: ja ポータルは `./ai-label-remover/#privacy`、en ポータルは `../ai-label-remover/en/#privacy`、お問い合わせ mailto）
- `assets/portal-media.json` にアイコンを追記（kind icon、sha256、owner_verified true、source はオリジナル SVG である旨）
- README.md に URL を 1 行追加

## テスト変更（tests/test_portal_journeys.py）
- ルート行の期待値を 9 件に（ja・en の両テスト）
- リンク解決テストの対象に ai-label-remover の 2 ページを追加
- 新テスト: ツールページの script はすべて、URL 解決後に `/ai-label-remover/assets/` 配下となる `type="module"`、外部オリジンの script/link/img なし、`fetch(` / `XMLHttpRequest` / `navigator.sendBeacon` が app.js・c2pa.js に含まれない、zip リンク先ファイルが存在、悪用しないお願いと「送信されません」の文言が両言語にある
- `tests/protected-baseline.json` が守るファイルは変更しない

## 受け入れ条件
1. `python3 -m unittest discover -s tests` exit 0（既存 23 件＋新規）
2. `node --test tests/ai_label_remover_c2pa.test.mjs` exit 0。ケースは StripAIMetadata/tests/test_c2pa.lua と同等（単一・分割・非 c2pa ラベル・UUID 違い・C2PA なし不変・SOI なし・長さ超過・不正マーカー・SOS 切れ・SOS なし・フィル・SOS 以降一致・count）
3. メイン確認: 実写 fixture（StripAIMetadata/tests/fixtures/c2pa_sample.jpg、リポジトリには入れない）を c2pa.js で処理した結果が luajit の C2PA.lua の出力とバイト一致
4. ブラウザで `python3 -m http.server` 配信し、実写 fixture を選択 → ダウンロード → C2PA 0 件（メイン確認）
5. `git diff --check` クリーン、`rg -n "TODO|PLACEHOLDER|localhost" ai-label-remover` ヒットなし
