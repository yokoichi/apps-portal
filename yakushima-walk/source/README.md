# 苔岩と杉の根

「苔むす森」に置く、Blenderで制作したオリジナルの立体素材です。現地写真は質感の参考にしており、撮影データや測量データは使用していません。

## 再生成する

Blender 4.5 LTSで以下を実行します。出力先は作業用ディレクトリを選んでください。

```sh
blender --background --factory-startup --disable-autoexec \
  --python-exit-code 1 --python yakushima-walk/source/build_moss_roots.py \
  -- --out ./moss-roots-build --preview
```

- `moss-roots.blend` は高解像度の岩、ベジェ曲線の根、苔、編集可能な照明を含む元データ。
- `moss-roots.glb` は軽量メッシュの交換用GLB。Blender固有の質感ノードはWeb側のシェーダーとは別です。
- `moss-roots.ykm` は本サイトでのみ使う16ビット量子化メッシュ。Blender内で形状を軽量化し、岩と根の接地の陰りをレイで計算して頂点に保存します。本サイトでは、このファイルだけを苔むす森の手前で非同期に読み込みます。
- `--preview` を省略すると、確認用のPNGをレンダリングせずに書き出します。

Webで読み込むのは `yakushima-walk/hero/moss-roots.ykm` だけです。元データやプレビューは静的サイトに置く必要がありません。YKH1ヘッダーはレコード幅・フラグ・頂点数・インデックス数を持ちます。座標はYを上としたミリ単位、頂点法線は符号付き16ビット値です。全メッシュは散策路の外側に置いています。

## Split cedar, nurse log, and root shelf
`build_deadwood.py` makes three original editable Blender collections and their
quantized `deadwood.ykd` geometry. The game adds these only near selected dry
trail shoulders, tied to the same rendered terrain used for the footpath.
The .blend is a separate authoring deliverable, not fetched by the browser.

```sh
blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
  --python build_deadwood.py -- --out /path/to/output
```
