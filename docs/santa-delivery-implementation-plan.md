# 派遣のサンタクロース｜実装計画書

2026年12月3日（日本時間）／v1.1（注文一覧と積み込み）

## 今回の実装と受入条件

倉庫で今回の配達先を結ぶ道を描き、飛行中は自分で操縦する。要件の値と境界条件は[要件仕様書](santa-delivery-requirements.md)に記載した。

| 対象 | 変更前 | 今回の実装と確認方法 |
|---|---|---|
| 受注・積み込み（T05〜T09） | 常設の注文札と包みの照合 | 専用画面を縦にスクロールし、更新後も受注済みの注文と荷物を保つ。倉庫でまとめて積み込む。 |
| 町・住所（T01、T06、T30、T31） | 12軒に固定 | 8ブロック各25軒。注文、3Dの住宅、屋根の判定、端末の地図で同じ住所を使う。全住所が勤務内に掲示され、全レンタルで各戸へ届くことを調べる。 |
| 道と端末（T10、T21、T23、T24、T31） | 家の順を選んで経路を自動生成 | 指で倉庫から描き、すべての訪問先を通ると確定できる。途中の曲がり角、逆順、描き直し、未完の線、6件満載を試す。 |
| 操縦・配達（T11〜T14、T29、T32） | 経路上を移動して横・縦へ回避 | 小地図が次の地点への方角と距離を示す。次の屋根の水平6m以内で配達する。最高高度24mと隣の家での判定を確かめる。曲がり角で手を放しても直進し、左右入力で初めて曲がることと、通り過ぎた後の再接近を試す。 |
| 襲撃・帰路（T33〜T38） | 予告間隔は約3.48〜3.98秒。接近中に狙いを更新 | 離陸後4秒から、出現可能な区間で約1.74・1.99・1.87秒間隔を繰り返す。各敵は出現時に向きを決めて直進する。旋回・昇降時の軌道、2体分の警告と同時接触、塔の近くと町の端からの出現延期、空荷での帰還を確認する。 |
| SNS共有（T23） | ゲームの共有カード | サンタ2人の足元、左向きのソリの前端とトナカイの引き綱を幅360ピクセルで確認する。SNSとXの画像指定から同じ1200×600ピクセルのJPEGが開くことを確かめる。 |
| 保存・外部送信（T19、T20、T26〜T28） | 自動操縦時代の成績 | 既存の送信待ちは当時の版で再送する。手動操縦の記録を別の版に保存し、得点表の混在を防ぐ。 |

### 以前の計画と検査番号の対応

以下は v0.9 時点の制作記録。自動操縦・襲撃方向・町の構成に関する旧手順は、新しい表と要件 R12・R13・R30〜R36 に引き継いだ。

> 実装担当へ：ゲーム本体の実装を別途依頼された段階で `superpowers:subagent-driven-development` または `superpowers:executing-plans` を使い、各段階のチェック項目を進める。本書の更新ではゲーム本体の実装を開始しない。

**目的：** 倉庫で包みを照合し、端末で決めた順に自動飛行するそりを左右・上下へ動かしてクランプスを避け、光る屋根へ届ける夜限定の派遣サンタのゲームを作る。
**構成：** 注文、荷物、勤務時計、指定順、現在の飛行区間、回避、襲撃、点数を一つの状態として更新する。Three.jsの三人称画面と模型の動作は確定状態を読み取り、配送や盗難を発生させない。通常帰還と帰還省略は同じ経路・時刻処理を使う。
**技術の提案：** Three.js、Vite、TypeScript、Vitest、Playwright。今回作成した実物はクランプスの動く3Dモデルと再生成・検査資料。素材単体のThree.js読込・動作検査は実施済みだが、ゲーム本体・依存設定・ゲームの結合検査は未作成。
**要件の正本：** [要件仕様書 v0.8](santa-delivery-requirements.md)。[調査資料](uber-eats-delivery-research.md)、[検証記録](santa-delivery-review.md)、[モデル仕様](krampus-model.md)も読む。

## 1. 全段階で守る条件

パス、型、関数の名前は実装案である。遊び方と値は要件を正本とし、調整時は制作データ・検査・ルール版も同時に変える。カメラ、経路、速度、得点、襲撃、性能の数値は未実測の試作値である。

| 項目 | 実装する内容 |
|---|---|
| 世界と範囲 | 架空の子どもの願い、包装する倉庫1か所、夜限定の派遣サンタ、4品、12軒。敵はクランプス1種。実在する子どもの情報は使わない。 |
| レンタル | 大型6件・9m/秒、中型4件・12m/秒、小型2件・18m/秒。初期表示は中型。未受取も担当枠へ数え、開始時に種類・容量・自動前進速度を固定する。 |
| 時計と札 | ゲーム内21:00〜24:00、勤務経過360秒。1秒をゲーム内30秒へ換算し、停止を除き、帰還で省略した時間を含める。3札、寿命8/10/12秒、受注と失効の直後に補充する。 |
| 受取と順番 | 注文・家・品を照合し、荷物ごとに`pickedUpAt`を一度だけ保存する。家単位の訪問順へ全搭載注文をまとめ、出発前に確定。飛行中は閲覧だけ。 |
| 視点と飛行 | 通常は右2.5m・後ろ5m・上3m、運転時は右2m・後ろ8m・上5m、縦画角55度、約0.35秒で追従。進行方向は自動。基準高度12m、左右±4m・上下±2m、横4m/秒・縦2.5m/秒。 |
| 配送と接続 | 現在区間の対象家だけ、水平6m以内・高さ10〜14mで完了。同家複数は注文番号順。完了時刻と区間終端を分け、残りを飛んでから次区間へつなぐ。終端前1秒は中央誘導、区間間は0.5秒の向き変更。 |
| 事故 | 半径1.25mの球で建物へ接触したら30点減点。前進を止め0.4秒で中心へ戻す。全障害物から球外縁が0.1m以上離れた状態を0.5秒保つまで回避を無効にする。 |
| 襲撃と盗難 | 同時1体、左→右→前→後ろ→上空。攻撃可能な飛行を便内で6/8/5秒の順に繰り返しで候補、予告1.5秒・突進0.5秒・退去1秒。予告時の回避位置に半径1.4mの危険円を固定。1襲撃1個まで、盗難1個90点減点。 |
| 空荷と帰還 | 最後の搭載包みがなくなった瞬間に襲撃を取り消す。配達成功と盗難を区別する。安全帰還・帰還省略・安全な夜景周回では襲撃、事故、配送加点を生じさせない。未受取注文があっても空荷なら利用できる。 |
| 採点 | 1配達`100 + max(0, 60 − floor(deliveredAt − pickedUpAt))`。ノルマ8件、不足1件80点。事故と盗難も引き、勤務中の負点を保持して最終スコアだけ0以上にする。 |
| 画面と言語 | iPhone 17 ProのSafari縦横、402×700、主要操作44×44表示ピクセル以上。15言語は`ja/en/es/pt-BR/zh-Hans/fr/de/ko/ru/it/zh-Hant/id/tr/vi/th`。 |
| 群衆と記録 | 通常は作業員12人＋他サンタ24人。低画質も他サンタ24人＋作業員6人以上。名前任意、開始は1勤務1回、名前ありの確定結果、上位30件、詳細500人単位、同点同順位、自己ベスト。 |
| 今回と初回の対象外 | 今回は設計資料と指定モデルまで。ゲーム制作は別工程。初回ゲームには手動投下、順番の自動最短化、荷物を持った途中帰還、飛行中の順序変更、町中の徒歩、別の敵、実在プレイヤーとの競争を入れない。 |

### 独立レビューで特に確認する入力

| 起こり得る問題 | 担当段階・検査 |
|---|---|
| 入替え前の札、受取ボタン、帰還表示で触れた指が、新しい対象や経路へ作用する | S03・S09／T05・T22・T35 |
| 配達や盗難で先頭の家が消えた瞬間、そりが次の区間へ飛ぶ、後続の家へ先に配る | S04・S05・S06／T09・T31・T32 |
| 描画の中断、同時配達、最後の包みで、見えていない盗難や二重減点が起きる | S05・S06／T15・T16・T33・T34・T38 |
| 帰還省略で時計・札を作り直す、実時間を二重加算する、360秒で受取画面を挟む | S07／T35・T36 |
| 模型の動作・画質・保存応答が、移動、盗難、開始回数、現在の結果を変える | S08・S10／T20・T24〜T26・T37 |

## 2. 作成するファイルと責任

### 今回の素材と、今後のゲームを区別する

`public/models/krampus.glb`、`tools/characters/build_krampus.py`、`tools/characters/verify_krampus.mjs`、`docs/krampus-model.md`、`docs/krampus-three-validation.json`、`docs/previews/`の確認画像は今回の変更で作成した。Three.js 0.187.0での読込、6動作30姿勢、47骨、Root・手の取付点、停止/再開、尺調整、解放を素材単体で確認済み。実施内容の正本は[モデル仕様](krampus-model.md)と[素材の確認結果](krampus-three-validation.json)とする。S08はゲームの状態へ結び付ける将来の工程であり、素材の作成を未着手として数え直さない。

以下は今後作るゲームのファイル。操作部分はHTMLとCSS、町・人物・敵はThree.jsで描く。背景と模型へ業務状態を書き換える参照を渡さない。

