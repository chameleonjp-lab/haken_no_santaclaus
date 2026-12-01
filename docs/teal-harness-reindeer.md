# 青緑の肩当てを着けた配達トナカイ

承認されたThree.jsモデルを、33個の関節を使って動かせるGLBにしました。正面は +Z、上は +Y で、最も低い蹄が高さ0に来ます。描画は1メッシュ・1材質です。94,998頂点、184,600三角形で、元絵の陰影を含む表面画像を同梱しています。

[GLBモデル](../public/models/reindeer-teal-harness.glb) ／ [GLBを読み直した4方向の撮影画像](previews/teal-reindeer/glb-four-views.png) ／ [ボーンの位置と速歩の確認画像](previews/teal-reindeer/armature-and-trot.jpg)

## 動かせる部位

胴から首・頭、両耳、尾につながる関節があります。角・目・鼻は頭に追従します。左右の前脚は肩甲骨から肩、肘、手根、球節、蹄へ、後ろ脚は股、膝、飛節、球節、蹄へつながります。各蹄の二つの指は一緒に動きます。同梱の `Trot` は、対角にある脚を組にして動かす0.8秒のその場での速歩です。ゲーム内で使うレンタル種別は未指定です。

## 確認結果

GLB内部の頂点・三角形・色・表面画像の座標と画像データを、承認版のモデルと照合しました。4方向とも同じ推定カメラで撮り直し、承認版との画像差を計算すると、対象が写る画素の色の差は0〜255の値で平均0.003でした。

33個すべての関節について、読み戻した座標から意図した部位の表面を6方向に調べ、中心が内側にあることを確認しました。Three.jsで各関節を個別に回し、担当する頂点が動くことと、片脚を動かしたときに反対側の蹄が元の位置にとどまることを確認しました。速歩の4時点を再生し、4本すべての蹄の移動とループ両端の回転の一致も確認しました。

[関節別の位置検査](previews/teal-reindeer/rig.json) ／ [動作検査](previews/teal-reindeer/motion.json)

カラー元画像に対する全身の輪郭の重なりは85.27〜89.99%です。元画像との全部位98%には届いておらず、形と色の両方で98%に達した範囲は60件中0件です。この形状について承認を受けました。

[カラー元画像との比較](previews/teal-reindeer/reference-comparison.jpg) ／ [部位別の測定値](previews/teal-reindeer/reference-measurements.csv)

## 再生成

`tools/characters/teal-reindeer/surface.npz` は承認版の頂点、三角形、部位番号、色と表面画像の座標を収めた編集用データです。リポジトリのルートで次の順に実行できます。書き出しと位置検査にはPythonとNumPy、再撮影にはプロジェクトのThree.js、Python版Playwright、Chromium、Pillowを使います。必要に応じて `CHROMIUM_EXECUTABLE` でChromiumの実行ファイルを指定できます。

```sh
python tools/characters/teal-reindeer/build.py
python tools/characters/teal-reindeer/verify.py docs/previews/teal-reindeer/rig.json
python tools/characters/teal-reindeer/capture.py
```
