# 大きな枝角と胸鈴のトナカイ

承認を受けた立ち姿を、ゲーム用のGLBモデル素材として追加した。前は−X、上は+Y、トナカイ自身の左は+Z。ファイルに表面画像を埋め込み、29,542頂点、46,268枚の三角形、36個のボーンを収めた。ゲーム画面への組み込みは別作業になる。

[GLB本体](../public/models/broad-antler-reindeer.glb) ／ [GLBから撮影した四面図](previews/broad-antler-reindeer/glb-four-views.jpg) ／ [関節の配置](previews/broad-antler-reindeer/joints.jpg) ／ [動かした姿勢](previews/broad-antler-reindeer/poses.jpg)

## 動かせる部位

骨盤から背骨、胸、首、頭へつながる。左右の角は頭に固定している。左右の耳、尾の3か所、胸と両脇の鈴には、それぞれ回転できる支点を設けた。前脚は肩甲部・肩・肘・手根・球節・ひづめ、後ろ脚は股・膝・飛節・球節・ひづめで曲げられる。左右の名前は `_L` と `_R` で区別する。読み込んだ `gltf.scene` 全体を同じ親に追加し、例えば `getObjectByName('ForeElbow_L')` で左前脚の肘にアクセスできる。

## 確認結果

GLBをディスクから読み直し、36個の支点がそれぞれ対応する立体の内側にあることを確認した。前脚と後ろ脚を構成する22区間は、各区間を17点で検査した。個別に左右の前後脚・首・両耳・尾・鈴3個を回転し、それぞれの対象が動き、検査用に固定した部位が静止することを確認した。動作確認画像には首振り、対角の脚の屈伸、尾振りを収めた。

承認済みのThree.jsモデルとGLBを同じ4台のカメラと照明で撮影した。三角形と静止姿勢の頂点座標は書き出し時に保持され、ボーンを適用して読み戻した頂点の最大変位は0.000000094 mだった。4方向の合計1,523,712画素中、色が変わったのは463画素。3段階を超える色の差は89画素だった。

[支点・脚の区間別の測定結果](previews/broad-antler-reindeer/placement.json) ／ [読み戻しと変形の測定結果](previews/broad-antler-reindeer/verification.json)

元のカラー画像との全体輪郭の重なりは、斜め前89.96%、左側面91.26%、後面91.30%、右側面92.77%。各部位98%には達しておらず、この形で進める承認を受けた。元画像の部位境界は図上で推定した。

[元画像とモデルの比較](previews/broad-antler-reindeer/reference-comparison.jpg) ／ [9部位の一致度](previews/broad-antler-reindeer/reference-scores.csv)

## 再生成と検査

リポジトリ直下から以下を実行する。書き出しにはPythonとNumPy、位置検査には追加でVTKを使う。

```sh
python tools/characters/broad-antler-reindeer/build.py
python tools/characters/broad-antler-reindeer/check-placement.py
```

`npm ci` 後に `npm run dev` で表示されたゲームのページを開く。ブラウザの開発者コンソールで以下を実行すると、同じGLBをThree.jsで読み直し、動作検査と4方向の撮影を再現できる。戻り値には計測値と撮影画像が入っている。

```js
const { inspect } = await import(new URL("tools/characters/broad-antler-reindeer/check.mjs", document.baseURI));
const captures = await inspect();
console.table(captures.report.isolatedJoints);
```