| パス | 責任 |
|---|---|
| `package.json`, `package-lock.json`, `.nvmrc`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts` | 依存・実行環境・型検査・ビルドを固定する。 |
| `index.html`, `src/main.ts`, `src/app/controller.ts` | 起動、入力の時刻、最後に提示した状態、表示中断停止、状態更新と通知をまとめる。 |
| `src/domain/types.ts`, `src/domain/rules.ts` | 共通型と要件の値を定義する。 |
| `src/domain/run.ts`, `src/domain/clock.ts` | 準備、開始、勤務時計、停止、終了、明示した時間送りを管理する。 |
| `src/domain/offers.ts`, `src/domain/orders.ts`, `src/domain/pickup.ts` | 3札、注文列、容量、照合受取、注文と包みの終端を管理する。 |
| `src/domain/vehicle.ts`, `src/domain/route.ts` | 召喚・乗降、家単位の指定順、確定版、現在区間と次の行先を管理する。 |
| `src/domain/path.ts`, `src/domain/flight.ts`, `src/domain/collision.ts`, `src/domain/delivery.ts` | 曲線上の距離、自動前進、回避、区間接続、球の接触、配送域への到達を計算する。 |
| `src/domain/attacks.ts`, `src/domain/return.ts` | 襲撃可能時間、5方向、危険域、固定した対象、安全帰還・省略・鑑賞を管理する。 |
| `src/domain/settlement.ts` | 配達、事故、盗難、ノルマ、帰還省略の記録と結果を一度だけ確定する。 |
| `src/content/town.ts`, `src/content/orders.ts`, `src/content/routes.ts`, `src/content/validate.ts` | 町、注文列、全順序対の経路、鑑賞周回と整合性を管理する。 |
| `scripts/build-routes.ts` | 固定した家・障害物から安全経路と距離表を生成し、曲線化後の検査を通して制作データへ出力する。 |
| `src/view/scene.ts`, `src/view/camera.ts`, `src/view/characters.ts`, `src/view/krampus.ts` | 倉庫、町、三人称カメラ、人物と既存モデルの読込・動作切替・解放を行う。 |
| `src/view/crowd.ts`, `src/view/audio.ts` | 他サンタと作業員、夜景中の配達演出、確定通知の音を描く。 |
| `src/input/pointer.ts`, `src/input/keyboard.ts`, `src/input/lifecycle.ts` | 指とキーの担当、対象IDと経路版、取消・回転・非表示時の入力解除を扱う。 |
| `src/ui/screens.ts`, `src/ui/styles.css`, `src/i18n/index.ts`, `src/i18n/messages/*.json` | ホーム、レンタル、3札、受取、配達順、予告、帰還、結果、順位を15言語で表示する。 |
| `src/storage/local.ts`, `src/storage/outbox.ts`, `src/integration/ranking.ts` | 設定・成績・送信待ちを保存し、確認した外部契約へ変換する。 |
| `src/share/x.ts`, `src/config/public.ts`, `public/og-image.png` | 共有文、確認済みの正規URL、共有画像を持つ。 |
| `tests/domain/*.test.ts`, `tests/content/*.test.ts`, `tests/integration/*.test.ts` | 状態、制作データ、保存・通信の境界を検査する。 |
| `tests/browser/*.spec.ts`, `playwright.config.ts`, `scripts/check-docs.mjs` | 通常画面の操作と文書の対応を検査する。 |
| `.github/workflows/ci.yml`, `docs/integration-contract.md`, `docs/validation-results.md` | 自動検査、外部契約、実機・性能・難易度・公開の結果を分けて記録する。 |

## 3. 状態・関数・時刻の契約

### 状態の正本

時刻は勤務開始からの経過秒、位置はメートル。`now`は停止を除き、帰還省略を含む。家・注文・包みを表示名で照合せず識別子で区別する。注文番号は`runId`と通し番号`n`に、包みはその注文に一意に結び付ける。以下の型はこの節だけで参照が完結する実装案である。

```ts
type Id = string;
type Sec = number;
type Vec3 = Readonly<{ x: number; y: number; z: number }>;
type Offset = Readonly<{ lateral: number; vertical: number }>;
type Gift = 'bear' | 'train' | 'book' | 'ball';
type ReindeerType = 'large' | 'medium' | 'small';
type Rental =
  | Readonly<{ reindeerType: 'large'; capacity: 6; forwardSpeed: 9 }>
  | Readonly<{ reindeerType: 'medium'; capacity: 4; forwardSpeed: 12 }>
  | Readonly<{ reindeerType: 'small'; capacity: 2; forwardSpeed: 18 }>;
type SlotIndex = 0 | 1 | 2;
type Offer = Readonly<{ orderId: Id; n: number; houseId: Id; gift: Gift;
  openedAt: Sec; expiresAt: Sec }>;
type OfferSlots = [Offer | null, Offer | null, Offer | null];
type Expiry = Readonly<{ slotIndex: SlotIndex; orderId: Id; expiresAt: Sec }>;
type Order = { orderId: Id; n: number; houseId: Id; gift: Gift; acceptedAt: Sec;
  phase: 'awaitingPickup' | 'carrying' | 'delivered' | 'stolen' | 'handedOver';
  parcelId: Id | null; pickedUpAt: Sec | null };
type PackageLabel = Readonly<{ packageId: Id; orderId: Id; houseId: Id; gift: Gift }>;
type Parcel = { parcelId: Id; orderId: Id; houseId: Id; gift: Gift;
  phase: 'carried' | 'delivered' | 'stolen' | 'handedOver' };
type Sortie = Readonly<{ sortieId: Id; departedAt: Sec; parcelIds: readonly Id[] }>;
type RouteStop = Readonly<{ houseId: Id; orderIds: readonly Id[] }>;
type RoutePlan = { version: number; stops: RouteStop[]; confirmed: boolean };
type CubicCurve = Readonly<{ p0: Vec3; p1: Vec3; p2: Vec3; p3: Vec3 }>;
type ArcSample = Readonly<{ distance: number; curveIndex: number; t: number }>;
type FlightPath = Readonly<{ pathId: Id; fromNodeId: Id; toNodeId: Id;
  curves: readonly CubicCurve[]; arcTable: readonly ArcSample[]; length: number }>;
type PathPose = Readonly<{ position: Vec3; forward: Vec3; right: Vec3 }>;
type FlightLeg = Readonly<{ pathId: Id; targetHouseId: Id | null }>;
type Centering = Readonly<{ startedAt: Sec; endsAt: Sec; from: Offset;
  reason: 'terminal' | 'empty' | 'accident' }>;
type Turning = Readonly<{ startedAt: Sec; endsAt: Sec; fromForward: Vec3;
  toForward: Vec3; nextLeg: FlightLeg }>;
type FlightMode = 'delivery' | 'safeReturn' | 'sightseeing';
type Flight = { mode: FlightMode; pendingMode: 'safeReturn' | 'sightseeing' | null;
  leg: FlightLeg; distance: number; offset: Offset; input: Offset;
  centering: Centering | null; turning: Turning | null;
  sightseeingNextNode: number };
type Vehicle = { phase: 'warehouse' | 'summoning' | 'summoned' | 'boarding' | 'flying' | 'landing';
  completesAt: Sec | null; position: Vec3; forward: Vec3; flight: Flight | null };
type CollisionEpisode = { armed: boolean; clearSince: Sec | null;
  recoveringUntil: Sec | null; touchingIds: readonly Id[] };
type AttackDirection = 'left' | 'right' | 'front' | 'back' | 'above';
type Attack = { attackId: Id; n: number; direction: AttackDirection;
  phase: 'telegraph' | 'lunge' | 'retreat'; targetOrderId: Id; targetParcelId: Id;
  dangerCenter: Offset; warnedAt: Sec; strikeAt: Sec; endsAt: Sec;
  theftAttempted: boolean };
type AttackState = { nextIndex: number; eligibleSec: Sec; current: Attack | null };
type Receipt = Readonly<{ runId: Id; orderId: Id; parcelId: Id; houseId: Id;
  pickedUpAt: Sec; deliveredAt: Sec; elapsedSec: Sec; basePoints: 100; speedPoints: number }>;
type Accident = Readonly<{ accidentId: Id; at: Sec; obstacleIds: readonly Id[]; penalty: 30 }>;
type Theft = Readonly<{ theftId: Id; attackId: Id; runId: Id; orderId: Id;
  parcelId: Id; at: Sec; penalty: 90 }>;
type ReturnQuote = Readonly<{ routeVersion: number; fromSec: Sec;
  arrivalAt: Sec; durationSec: Sec; remainingLeg: FlightLeg; returnPathIds: readonly Id[] }>;
type ReturnSkip = Readonly<{ commandId: Id; routeVersion: number; fromSec: Sec;
  toSec: Sec; skippedSec: Sec; reachedWarehouse: boolean }>;
type Result = Readonly<{ runId: Id; rulesVersion: string; scenarioId: string; rental: Rental;
  reason: 'timeout' | 'retired'; delivered: number; basePoints: number; speedPoints: number;
  accidents: readonly Accident[]; accidentPenalty: number; thefts: readonly Theft[];
  theftPenalty: number; quotaShortfall: number; quotaPenalty: number; evaluationTotal: number;
  finalScore: number; receipts: readonly Receipt[]; returnSkips: readonly ReturnSkip[];
  skippedSec: Sec }>;
type RunState = { runId: Id | null; rulesVersion: string; scenarioId: string;
  phase: 'ready' | 'active' | 'paused' | 'finished'; now: Sec; rental: Rental;
  nextOrderIndex: number; offers: OfferSlots; orders: Record<Id, Order>; parcels: Record<Id, Parcel>;
  currentSortie: Sortie | null; route: RoutePlan; vehicle: Vehicle;
  collision: CollisionEpisode; attacks: AttackState;
  receipts: Receipt[]; accidents: Accident[]; thefts: Theft[]; returnSkips: ReturnSkip[];
  processedCommandIds: Set<Id>; result: Result | null };
type Effect =
  | { type: 'started'; runId: Id }
  | { type: 'delivered'; receipt: Receipt }
  | { type: 'accident'; accident: Accident }
  | { type: 'attackWarning'; attack: Readonly<Attack> }
  | { type: 'stolen'; theft: Theft }
  | { type: 'cargoEmpty'; deliveredAll: boolean; stolenCount: number }
  | { type: 'quotaReached'; runId: Id }
  | { type: 'returnSkipped'; record: ReturnSkip }
  | { type: 'finished'; result: Result }
  | { type: 'notice'; messageKey: string; orderId?: Id };
type Transition = Readonly<{ state: RunState; effects: readonly Effect[] }>;
type CommandBody =
  | { type: 'acceptOffer'; payload: { slotIndex: SlotIndex; orderId: Id } }
  | { type: 'receiveParcel'; payload: { orderId: Id; packageId: Id } }
  | { type: 'setRouteOrder'; payload: { houseIds: readonly Id[]; routeVersion: number } }
  | { type: 'confirmRoute'; payload: { routeVersion: number } }
  | { type: 'setEvasion'; payload: Offset }
  | { type: 'skipReturn' | 'sightsee' | 'returnNormally'; payload: { routeVersion: number } }
  | { type: 'summon' | 'backToWarehouse' | 'board'; payload: { routeVersion: number } }
  | { type: 'pause' | 'resume' | 'retire' };
type Command = Readonly<{ id: Id; runId: Id; at: Sec }> & CommandBody;
```

`RoutePlan.stops`はまだ荷物が残る家の順序である。配達・盗難で空になった家はここから除くが、`Flight.leg`は現在区間の終端まで保持する。現在の配送対象は`Flight.leg.targetHouseId`であり、配達後に`stops[0]`が次の家になっても途中からその家を配送対象へ切り替えない。将来区間は残る家の相対順を保って接続し直す。

`route.version`は受取、順序編集・確定、訪問先除去、区間・モード切替で増やす。距離が毎フレーム進んだだけでは増やさない。`ReturnQuote`は表示用の見積りであり、確定時には命令の時刻・経路版を照合して同じ経路から計算し直す。古い見積りの時刻へ巻き戻さない。

未完了数は`awaitingPickup + carrying`、搭載数は`carried`から求める。`stolen`は終端であり、再受取・配達・終了時引継ぎの対象にしない。出発時に便番号と全搭載包みIDを`currentSortie`へ固定し、空荷通知の成功/盗難個数はその一覧だけから求める。前便の盗難は勤務全体の結果へ残すが、今回の成功通知へ混ぜない。`pickedUpAt`は受取成功時だけ設定し、乗降や順序編集で変えない。勤務中は3札を埋め、準備前と終了後だけ空にできる。

### 外部へ渡す関数

表の`state`は`RunState`、`at/toSec`は`Sec`。入力の受付は`applyCommand`へ統一し、個別関数はその検査可能な内部処理として公開する。成功後の描画・音・保存は`effects`だけを読み取る。

| 関数／定義先 | 入力 → 出力・条件 |
|---|---|
| `createReadyState(): RunState`／`run.ts` | 中型を表示する準備状態。勤務時計と開始記録は動かさない。 |
| `startRun(state, runId: Id, reindeerType: ReindeerType, ready: {scene: boolean; input: boolean; content: boolean}): Transition`／`run.ts` | 描画・入力・経路検査の完了を確認し、種類を固定、3札を掲載、開始を1回通知。 |
| `advanceTo(state, toSec): Transition`／`clock.ts` | 予定イベントと移動を時刻順に進める。保留入力列は持たない。停止中は不変。360秒未満の出来事を解決して終了する。 |
| `applyCommand(state, command: Command): Transition`／`run.ts` | 別runId、重複、過去時刻、停止中の業務操作、終了後、古い対象・経路版を拒否する。 |
| `refillSlots(state, slotIndices: readonly SlotIndex[], at): Transition`／`offers.ts` | 空枠を0→1→2順に補充し、枠ごとに通し番号を1つ進める。 |
| `expireOffer(state, expiry: Expiry): Transition`／`offers.ts` | 枠・注文ID・期限の一致を再検査し、同時失効をまとめてから補充する。 |
| `acceptOffer(state, slotIndex: SlotIndex, orderId: Id, at): Transition`／`orders.ts` | 掲載期限より前、同じ札、未完了数が容量未満。担当だけ作って札を補充。 |
| `makePickupChoices(order: Order): readonly PackageLabel[]`／`pickup.ts` | 正しい候補と展示用の別注文。展示包みは注文列・容量を消費しない。 |
| `receiveParcel(state, orderId: Id, packageId: Id, at): Transition`／`pickup.ts` | 倉庫徒歩・未受取・注文/家/品一致を確認し、包みと受取時刻を1回作り、順序を再確認待ちへ戻す。 |
| `setRouteOrder(state, houseIds: readonly Id[], expectedVersion: number): Transition`／`route.ts` | 倉庫で家の順序を変更。全搭載注文を家へ一意にまとめ、空・重複・未受取を拒否する。 |
| `confirmRoute(state, expectedVersion: number): Transition`／`route.ts` | 搭載分と指定順の一致を再検査して確定。出発時も同じ検査を行う。 |
| `pruneEmptyStops(state): Transition`／`route.ts` | 荷物がなくなった家を順序から除き、現在区間と残る相対順を保持する。 |
| `advanceVehicle(state, toSec): Transition`／`vehicle.ts` | 召喚・乗降の完了時刻で段階を進め、荷物・時計・区間接続を保持する。 |
| `samplePath(path: FlightPath, distance: number): PathPose`／`path.ts` | 同じ距離表から曲線上の位置と連続した進行方向・右方向を返す。 |
| `advanceFlight(state, toSec): Transition`／`flight.ts` | 経路上の距離と左右上下の回避を分け、中央誘導、向き変更、事故復帰を時刻順に進める。 |
| `sweepContacts(from: Vec3, to: Vec3, fromSec: Sec, toSec: Sec): readonly {obstacleId: Id; at: Sec; normal: Vec3}[]`／`collision.ts` | 球と箱の辺・角・面への最初の接触。曲線は距離表の区切りと誤差管理で分割する。 |
| `updateCollisionEpisode(state, at, clearance: number, touchingIds: readonly Id[]): Transition`／`collision.ts` | 1事故を確定し、0.4秒復帰と外縁から0.1m・連続0.5秒を管理する。 |
| `findRoofEntry(state, from: Vec3, to: Vec3, fromSec: Sec, toSec: Sec): {houseId: Id; at: Sec} \| null`／`delivery.ts` | 配送飛行の現在区間の家だけ、水平6mと高さ10〜14mへの最初の到達を返す。 |
| `completeFlightLeg(state, at): Transition`／`route.ts` | 終端と中央到達が揃い、旧区間対象の配送・空荷判定を終えてから次区間を選ぶ。必要な0.5秒の向き変更を始め、配達通知だけでは呼ばない。 |
| `canScheduleAttack(state): boolean`／`attacks.ts` | 次の2秒に配送・中央誘導がなく、同じ経路・回避速度で障害物を避け危険円外へ出られる場合だけ真。 |
| `advanceAttacks(state, toSec): Transition`／`attacks.ts` | 攻撃可能な時間（6/8/5秒）、方向の通し番号、予告・突進・退去、固定した対象を管理する。 |
| `commitDelivery(state, orderId: Id, houseId: Id, at): Transition`／`settlement.ts` | 注文・包み・現在家・受取時刻を再検査し、記録・荷物・枠・件数・点数を同時確定する。 |
| `commitTheft(state, attackId: Id, at): Transition`／`settlement.ts` | 勤務中・配送飛行・同じ襲撃・突進終了時刻・危険円内・未試行・固定対象が同勤務で搭載中を再検査し、1個だけ盗難終端と90点減点へ進める。 |
| `enterSafeReturn(state, at): Transition`／`return.ts` | 搭載0個を再検査し、襲撃と回避を解除。現在区間を保持して中心復帰を始める。 |
| `selectSafeMode(state, mode: 'safeReturn' \| 'sightseeing', expectedVersion: number): Transition`／`return.ts` | 空荷の飛行中だけ受付。移動中は次接続点から、向き変更中/新区間距離0は現在接続点から切り替える。向き変更の終了時刻を保持し、発着点で帰還を選べば降車へ進む。 |
| `quoteReturn(state): ReturnQuote \| null`／`return.ts` | 空荷の安全飛行中だけ、同じ通常帰還の切替処理を状態の写しへ適用し、現在区間・復帰・向き変更の残秒と帰路・降車を計算する。降車中などはnull。 |
| `skipReturn(state, command: Command & {type: 'skipReturn'}): Transition`／`return.ts` | 安全な飛行中・命令時刻・経路版を再検査。通常帰還と同じ更新を受渡可能時刻または360秒まで進め、省略の実消費秒を結果確定前に記録する。 |
| `finalizeRun(state, reason: 'timeout' \| 'retired'): Transition`／`settlement.ts` | 未受取・運搬中だけ引継ぎ、札と襲撃を閉じ、全減点と結果を1回確定する。 |
| `validateContent(): readonly {id: string; field: string; message: string}[]`／`content/validate.ts` | 町・注文列・全順序対経路・復帰・配送・鑑賞経路の違反箇所を返す。正常時は空配列。 |

### 車両、飛行、襲撃の状態

車両は`warehouse → summoning → summoned → boarding → flying → landing → warehouse`と進み、召喚・乗車・降車は各1秒。召喚は荷物1個以上と順序確定が条件。`summoned`からの`backToWarehouse`は待ち時間なしで戻り、順序は未確定、荷物と時計は保持する。飛行中の任意降車や、荷物を持った帰還命令は設けない。帰還を選んだ空荷飛行が発着中心へ着いた時だけ自動降車する。鑑賞予定の入口到着と周回中の通過では降車しない。

配送飛行中は経路上の距離を定速で進める。入力の長さを最大1へそろえ、横4m/秒・縦2.5m/秒を掛ける。通常配送中、入力を離した軸は経路に対する位置を保つ。前進速度と回避速度を合算して制限しない。経路と入力の基準は進行方向であり、カメラではない。

経路は滑らかな曲線と距離表で固定する。終端前1秒から次区間へ向きを変える0.5秒が終わるまで、回避入力を解除して拒否する。`Centering`は各軸を開始値から終了時刻の0へ個別に補間し、手動入力の2軸正規化を使わない。左右4m・上下2mの端からも同時に1秒で中央へ戻す。終端と中央が揃ってから、中心で0.5秒かけて向きを変更する。接触時は前進を止めて0.4秒で中心復帰し、離隔条件が整うまで中心を自動前進する。復帰と中央誘導が重なる場合は接触時の実位置からの復帰を優先し、終了後に残る区間時間から再判定する。

空荷では`flight.mode='safeReturn'`へ直ちに変え、進行中の襲撃を除く。現在区間、距離、実位置は保つ。すでに終端誘導や中心復帰が進んでいれば新しい1秒を始めず残りを引き継ぎ、それ以外でだけ回避位置を1秒で0へ戻す。事故復帰中も残りを先に終える。区間終端と中央到達の両方が揃ってから向き変更する。`sightseeing`と`safeReturn`の切替は移動中なら次接続点から行う。向き変更中または新区間距離0では現在接続点から切り替え、向き変更の`endsAt`を保って現在の向きから新経路へ残時間で補間する。発着点で帰還を選んだ時は不要な向き変更を打ち切り、0距離の区間を作らず1秒の降車へ進む。同じ選択の連打で区間・時刻を巻き戻さない。空荷判定と便の全件配達を分け、便の搭載一覧から盗難個数を知らせる。確定済み盗難の退去演出を残しても新しい判定は行わない。

鑑賞を選ぶと、現在区間の接続点から検査済みの帰路で発着点(0,18)へ向かう。そこを周回の固定入口とし、降車せず0.5秒の向き変更後に周回を始める。周回中の発着点通過も帰還を選ぶまでは飛行を続ける。通常帰還と帰還省略は同じ切替処理を使う。

襲撃は`telegraph → lunge → retreat → なし`。予告開始から2秒後の一点で奪取を1回試み、退去終了後に次の間隔を数え始める。予告時に対象包みと危険円の横・縦中心を固定し、回避後も追尾せず、対象が先に配達された時も別包みへ替えない。予告・突進・退去中、配送域、終端誘導、向き変更、事故の中心復帰と離隔待ちでは襲撃可能時間を進めない。事故・空荷・終了では判定を即時取り消す。事故後は累積を0にし、中心復帰と離隔待ちの両方が終わってから再開する。次の出発でも累積0から、方向番号は勤務内で保持する。候補延期中は累積を今回の間隔に留め、実際に予告を開始する時だけ方向番号を進める。

### 時間、表示中断、同時刻の順番

勤務時計は単調に増える経過時計から作り、停止区間を除き、明示した帰還省略分だけを加える。`Date.now()`や描画回数を採点に使わない。通常更新は入力、召喚・乗降、区間端、中央誘導開始、事故復帰、離隔、襲撃各段階、札期限、360秒で細かく区切る。曲線上の接触・配送時刻も区間内から求める。

360秒未満の同時刻は、①召喚・乗降・中央誘導・向き変更・区間の段階更新、②接触事故、③旧区間の対象家への配達、④空荷の安全化、⑤襲撃と盗難、⑥札失効と補充、⑦入力の順。到達点は旧区間の対象で配送・空荷を判定し終えてから次区間を有効にする。誘導・向き変更中は⑦の回避入力を拒否し、終了と同時刻なら新しい操作可能状態で判定する。配達と盗難が同時なら配達が先。事故は襲撃を中止する。盗難の直後も空荷を再評価する。家の同時配送は`n`順。状態を確定してから光・ベル・模型・保存へ知らせる。

保留入力列は`controller.ts`の`Command[]`とし、`RunState`へ入れない。controllerが表示間隔を検査した後、時刻順に`applyCommand`へ渡す。`applyCommand`は命令時刻まで`advanceTo`で予定イベントと移動を進め、その時刻の入力を確定する。最後に提示した状態と勤務時刻を保持し、表示間隔が0.25秒を超え、最後の表示が配送飛行中または未表示区間に乗車完了など配送飛行への遷移が含まれるなら、未表示区間を処理せずその状態で停止して入力を解除する。未表示区間の命令を後から確定しない。再開時は実時間の基準点を張り直し、残る予告・復帰・乗降から続ける。0.25秒以下の通常更新では時間を捨てない。

この表示中断停止は`controller.ts`の責任であり、`advanceTo`が任意の大きな時刻差を無条件に捨てる設計にしない。帰還省略は車両が`flying`かつ空荷の安全モードの時だけ行い、降車開始後は拒否する。明示した時間を進め、札を途中の各期限で更新する。受渡時刻または360秒で切った実消費秒は、同じ更新の`finalizeRun`より前に`ReturnSkip`へ確定する。通常の空荷帰還と省略が一致するよう、最後に実時間と勤務時計の対応を同期し直す。

359.9→360.2秒を直接`advanceTo`へ渡す検査では359.999秒の出来事を記録し、360.000秒は拒否する。一方、配送画面の0.3秒中断では自動停止して359.9秒に保つ。この二つを別の検査とする。省略で受渡可能時刻が360秒以上になる場合も、受取状態を挟まず終了する。終了後の遅い演出・保存・応答は結果を書き換えない。


## 4. 実装の12段階

新規のパスは作成し、前段階で作ったパスは変更する。各段階の検査は第5節の入力と期待値をそのまま使い、対応機能が未実装で失敗することを確かめてから必要な処理を加える。仕様を写すだけの検査を増やさず、境界・競合・通常操作で成立を確認する。変更と結果を段階ごとに記録し、ゲーム実装を依頼された作業方法に従って区切りを保存する。

### S01　起動、勤務時計、状態更新の土台を作る

**依存：** なし。**ファイル：** 設定6ファイル、`index.html`、`src/main.ts`、`src/app/controller.ts`、`src/domain/{types,rules,run,clock,settlement}.ts`、`src/view/scene.ts`、`tests/domain/run.test.ts`。
**入出力：** 第3節の型と`createReadyState / startRun / advanceTo / applyCommand / finalizeRun`。ここでは時計単独の検査用状態を使う。S02で単件を接続し、開始時の本番3札はS03、全減点はS07で完成する。

- [ ] Node.jsと採用ライブラリの互換性を公式資料で確認する。`package.json`がない初回は`npm init -y`、`npm install --save-exact three`、`npm install --save-dev --save-exact vite typescript vitest @types/three @types/node tsx`を実行し、完全な版・`.nvmrc`・lockfileを固定する。初回に`npm ci`を実行しない。
- [ ] `dev=vite`、`preview=vite preview`、`typecheck=tsc --noEmit`、`build=tsc --noEmit && vite build`、`test:domain=vitest run tests/domain`、`test:content=vitest run tests/content`、`test:integration=vitest run tests/integration`を設定する。ブラウザ設定はS02、経路生成はS03、文書検査はS12で追加する。
- [ ] T01、T15の終了境界、T16の共通時計を先に検査する。準備中は計時せず、描画・入力・データ検査に失敗したら開始を記録しない。停止・再開・リタイア・結果を一つの入口で処理する。
- [ ] `npm run typecheck`、`npx vitest run tests/domain/run.test.ts`、`npm run build`を通す。開始と結果が各1回、停止中は時間が不変、360秒で新しい業務を受け付けなければ完了とする。

### S02　三人称の画面で、中型1件を自動配送する

**依存：** S01。**ファイル：** `src/domain/{orders,pickup,vehicle,route,path,flight,delivery,return,settlement}.ts`、`src/view/{scene,camera,characters,audio}.ts`、`src/input/{pointer,lifecycle}.ts`、`src/ui/{screens.ts,styles.css}`、`playwright.config.ts`、`tests/domain/{pickup,vehicle,flight,delivery}.test.ts`、`tests/browser/core.spec.ts`。
**入出力：** `receiveParcel / confirmRoute / advanceVehicle / samplePath / advanceFlight / findRoofEntry / commitDelivery / enterSafeReturn`を単件でつなぐ。要件の行0と、発着場から03番へ至る検査済みの単件経路を開発・検査時だけ注入する。全経路・3札はS03、襲撃はS06、帰還省略はS07で完成する。

- [ ] `npm install --save-dev --save-exact @playwright/test`、`npx playwright install chromium webkit`を実行し、`test:browser=playwright test`を追加する。設定に`testDir=tests/browser`、Chromium/WebKit、402×700と横画面、開発サーバー`npm run dev -- --host 127.0.0.1 --port 4173 --strictPort`と同じ`baseURL`を指定する。
- [ ] T02とT07・T08・T10・T11の単件、T12の三人称・中型自動飛行を先に検査する。倉庫の照合、発着場(0,18)、03番を通常/運転のカメラ距離と画角で描く。人物は仮の立体とし、包装・群衆・完成モデルはS08で仕上げる。
- [ ] 受注→包み選択→受取→順序確定→召喚→乗車→自動配送→空荷の自動帰還→自動降車を、指の通常操作でつなぐ。横・上下入力は回避だけに使い、手を離しても前進する。最小の窓の光とベルを配達確定後に出す。
- [ ] `npx vitest run tests/domain/pickup.test.ts tests/domain/vehicle.test.ts tests/domain/flight.test.ts tests/domain/delivery.test.ts`、`npm run test:browser -- tests/browser/core.spec.ts`を通す。状態・時刻・位置を変える検査用入口は公開ビルドへ含めない。

### S03　3札、3種類、12軒と安全経路を用意する

**依存：** S02。**ファイル：** `src/content/{town,orders,routes,validate}.ts`、`scripts/build-routes.ts`、`src/domain/{offers,orders}.ts`、`src/domain/run.ts`、`src/ui/screens.ts`、`tests/content/{scenario,routes}.test.ts`、`tests/domain/offers.test.ts`。
**入出力：** `refillSlots / expireOffer / acceptOffer / validateContent`。経路生成の入口は`generateRoutes(): {paths: readonly FlightPath[]; issues: readonly {id: string; field: string; message: string}[]}`とし、`scripts/build-routes.ts`から呼ぶ。正常な生成結果だけを`content/routes.ts`へ固定する。

- [ ] T03〜T06、T13の経路配置、T32の全順序対を先に検査する。要件第16節の480m四方、倉庫、12軒、4障害物、鑑賞接続点、12行の品と家を転記する。
- [ ] 障害物を避ける経由点と可視な辺から、指定された2点間の道筋を求める。同距離候補は経由点ID順。折れ線の角を曲線化した後に距離表・連続した向き・中心余白2m・外周・終端誘導・安全な復帰を再検査する。家の順序は並べ替えない。成立しないデータは開始前にエラーとする。
- [ ] `build:routes=tsx scripts/build-routes.ts`を追加する。倉庫と12軒の全順序対、鑑賞接続点間、各接続点から倉庫への道筋を作り、同じ曲線と距離表を通常移動・帰還見積りへ渡す。生成を繰り返して同じ結果になることも確認する。
- [ ] 掲載中の札を固定し、`n mod 12`と`n mod 3`、枠順の補充、6/4/2件の容量を実装する。飛行中の受注は未受取だけを増やす。`npm run build:routes`、`npm run test:content`、`npx vitest run tests/domain/offers.test.ts`を通し、2周以上の一意な番号と全経路を確認する。

### S04　最大6件の受取と、家単位の指定順を完成させる

**依存：** S03。**ファイル：** `src/domain/{pickup,vehicle,route,orders}.ts`、`src/ui/screens.ts`、`tests/domain/{pickup,vehicle,route}.test.ts`、`tests/browser/jobs.spec.ts`。
**入出力：** S02を最大6件へ広げ、`setRouteOrder / confirmRoute / pruneEmptyStops / completeFlightLeg`を本番の経路データへつなぐ。

- [ ] T07〜T09、T31を先に書く。同品の別注文、6個の別受取時刻、同家複数、全搭載分の不足・重複・未受取混入、古い経路版を含める。
- [ ] 初期順は受取時刻・同時なら`n`順とし、家の行を上下ボタンで並べ替える。確定と出発で全搭載注文の一意な対応を再検査する。追加受取と召喚済みからの戻りは未確定へ戻す。
- [ ] 召喚・乗車各1秒、途中の受取禁止、召喚済みからだけ待ち時間なしで戻れる条件を実装する。順序の編集中も時計を進め、受取時刻を保持する。飛行中の順序変更・荷物ありの帰還は拒否する。
- [ ] `npx vitest run tests/domain/pickup.test.ts tests/domain/vehicle.test.ts tests/domain/route.test.ts`、`npm run test:browser -- tests/browser/jobs.spec.ts`を通す。A→Bの途中でBのそばを通っても配達しないことと、現在区間を保持することを確認する。

### S05　自動飛行、回避、事故、配送の時刻を固める

**依存：** S04。**ファイル：** `src/domain/{path,flight,collision,delivery,route,clock,settlement}.ts`、`src/view/camera.ts`、`tests/domain/{flight,collision,delivery,timeline}.test.ts`、`tests/browser/camera.spec.ts`。
**入出力：** `sweepContacts / updateCollisionEpisode / findRoofEntry`を`advanceFlight`へ接続する。配達確定と`completeFlightLeg`を別の時刻で呼ぶ。

- [ ] T10〜T16、T32を先に検査する。配送の水平・高さ境界、半径1.25mの球と箱、高速通過、回避端、曲線、終端前1秒、0.5秒の向き変更、事故復帰と離隔を含める。
- [ ] 自動前進9/12/18m毎秒と回避を分け、斜め入力をそろえ、入力を離した軸だけ中央へ戻す。曲線上の右方向を連続させ、通常/運転の三人称を約0.35秒で追従させる。画角・カメラ位置を判定へ渡さない。
- [ ] 球と箱の面・丸い辺・角への最初の接触を求める。0.4秒復帰中は前進と回避を止め、中心復帰後は離隔0.5秒まで回避を無効にする。配送と衝突は移動区間内の発生時刻で確定し、球が実際に通れなかった位置を配送済みにしない。
- [ ] `npx vitest run tests/domain/flight.test.ts tests/domain/collision.test.ts tests/domain/delivery.test.ts tests/domain/timeline.test.ts`、`npm run test:browser -- tests/browser/camera.spec.ts`を通す。0.25秒以下の同じ時刻付き入力を異なる描画間隔で再生し、配送・事故・得点・終端位置が一致することを確かめる。

### S06　予告、5方向の襲撃、1個ずつの盗難を作る

**依存：** S05。**ファイル：** `src/domain/{attacks,settlement,route,return,clock}.ts`、`src/app/controller.ts`、`src/ui/screens.ts`、`tests/domain/{attacks,theft,presentation-clock}.test.ts`、`tests/browser/attack-warning.spec.ts`。
**入出力：** `canScheduleAttack / advanceAttacks / commitTheft / enterSafeReturn`。この段階は危険円と方向が分かる仮の敵表示を使い、S08で今回の模型へ置き換える。

- [ ] T33・T34・T38と、T15・T16の襲撃を先に検査する。5方向、退去後の所定間隔、2秒先の回避可能性、危険円、早すぎる奪取、先に配達された対象、同時配達、最後の荷物、0.25秒境界と乗車完了を含む未表示区間を含める。
- [ ] 予告候補を作る前に、同じ経路上で2秒先まで進めた回避の候補を連続判定する。少なくとも一つ、建物へ触れず半径1.4mの外へ出る操作を確認できた時だけ予告する。次の配送域・終端誘導まで2秒ない時は延期し、方向番号を消費しない。
- [ ] 予告時の危険円と対象を固定し、1.5秒・0.5秒・1秒を共通時計で進める。盗難は1襲撃1回、最古の受取・同時なら`n`順。注文と包みを`stolen`にし、枠・90点減点・記録を同時確定する。事故と空荷で判定を即時中止し、事故後は累積0へ戻して中心復帰と離隔の両方が終わるまで進めない。予告/突進/退去中も次の間隔を加算しない。
- [ ] 表示中断時は最後に提示した状態で停止し、未表示区間と保留入力を消化しない。`npx vitest run tests/domain/attacks.test.ts tests/domain/theft.test.ts tests/domain/presentation-clock.test.ts`、`npm run test:browser -- tests/browser/attack-warning.spec.ts`を通す。模型の再生完了通知を得点の入口にしない。

### S07　安全帰還、省略、夜景と採点を完成させる

**依存：** S06。**ファイル：** `src/domain/{return,flight,clock,settlement}.ts`、`src/app/controller.ts`、`src/ui/screens.ts`、`tests/domain/{return,settlement}.test.ts`、`tests/browser/results.spec.ts`。
**入出力：** `selectSafeMode / quoteReturn / skipReturn / finalizeRun`。`finalizeRun`は`Transition`を返し、その`state.result`と`finished`通知に同じ`Result`を確定する。

- [ ] T17・T18・T35・T36とT34の空荷を先に検査する。未受取あり、便ごとの成功、終端前の最後の配達、事故復帰中、鑑賞入口と倉庫通過、向き変更中、距離0、降車中拒否、連打、360秒ちょうどを含める。
- [ ] 空荷で襲撃と回避を止め、現在区間を保って中心へ戻す。すでに終端誘導・中心復帰が進んでいれば残りを引き継ぐ。鑑賞へ移る時は検査済み帰路で固定入口(0,18)へ向かい、降車せず周回へつなぐ。鑑賞からの帰還は現在/次接続点を判別し、進行中の向き変更の終了時刻を保つ。発着点なら不要な向き変更を打ち切って降車する。
- [ ] 通常帰還と同じ時間軸で見積りと省略を実装し、同時に進む中心復帰を二重加算しない。途中の札を全期限で補充し、入力は発生させず、実時間の基準点を同期する。省略記録は360秒で打ち切った実消費秒を結果確定より先に保存し、未到着を到着した扱いにしない。降車が始まった後の省略を拒否する。
- [ ] 配達100点＋速さ0〜60点、事故30点、盗難90点、不足1件80点を明細に分ける。勤務中の負点、8件達成の1回通知、結果だけの0丸めを実装する。`npx vitest run tests/domain/return.test.ts tests/domain/settlement.test.ts`、`npm run test:browser -- tests/browser/results.spec.ts`を通し、6件各20秒・事故2件・盗難1個の530点と、省略前後の同値を確かめる。

### S08　今回のクランプス模型と、働く人々をゲームへつなぐ

**依存：** S02の3D場面、S06の襲撃状態、S07の安全飛行。**ファイル：** `src/view/{scene,characters,krampus,crowd,audio}.ts`、`tests/domain/crowd-isolation.test.ts`、`tests/browser/{warehouse,krampus-model}.spec.ts`。今回の`public/models/krampus.glb`と`docs/krampus-model.md`を入力として使う。
**入出力：** `createCrowd(quality: 'normal' | 'low')`は`update(activeSec: Sec) / dispose()`を持つ描画用集合を返す。`loadKrampus(assetUrl: string)`は読込後に`update(state: Readonly<RunState>) / dispose()`を持つ表示用オブジェクトを返す。いずれも業務状態を変更しない。

- [ ] T19・T20・T37とT16の模型・背景・音停止を先に検査する。モデル仕様に従ってGLTFLoaderで読み込み、`idle / approach / telegraph / lunge / steal / retreat`と右手の`GrabSocket_R`を確認する。ルートを動かす親オブジェクトと、関節の動作を分ける。
- [ ] 模型の`telegraph`0.9秒を0.6倍で1.5秒へ、`lunge`0.6秒を1.2倍で0.5秒へ合わせる。退去1秒は、成功時は`steal`0.4秒→`retreat`0.6秒、失敗時は`retreat`1秒を初期表示案とする。箱は盗難確定後だけ手へ移し、模型の尺で判定・次の襲撃・時計を延ばさない。
- [ ] 倉庫の棚出し・包装・ラベル付け・受渡しと、他サンタの受取・移動・乗車・離陸・帰還を描く。通常12＋24人、低画質6以上＋24人、約2秒ごとの離陸を保つ。鑑賞経路から他サンタの配送の光も見えるようにする。
- [ ] 模型・音・人物を再利用し、停止時はAnimationMixerと背景も止める。再戦では動作と資源を解放し、複製で人数を増やし続けない。`npx vitest run tests/domain/crowd-isolation.test.ts`、`npm run test:browser -- tests/browser/warehouse.spec.ts tests/browser/krampus-model.spec.ts`を通す。模型の構造確認とiPhone性能は別に記録する。

### S09　小画面の端末、回避、15言語を整える

**依存：** S08。**ファイル：** `src/ui/{screens.ts,styles.css}`、`src/i18n/index.ts`、`src/i18n/messages/*.json`、`src/input/{pointer,keyboard,lifecycle}.ts`、`tests/content/translations.test.ts`、`tests/browser/ui.spec.ts`。
**入出力：** `renderScreen(state, settings)`は表示だけを更新し、`translate(locale, key, params): string`は全言語で共通のキーと変数を使う。設定は言語・音・画質・揺れ軽減・キー割当を持つ。

- [ ] T21〜T23を先に検査する。402×700と横画面で3札・最大6担当・順番の上下ボタン・地図・回避・予告・停止を使え、長い翻訳でも敵の方向表示を隠さないようにする。
- [ ] ホームに左上`language`、任意名、説明、レンタル、開始を用意する。説明に「ゲーム内3時間／省略なしで約6分」、家の順序、自動前進と左右上下、予告、盗難、時間を使う省略を含める。初回言語と音の初期値を要件へ合わせる。
- [ ] 指ごとの担当・対象ID・経路版を押した時点で固定する。同じ対象内で離す条件、スクロールと回避の分離、取消・回転・停止の解除を実装する。PCの左右/上下は回避、Enterは受取/召喚/乗車だけ、帰還省略は専用ボタンとし、名前入力や通常ボタンを奪わない。
- [ ] `npm run test:content`、`npm run test:browser -- tests/browser/ui.spec.ts`を通す。44×44以上、回避＋受注の2本指、古い指による帰還省略の拒否を確認する。設定保存はS10、端操作と実機はS12で完成する。

### S10　端末保存と、確認済みの外部受付をつなぐ

**依存：** S07の結果型とS09の設定。外部契約の読取り調査は先行できる。**ファイル：** `src/storage/{local,outbox}.ts`、`src/integration/ranking.ts`、`docs/integration-contract.md`、`tests/integration/records.test.ts`、`tests/browser/settings-persistence.spec.ts`。
**入出力：** `saveLocal(snapshot): {ok: boolean; reason?: string}`、`enqueueStart(runId)`、`enqueueResult(result: Result, optionalName: string)`を分ける。保存内容は設定、`rulesVersion + scenarioId`別・3種類共通のベスト、直近結果、runId付き送信待ち。進行中の勤務は保存対象にしない。

- [ ] 実験場の現行コードで受付先、認証、既存登録、開始/結果の重複排除、結果先着、ルール区分、`reindeerType`の保存を調べ、根拠の版とパスを契約文書へ記録する。盗難と省略の内訳を外部へ渡す範囲も実契約で確かめる。
- [ ] T24〜T26を検査用受付で先に書く。名前なしでも開始は1回、名前ありの確定結果は0点・リタイアも登録、途中離脱の結果は作らない。
- [ ] 同じrunIdで再送し、前勤務への応答はその勤務の送信待ちだけへ反映する。保存拒否・破損・容量不足でも遊びと結果を保ち、保存できなければ明示する。
- [ ] `npm run test:integration`、`npm run test:browser -- tests/browser/settings-persistence.spec.ts`を通す。実契約が未確認・不足なら外部連携を未完了と記録し、推測したURL・表名・鍵で接続しない。

### S11　順位、再戦、X共有を仕上げる

**依存：** S09・S10。**ファイル：** `src/integration/ranking.ts`、`src/share/x.ts`、`src/config/public.ts`、`index.html`、`public/og-image.png`、`tests/browser/share-ranking.spec.ts`。
**入出力：** `loadRanking({rulesVersion, scenarioId, pageSize: 30 | 500, cursor})`は順位と次ページを返す。`buildShare({result?: Result, canonicalUrl: string})`は名前なしの文面と共有URLを返す。cursorと同順位の表現は確認した契約へ合わせる。

- [ ] T27・T28を先に検査し、再戦→X共有→ホーム→詳細ランキング、結果上部の30件、その下の配達・事故・盗難・ノルマ・省略秒数の明細を並べる。空一覧と取得失敗を区別する。
- [ ] 詳細500人単位、ページ境界の同点同順位、同じルールとシナリオの自己ベストを表示する。3種類を共通順位で比べ、結果の種類を保持する。
- [ ] Pages設定と応答で正規URLを確認し、黒地白字のXボタン、作品名、紹介または得点・件数・種類、`#派遣のサンタクロース`を作る。HTMLへ共有画像と説明を設定する。
- [ ] `npm run test:browser -- tests/browser/share-ranking.spec.ts`を通す。実際の投稿は行わず文面とURLを確認し、戻った時に同じ結果を保つ。正規URL未確認なら公開確認の欄を未検証とする。

### S12　自動検査、実機試遊、公開候補を分けて確認する

**依存：** S01〜S11。**ファイル：** `vite.config.ts`、`playwright.config.ts`、`scripts/check-docs.mjs`、`.github/workflows/ci.yml`、`tests/browser/release.spec.ts`、`docs/validation-results.md`。
**入出力：** ビルド済み`dist`と、実施版・自動検査・素材確認・実機・性能・外部接続・公開応答を分けた記録。計画を成功結果として記入しない。

- [ ] T29・T30を作り、公開先のサブパスを確認してViteへ設定する。`E2E_SERVE=preview`の時は`npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`、未指定時は開発サーバーを使い、`baseURL`と開始先も同じサブパスへ合わせる。
- [ ] `check:docs=node scripts/check-docs.mjs`を追加し、相対リンク、R01〜R37とT01〜T38、現行値・型・関数の対応を検査する。自動実行はlockfileから`npm ci`、ブラウザは`npx playwright install --with-deps chromium webkit`を使い、模型を含む必要資源が準備できてから開始を許す。
- [ ] `npm ci`、`npm run typecheck`、`npm run test:domain`、`npm run test:content`、`npm run test:integration`、`npm run build`、`E2E_SERVE=preview npm run test:browser`、`npm run check:docs`を対象版で実行し、成功・失敗・未実施を記録する。
- [ ] iPhone実機の低画質で30人以上・6件運搬・近景クランプス・夜景を含む60秒を3回測り、95％の描画間隔33.4ミリ秒以下を目標として結果を残す。5回再戦、縦横、2本指、端操作、後ろ/上空の予告、模型の見分けやすさも確認する。
- [ ] 3種類で初配達45秒目標、満載、指定順、5方向の回避、事故、最後の盗難、通常帰還と省略、鑑賞、8件達成を試す。初配達や難易度・容量と速さの利点を実測し、調整時は要件・制作データ・検査・ルール版を一緒に更新する。


## 5. 要件に対応する受け入れ検査38件

以下はゲーム実装後に行う検査であり、現在の成功結果ではない。検査名にT番号を含める。分岐は直接状態を与えて調べ、画面は通常の操作で確認する。時刻・位置・荷物の検査用変更口を公開ビルドへ含めない。素材自体の今回の確認は[モデル仕様](krampus-model.md)を参照する。

| ID／担当 | 対応要件 | 入力と合格条件 |
|---|---|---|
| T01／S01 | R02・R03・R29 | 準備で20秒待ち開始を連打。開始前は21:00、勤務1秒で30ゲーム秒、省略なし360秒で24:00。名前なし・0受注でも開始通知1件、描画/入力/データ準備失敗は0件。省略を使う時は実操作時間と勤務秒を混同しない。 |
| T02／S02 | R07・R10・R11・R13・R30 | 通常の三人称画面で1件を受注・照合・順序確定・召喚・乗車し、無入力で自動配送・空荷帰還・自動降車する。未受取では配送対象にならない。仮の人物はこの段階だけとし、完成場面はT19で確認する。 |
| T03／S03 | R02・R06・R31 | 初期表示は中型。大型/中型/小型の容量6/4/2と前進9/12/18を開始時に固定し、勤務中の変更を拒否。未受取を含め容量+1件目を拒否し、回避入力の有無で前進速度を変えない。 |
| T04／S03 | R04・R05・R30 | 初回3札、12行を2周以上回し、家/品・8/10/12秒・一意な番号を照合。掲載内容は不変、受注/失効後に即補充、同時補充は枠順、満枠でも3札。町・倉庫・12軒・4障害物が要件の座標どおり。 |
| T05／S03・S09 | R05・R06・R23・R24 | 8秒札は7.999秒で受注可、8.000秒は不可。入替え前のpointerdown→入替え後のpointerup、古いキーID、同じ命令IDを拒否。受注済み札の期限通知は補充後の新しい札を消さない。 |
| T06／S03 | R06・R07 | 飛行中に受注しても担当の未受取だけ増え、荷物・指定順は不変。失効は減点なし、受注済み注文は元の期限後も残る。任意取消・札の即時引き直しで無料の注文更新ができない。 |
| T07／S02・S04 | R07・R08・R09 | 同品でも注文/家違いを拒否し、正しい候補は常に存在。選択だけは0個、確定連打は1個。10/12/14/16/18/20秒に6個受取なら各時刻を保持。展示包みは注文列・容量を消費しない。 |
| T08／S02・S04 | R09・R10・R12 | 空荷・順序未確定の召喚を拒否。召喚/乗車/降車は各1秒で連打延長なし。召喚済みからだけ待ち時間なしで受渡しへ戻り、順序を未確定にする。途中状態は回避/受取なし、受注可。空荷の帰還終端でのみ自動降車し、(0,18)の受渡状態へ戻る。 |
| T09／S04 | R12・R13 | 運搬中4＋受取待ち2／容量6を区別し、地区/家/品/受取後秒数を表示。A→B指定中、Bの配送域を先に通ってもBを届けない。同家2注文は一つの訪問行にまとめるが、容量・件数は2件。一覧中も時計が進む。 |
| T10／S02・S05 | R13・R14 | 水平6m、高さ10m/14mは成立、6.001m・9.999m/14.001mは不成立。高速通過は交差時刻で配送し、対象は現在区間の家だけ。同家複数を`n`順に各1回処理し、倉庫/乗降/未受取/盗難済み/安全飛行では配らない。 |
| T11／S02・S05 | R14・R33 | 注文・包み・家・受取時刻を再確認し、別箱/別家/受取前時刻を拒否。同域滞在、再侵入、通知重複でも記録・枠解放・加点は1回。先に盗難確定した包みは配達せず、保存/ベル/模型失敗は確定記録を取り消さない。 |
| T12／S02・S05 | R11・R31 | 通常の右2.5/後ろ5/上3、運転の右2/後ろ8/上5、画角55度と滑らかな追従を実画面で確認。曲がっても左右キーは進行方向に対する回避、上下は高度だけを変える。入力を離しても前進し、離した回避軸はその位置を保つ。斜め回避で前進速度が変わらず、カメラ変更で判定結果も変わらない。 |
| T13／S03・S05 | R15・R30・R31 | 半径1.25mの球で面/辺/角・高さを検査。箱の角からx・z各1.2m外側は約1.697mで非接触。高速でも障害物を飛び越さない。中心余白2m、配送/発着域の外側2m、屋根8m以下、全順序対・鑑賞・帰還・中心復帰の安全を確認する。 |
| T14／S05 | R15・R32 | 同時2面・接触継続でも30点1回。前進を0.4秒止め、実位置から安全に中心へ戻す。外縁離隔0.1mを0.499秒では回避再開不可、0.500秒で可。復帰後も離隔完了まで中心飛行。停止中は復帰/離隔も止まり、襲撃中なら中止・攻撃可能時間0へ戻る。 |
| T15／S01・S05・S06 | R14・R19・R33 | `advanceTo`で359.9→360.2秒を進め、359.999秒の配送/事故/盗難は記録、360.000秒の出来事は拒否。配達と盗難が同時なら配達が先、事故は襲撃を中止。同家は`n`順、盗難直後も空荷を再評価。360秒の乗降/受取/受注も成立せず結果は1回。画面中断はT38で別に確認する。 |
| T16／S01・S05・S06・S08 | R20・R21・R32 | 召喚/乗車/飛行/復帰/向き変更/予告/突進/安全帰還/鑑賞/降車で停止・回転・非表示。札、受取時計、移動、襲撃、模型、背景、音が止まり、入力を解除。明示再開で残り時間から1回続け、予告を巻き戻さない。日時変更で不変。0.25秒以下の再生間隔なら同じ時刻付き入力の業務結果が一致する。 |
| T17／S07 | R17・R18・R33 | 受取20秒→配送40秒は140点。経過0/0.999/1/59.999/60/90秒は160/160/159/101/100/100点。勤務中の−30・−90を保持し、最終だけ0以上。6件各20秒・事故2回・盗難1個・不足2件は840−60−90−160＝530点。 |
| T18／S07 | R16・R18・R19 | 配達7/8/9件で不足80/0/0点。受注・受取・盗難・家の種類数でノルマを数えない。同家複数は各1件。8件通知は1回で追加点なし。事故/盗難なしの各20秒7件は900点、各60秒8件は800点。0件は評価合計−640・最終0。リタイアも同式、盗難済みは再引継ぎせず、再表示で再減点しない。 |
| T19／S08 | R01・R25・R37 | 子どもの願い、サンタ服の棚出し・包装・ラベル・受渡し、夜限定の派遣という説明と3D場面を照合。通常12作業員＋24他サンタ、低画質6以上＋24で30人以上。約2秒ごとの離陸・帰還、乗車と受取の動作を見分け、全員同時開始を避け、自分の操作が隠れない。 |
| T20／S08 | R25・R26 | 群衆、画質、模型の動作を変えて同じ入力を再生し、注文列・指定順・荷物・点数・速度・時計・事故・襲撃・盗難が一致。他サンタの受注/経路/配送演出はプレイヤーの状態を変更しない。 |
| T21／S09 | R22・R23・R24 | 402×700と横で3札・6担当・家の上下ボタンを確認でき、主要操作44×44以上。地区/家/品の名前と絵/残り時間のゲージ/受注を表示し、色・音だけに頼らない。長い翻訳でも屋根、予告の方向、回避、停止を隠さず、累計・n/8・内訳を読める。 |
| T22／S09 | R23・R24・R35 | 回避＋受注の2本指、余分な指、長押し、取消、端操作、一覧スクロールを検査。押した担当・対象ID・状態・経路版が一致する同じボタン内の解放だけ成立。古い受取の指を乗車へ、回避の指を新しい省略ボタンへ流用しない。PC割当はゲーム操作面だけで作用し、Enter/数字の長押しは1回、Enterで帰還省略を発動しない。 |
| T23／S09 | R22・R24 | 15言語のキー/変数/家番号/絵をそろえ、ブラウザ言語→不明時日本語、左上language、音は初期オン・開始後再生。説明で指定順、自動前進、回避、予告、盗難/事故/ノルマ、受取後時間、省略なし約6分と時間を使う帰還省略を示す。 |
| T24／S10 | R21・R22・R24・R27 | 保存拒否・破損・容量不足でも遊べて結果を見られ、未保存を表示。言語/音/画質/揺れ軽減/キー、直近結果、送信待ちを保持。ベストはルール＋シナリオ別・3種類共通で下げない。進行中の勤務を再読込から復元しない。 |
| T25／S10 | R03・R29 | 名前に関係なく開始1回、名前なし結果は送らない。名前あり0点/リタイアは送信、途中離脱は開始だけ。同じrunIdの再送と結果先着を契約どおり処理し、ルール/シナリオ/種類を保持。 |
| T26／S10 | R21・R27・R29 | 応答消失・再送・前勤務の遅い成功/失敗で二重計上せず、現在のrunId/直近結果を上書きしない。通信停止中も遊びと結果を使え、送信待ちを別に示す。 |
| T27／S11 | R27・R29 | 上位30件、詳細500人、ページ境界の同点同順位、自己ベスト。指定の操作順と明細位置、種類/盗難/省略秒数の記録、再戦の選び直しと新runIdを確認。0件と取得失敗を区別し、旧ルールの順位を混ぜない。 |
| T28／S11 | R28 | ホームは紹介、結果は得点/件数/種類、作品名/指定タグ/正規URLを共有し、入力名を含めない。黒地白字、戻った時も同じ結果。共有画像/説明は公開URLからの取得を別途確認する。 |
| T29／S12 | R30・R37 | 非ルート配下の公開ビルドで模型/音/翻訳/画像を取得。必要資源の読込後に通信を切っても受注・照合・自動飛行・配送・襲撃・省略が動く。公開物に検査用の状態変更口がなく、対象外サービスへ接続しない。 |
| T30／S12 | R02・R11・R24・R25・R26・R30・R37 | iPhone低画質で30人以上・6運搬・近景クランプス・夜景を含む60秒×3回、描画間隔95％≤33.4msを目標に実測。5回再戦で人数/音/入力/資源が累積しない。3種類・全12軒の配送、初配達45秒目標、5方向の回避、最後の盗難、帰還省略、鑑賞、8件達成を試し調整根拠を残す。 |
| T31／S04 | R12・R31 | 受取順の初期表示と家の上下移動を確認。全搭載注文が一つの家へちょうど1回入り、家の重複/空の家/未受取/欠落を拒否。追加受取で未確定へ戻り、確定後の古い版では出発しない。飛行中の受注/編集で順序を変えず、将来家の荷物が全て盗まれた時だけ除いて残りの相対順を保つ。 |
| T32／S03・S05・S07 | R13・R31・R34 | 全順序対で位置・向きが連続し、回避端でも現在家へ配送できる。配達後も現区間終端まで飛び、中央で0.5秒の向き変更後に次を開始。終端誘導〜向き変更中の回避を拒否し、通常の2軸正規化を使わず横4m・縦2mから1秒で同時に中央へ戻す。最後の配送で誘導を新規1秒へ延ばさず残りを継ぐ。終端と中央到達が揃うまで転向せず、旧終端の配送判定を次の家へ使わない。盗難で現在家が空でも次を途中から有効にしない。 |
| T33／S06 | R32 | 安全な長い区間の開始t=0から、予告t=6→突進t=7.5→判定t=8→退去完了t=9→次予告t=17。予告/突進/退去/除外区間では次の間隔を加算せず、事故で0へ戻し復帰と離隔の両方が終わって再開。延期中は6秒を保ち、予告開始だけ方向番号を進める。左/右/前/後ろ/上空を順に1体ずつ。危険円は回避平面の中心を固定し、2秒後の距離1.4mは対象、1.401mは回避。安全な回避手段または次の配送/終端誘導まで2秒がなければ延期し、画面外も方向・形・残秒で分かる。 |
| T34／S06・S07 | R06・R12・R17・R33・R34 | 最古の受取・同時なら`n`順の包み1個を予告で固定し、先に配達されたら代替せず失敗。勤務外、別勤務、早い/遅い判定、円外、重複を拒否。成功は1個・90点・1記録・1枠解放で再受取/配達不可。最後の配達/盗難で判定を即中止し未受取ありでも安全帰還。前便が盗難・次便は全配達なら次便は成功表示、勤務結果は前便の盗難を保持。確定済みの退去表示は新たな被害を作らず、敵で事故を重ねない。 |
| T35／S07 | R03・R19・R21・R35 | 入力なしの通常帰還と省略で時計・注文列位置・3札の内容/期限・未受取・点数・受渡状態が一致。区間/中心復帰/向き変更の残時間と帰路・降車1秒を使い、並行時間は重複加算しない。転向0.3秒経過なら残り0.2秒。降車中・古い版/命令/指・連打を拒否し実時間を二重加算しない。丸め前の受渡時刻359.999秒は可、360.000秒以上は終了し受取画面なし。タイムアウトした省略も実消費秒を結果確定前に記録し、最終結果へ含める。 |
| T36／S07・S08 | R34・R35・R36 | 鑑賞は現在区間終端から検査済み帰路で(0,18)へ向かい、降車せず0.5秒転向して周回。帰還を選ぶまで倉庫通過でも降車しない。夜景/他サンタの配送が見え、襲撃/事故/自分の加点なし。時計/札/未受取の受注は続く。転向中・新区間距離0の帰還は現在接続点から選び、元のendsAtを保持。発着点なら不要な転向を打ち切って1秒降車、余計な周回なし。通常帰還と省略で同じ結果になり、連打で巻き戻さず、停止中は動かず360秒で終了。 |
| T37／S08 | R37 | 実際のglbをThree.jsで読み、6クリップ・右手取付点・上/正面/縮尺をモデル仕様と照合。全5方向の接近、予告、突進、確定後の箱、退去が識別できる。モデルのRootは経路を移動せず、親オブジェクトだけで平行移動する。停止/再開/再戦/解放を確認し、動作完了や読込遅延で盗難を作らない。 |
| T38／S06 | R19・R20・R32 | 配送飛行の表示間隔0.250秒は通常更新、0.251秒は最後に提示した状態で停止。乗車完了まで0.1秒の表示後、次の表示が10秒後でも、未表示区間の配送飛行を検出して元の乗車状態で止める。未表示の受注/回避/盗難を後追い確定せず保留入力を解除し、既存記録は巻き戻さない。再開は残る乗車/予告から。359.9→360.2の配送画面中断は359.9秒を保ち、明示した帰還省略は止めず360秒境界で終了。 |

## 6. 記録・共有・公開の確認条件

外部受付の実契約は現時点で未確認。S10で実験場の現行コードと権限を確認する。Supabaseを使う場合も公開用キーからプロジェクトURL・表・関数を推測しない。確認した契約が不足する時は、互換性を保つ変更を別途設計する。

提案識別子はゲーム`haken_no_santaclaus`、ルール`santa-autopilot-v2`、注文列・町・襲撃設定を含むシナリオ`christmas-flight-v2`。登録済みか確認して採用し、別の採点方式と混ぜない。表示名は本人確認として扱わず、結果の`reindeerType`を保持する。盗難と帰還省略の明細は端末内の結果へ必ず保持し、外部にどこまで渡せるかは実契約で確認する。検査用と公開用の送信先を区別する。

URL共有時の題名・説明・画像を指定する情報（Open Graph Protocol）をHTMLへ置く。正規URLはPages設定と応答で確認し、画像は作品用デザインまたは実装画面から作る。画像の配置と共有先での表示確認は別々に記録する。

素材の生成・構造検査、ゲームの自動検査、iPhone実機操作、性能、3種類の試遊、外部接続、公開応答を分けて記録する。WebKitの自動検査だけでiPhone実機を確認済みとは書かない。今回の資料とモデルの更新ではゲーム本体の制作、ゲーム依存の導入、外部接続変更、公開、マージを行わない。

## 7. 参照版と文書の確認

参照ハーネスは版を固定する。[入口](https://github.com/chameleonjp-lab/chameleonjp-browser-game-harness/tree/774da55c3378addf6550ea7311938b58d7524b6f) ／ [ゲーム設計](https://github.com/chameleonjp-lab/chameleonjp-browser-game-harness/blob/774da55c3378addf6550ea7311938b58d7524b6f/domains/game-design.md) ／ [順位の既定](https://github.com/chameleonjp-lab/chameleonjp-browser-game-harness/blob/774da55c3378addf6550ea7311938b58d7524b6f/domains/ranking.md)。本作品の名前任意・上位30件を優先し、既定との差を保持する。

技術資料：[Three.js描画](https://threejs.org/docs/pages/WebGLRenderer)、[三人称画面に使うカメラ](https://threejs.org/docs/pages/PerspectiveCamera.html)、[モデル読込](https://threejs.org/docs/pages/GLTFLoader.html)、[模型の動作再生](https://threejs.org/docs/pages/AnimationMixer.html)、[画面サイズ](https://threejs.org/manual/pages/responsive.html)、[指とマウスの入力](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)、[ページの表示状態](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)、[Vite静的公開](https://vite.dev/guide/static-deploy.html)、[Vitest](https://vitest.dev/guide/)、[Playwright設定](https://playwright.dev/docs/test-configuration)、[Playwrightブラウザ導入](https://playwright.dev/docs/browsers)。カメラ・読込・動作再生の公式資料は2026年12月1日に確認した。採用する版と設定の互換性はゲーム実装開始時に再確認する。

文書確認ではR01〜R37とT01〜T38の対応、12段階の依存、型と関数名、初回セットアップ順、容量・順序・区間・盗難・帰還時計・終了の境界、参照リンクを調べる。今回の素材確認と、本書に書いた将来のゲーム検査を混同しない。ゲームのビルド、ブラウザ操作、iPhone実測、難易度、ランキング接続は未実施である。
