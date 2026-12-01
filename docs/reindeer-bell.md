# 鈴付きトナカイ

赤い胸帯と緑の肩当て、3個の鈴を付けたトナカイです。ゲーム用のモデルには表面画像と、その場で一歩ずつ脚を運ぶ歩行動作を同梱しました。

[GLBモデル](../public/models/reindeer-bell.glb) · [4方向の写真](previews/reindeer-bell/four-views.png) · [歩行のアニメーション](previews/reindeer-bell/walk.gif) · [ボーンの配置図](previews/reindeer-bell/bones.png)

## 形と画角

元画像の目、角、鈴、ひづめを目印に、撮影の向き、位置、倍率を4方向で推定しました。書き出したGLBをThree.jsで読み直し、同じ撮影設定で1536×1024の四面図に戻しました。下表の値は、元画像とモデルの輪郭が重なる面積を、どちらかにトナカイが写る面積で割って求めました。背景と足元の影は対象から外しました。

| 元画像と比べた向き | 全身の輪郭が重なった割合 |
| --- | ---: |
| 左上・斜め前 | 92.09% |
| 右上・左向き | 94.62% |
| 左下・背面 | 93.71% |
| 右下・右向き | 95.40% |

全ての部位で98%という当初の目標には届いていません。角の分岐、鈴の縁、脚先の重なりに差が残ります。今回のPRには確認済みの形を収録しました。書き出しの前後でも輪郭を比較し、4方向すべてで画素が一致しました。

[元画像とモデルを並べた比較](previews/reindeer-bell/comparison.jpg) · [部位別の比較表](previews/reindeer-bell/measurements.csv) · [枝角・耳・尾・鈴を切り出した比較](previews/reindeer-bell/visible-parts.json)

## 骨組みと歩行

体は32,202頂点、60,406三角形です。長さの単位はメートル、上向きは+Y、鼻先は−X、トナカイの左側は+Zです。表面は1枚の2048×2048画像にまとめました。胴、首、頭、両耳、四肢、尾、鈴を35本のボーンで動かします。角は頭に固定しました。歩行は `Walk` という1.32秒のループです。

GLBを読み直し、35本すべての関節の中心が想定した部位の表面の内側にあることと、親子の接続を確認しました。配置図の青はトナカイの左、赤は右、灰色は体の中心、金色は鈴です。歩行を64時点で測定し、地面を踏む間のひづめと地面のずれは最大0.024mm、脚を上げたときの最大の高さは各脚で約7.3cmでした。

[各関節の位置と歩行の検証記録](previews/reindeer-bell/roundtrip.json)

## 確認手順

リポジトリのルートで依存パッケージとPlaywrightのChromiumを用意すると、登録したGLBを単独で検証できます。撮影画像と検証記録を作業先に出力します。

```sh
npm ci
npx playwright install chromium
node tools/characters/reindeer-bell/verify.mjs public/models/reindeer-bell.glb \
  tools/characters/reindeer-bell/cameras.json /tmp/reindeer-bell-check
```

元画像から形状を作り直す場合は、Python 3.10以降、NumPy、SciPy、Pillow、VTK、C++コンパイラ、日本語フォントのNoto Sans CJKも使用します。`VTK_PYTHON` にはVTKが使えるPythonを、`CHROMIUM_BIN` には任意のChromiumの実行ファイルを指定できます。

```sh
bash tools/characters/reindeer-bell/rebuild.sh
```
