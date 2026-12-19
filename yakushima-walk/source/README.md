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

## December visual pass: forest shade and original leaf material

- The [Environment Ministry's field survey of Kusugawa](https://www.env.go.jp/content/900493093.pdf#page=12)
  describes larger edge stones, smaller shims and irregular drainage gaps.
  That informs the placed granite. The steep last approach to Taikoiwa
  is a separate unpaved scene and the route geometry is unchanged.
- The grass and rocks around the very small rainwater runnel in the
  moss grove are a scenic interpretation. It is not a waypoint, a mapped
  tributary or a substitute for the main Shiratani crossing.
- `build_midstory.py -- --out DIR --bank` produces the separate hooked
  evergreen shelf meshes. It does not replace the standard saplings.
- `bake_evergreen_blades.py -- --out DIR` creates two editable leaf vein
  surfaces and 512 KiB of binary bake channels. Run
  `pack_evergreen_blades.py --blades DIR/evergreen-blades.rgba --out flora/evergreen-cuticle.webp`
  from the app directory. The shader reads height, roughness, pigment and
  thickness; the alpha byte is not opacity. This additional map is
  borrowed by neither the base fern atlas nor the terrain scan.
- `bake_summit_crowns.py` produces 576-square RGBA exactly as shown in the
  script. The original editable vegetation and atlas contain no mapped
  imagery. The near terrain physically seats crown edge vertices against
  the actual base triangles; the deeper mountain keeps the original DEM.

Regenerate diffuse access from the current scene as follows:

```sh
node yakushima-walk/source/export_probe_geometry.mjs /tmp/white-valley-geometry
blender -b --factory-startup --disable-autoexec --python-exit-code 1 \
  --python yakushima-walk/source/bake_diffuse_field.py \
  -- --in /tmp/white-valley-geometry --out /tmp/white-valley-light --bounce
```

The bake is a sampled sky/view and one-bounce color approximation, not a
realtime path tracer. Blue stores an estimate of nearby reflected foliage,
not photo color. Only the compact light field belongs in the published
site. Regenerate if scenery or its position changes; the sky tint is
faded until after the referenced regions can appear.

## Static web delivery
Keep the readable modules with the project. Before publishing, generate
the browser entry and its content-addressed code parts at the app root:

```sh
node yakushima-walk/source/build_browser_bundle.mjs /path/to/esbuild
node yakushima-walk/source/build_browser_bundle.mjs /path/to/esbuild --check
```

The build uses esbuild 0.28.2 only during authoring. The public runtime
still uses standard WebGL2, and makes no new framework requests. Keep
`loading.js` independent so it can show the static option when the visitor
cannot load the main script. Review the diff to make sure textures,
workers, and the DEM remain lazy. Assets fetched via `new URL` continue
to resolve beside the entry (not to a different site or prefix).


The entrance cliff is authored separately from the boardwalk and water.
Shallow rock spalls overlap the exact terrain; low fern clusters only use
the dry far bank. Verify the opposite bank by turning both ways at the
entrance, rather than just looking toward the trail. Retain the clear
separation between the patchy stones on the Kusugawa trail and the
unpaved upper scramble.

Before publishing, run `node --test tests/yakushima_*.test.mjs` and serve
the repository root over HTTP. Check normal-speed arrival, the 2× and 4×
settings, turning, the previously saved volume, the JPEG view at the
summit, and the static alternative when WebGL is unavailable. Updating
static stills also requires a version change for the HTML links and the
runtime slide image. `--check` compares the live entry and all reachable
generated bundles byte for byte against a fresh pinned build.

### 太鼓岩・さつき吊り橋のそばの樹木

`build_taikoiwa_snag.py` と `build_ravine_bough.py` は Blender 4.5 LTS の
バックグラウンドモードで編集用の .blend とブラウザ用の量子化メッシュを生成する。
成果物は作業用ディレクトリへ出力し、確認後に .ykd だけを `flora/` に置く。
現地の写真をメッシュやテクスチャに転用していない。

太鼓岩の枯れ木は展望の横にあり、さつき吊り橋の常緑樹は対岸に置く。
いずれも表示範囲に近づいてから任意で読み込み、取得できないときは元からある
地形・ルート・撮影で散策を続けられる。白谷小屋の外観を調整する際は
[環境省の参考写真](https://www.env.go.jp/park/yakushima/ywhcc/tozan/huts.html)
を参照した。建物の内部は再現していない。
