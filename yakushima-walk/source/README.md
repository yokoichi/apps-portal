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

## White-valley graphics study: authorship and rebuilds

The close Blender work is original. The author’s field photographs and
[the Forestry Agency's Shiratani inventory](https://www.rinya.maff.go.jp/j/suigen/hyakusen/indivisual/260227_17.html)
inform the rainforest composition. No reference images are redistributed.
Use the same headless Blender command as above with a different script
and output directory:

- `build_moss_canopy.py`: two different sculptural cedar shapes with
  physically attached twig geometry, anchored roots, and local BVH
  occlusion; `moss-boughs.ykz` is the optional bounded runtime package.
- `build_glossy_underbrush.py`: two shrubs with real individual blade
  silhouettes; `evergreen-shrubs.ykb` is loaded only near their sites.
- `build_sculpted_rocks.py -- --out DIR --relief SCAN.png`: relief is the
  CC0 Poly Haven mossy-rock displacement map credited with the materials;
  only the processed sculpture is shipped.
- `bake_moss_stems.py`: original Blender microgeometry baked offline; the
  browser loads only the optional near-surface tile.

The [Forestry Agency waterfall photo](https://www.rinya.maff.go.jp/kyusyu/yakusima_hozen_c/sizen/img/taki_hiryuu.jpg)
is a reference for the narrow, continuous granite slot; its bridge
[photo on PDF page 89](https://www.rinya.maff.go.jp/j/kokuyu_rinya/jissi/attach/pdf/jyokyo_2019-15.pdf#page=89)
is a reference for the round posts and I-section at Satsuki. Neither
changes the original walking program's measured coordinates. To exactly
retain flow outside the edited reach, regenerate with the old atlas:

```sh
node yakushima-walk/source/bake-current.mjs ./river-current.ywf /path/to/old/river-current.ywf
```

The Copernicus-derived summit settings are credited separately in
[`terrain/credits.txt`](../terrain/credits.txt). Use the Sentinel source
packer and pass its output through `pack_valley_transmittance.py` with
the same GLO-30 DEM tile the original summit generator validates. The
result's WebP alpha is physical light transmittance, not image opacity.

Apply `pack_anbo_highlights.py` last, using the 1024-square Sentinel
preview. The visible pale gravel/water sections occupy the reserved
high range of the blue channel. The original DEM and the old low-scale
glint fallback remain intact. Spectral classification did not resolve
the shaded, narrow river as open water; only the visible corridor was
traced and refined by local contrast. Do not use this as hydrology data.
