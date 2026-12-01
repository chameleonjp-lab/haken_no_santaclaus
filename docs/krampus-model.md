# クランプスの3Dモデル

ゲームは襲撃時に [krampus.glb](../public/models/krampus.glb) を読み込みます。四方向から形を合わせたモデルを使い、両手は親指1本とほかの指4本を、付け根から一続きの皮膚として作りました。指の間には奥まで見通せる隙間があります。色と6つの動きも同じファイルに入っています。

| 確認画像 | 見られる箇所 |
|---|---|
| [両手の拡大](previews/krampus-hands.jpg) | 左右の手の甲と手のひら。静止した指と爪を同じ倍率で撮影 |
| [正面寄り](previews/krampus-front.jpg) | 角、目、牙、鎖、手首、鈴 |
| [背面寄り](previews/krampus-rear.jpg) | 背中のプレゼントとリボン、指とひづめ |
| [突進](previews/krampus-lunge.jpg) | 両腕を前に出したときの肩、肘、手首、指先 |

## ゲームでの使い方

上向きは +Y、正面は +Z です。モデルを動かす47本の骨のうち、左右それぞれの指に2節ずつ割り当てています。指の皮膚と爪は同じ関節に追従します。右手に奪った荷物を取り付ける位置は `GrabSocket_R`、左手は `GrabSocket_L` です。背中に結んだプレゼントは固定の装飾です。

| 動き | 元の長さ | 画面での役割 |
|---|---:|---|
| idle | 2.4秒 | 空中で待つ |
| approach | 1.2秒 | 手を出して近づく |
| telegraph | 0.9秒 | 襲撃前に体を引く |
| lunge | 0.6秒 | 腕を伸ばして突進する |
| steal | 1.2秒 | 指を閉じ、右手を引き寄せる |
| retreat | 1.4秒 | つかんだ姿勢で退く |

ゲーム側は襲撃の時刻に合わせて再生速度を変えます。荷物を取るかどうかはゲーム時計で決めます。実際の呼び出しと荷物の取り付けは [scene.ts](../src/view/scene.ts) で確認できます。

## 書き出したモデルの検査

三角形は59,232枚、描画する材質は12種類です。色を収めた画像1枚をファイルに埋め込みました。実際の頂点数、ファイル容量、動きの長さは[規模の測定結果](krampus-metrics.json)に記録しています。

- ゲームと同じ Three.js で最終ファイルを開き、左右の手の両面から撮影しました。4枚とも、横一列に5本の指と4つの隙間を確認しました。
- 6つの動きを各5姿勢で再生し、左右の爪の付け根で指との距離の変化を測りました。[描画と指の検査結果](krampus-three-validation.json)
- Blenderで同じファイルを読み直し、6つの動きの122時点で47本の骨を元データと比較しました。奪取動作の終わりには、右手の人差し指から小指までの各指先が、開始時より荷物の取り付け位置に近づきます。[骨と握りの検査結果](krampus-validation.json)

## 作り直す手順

リポジトリのルートで `npm ci` を実行し、Blender 4.3.2 と Node.js を使います。編集用の形、色、指の位置は [krampus フォルダ](../tools/characters/krampus/) にあります。元の高密度な形からゲーム用に面を減らし、関節の位置と頂点の対応を付けて書き出します。通常のゲームのビルドではこの作業は走りません。

```sh
blender -b --factory-startup --python-exit-code 1 --python tools/characters/build_krampus.py -- --skip-renders
blender -b --factory-startup --python-exit-code 1 --python tools/characters/verify_rig.py
npx playwright install chromium
node tools/characters/verify_krampus.mjs
```

最後のコマンドがブラウザーで実際に表示したモデルから確認画像を作ります。指の元の形そのものを編集するときは、同フォルダの `build-hand.py` を NumPy、SciPy、VTK のある Python 環境で実行し、`hand-shape.mjs` を更新してください。iPhone 17 Pro 実機での描画速度は未測定です。
