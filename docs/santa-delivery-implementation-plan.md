# 派遣のサンタクロース｜実装計画書

2026年12月1日（日本時間）／世界観改訂版 v0.6（要件v0.6に対応）

> 実装担当へ：実装を別途依頼された段階で `superpowers:subagent-driven-development` または `superpowers:executing-plans` を使い、各段階のチェック項目を進める。本書の更新では実装を開始しない。

**目的：** 子どもの願いを受けた倉庫で包みを照合し、レンタルトナカイに乗り、光る屋根へプレゼントを届ける夜限定の派遣サンタのゲームを作る。
**構成：** 注文・荷物・共通時計・車両・点数を一つの状態として更新し、画面・音・保存には確定した変更を渡す。本番の斜め見下ろしカメラで最初の一往復を完成させ、連続注文、複数荷物、事故、群衆へ広げる。
**技術の提案：** Three.js、Vite、TypeScript、Vitest、Playwright。現在のリポジトリはREADMEと資料のみで、ゲーム本体・依存設定・検査は未作成。
**要件の正本：** [要件仕様書 v0.6](santa-delivery-requirements.md)。[調査資料](uber-eats-delivery-research.md)と[検証記録](santa-delivery-review.md)も読む。

## 1. 全段階で守る条件

ファイル・型・関数の名前は実装案である。遊び方と値は要件を正本とし、調整時は制作データ、検査、ルール版も同時に変える。速度、得点配分、ノルマ、性能は未実測の試作値である。

| 項目 | 実装する内容 |
|---|---|
| 世界と範囲 | 子どもの架空の願い、サンタ服の作業員が準備・包装する倉庫1か所、夜限定の派遣サンタ、4品、12軒。実在する子どもの情報は使わない。 |
| レンタル | 大型6件・9m/秒、中型4件・12m/秒、小型2件・18m/秒。初期表示は中型。勤務開始時に種類・容量・最高速度を固定する。 |
| 時計と札 | ゲーム内21:00〜24:00、実稼働360秒、1秒をゲーム内30秒へ換算。札は3枚、寿命8/10/12稼働秒、受注と失効の直後に補充。未受取も担当枠に数える。 |
| 受取と飛行 | 注文・家・品を照合し、荷物ごとに`pickedUpAt`を一度保存する。召喚1秒、乗車1秒、帰還降車1秒。飛行高度12m、加速・停止0.6秒。 |
| 配送と事故 | 屋根中心から水平6m以内へ飛行中に接近すると自動完了。円形のそり半径1.25m。接触1回30点減点、円外縁が全障害物から0.1m以上離れて0.5秒で再判定可能。 |
| 採点 | 1件`100 + max(0, 60 − floor(deliveredAt − pickedUpAt))`。ノルマ8件、不足1件80点減点。勤務中の負点は表示し、最終スコアだけ0未満を0にする。 |
| 画面と言語 | iPhone 17 ProのSafari縦横、402×700、主要操作44×44表示ピクセル以上。15言語は`ja/en/es/pt-BR/zh-Hans/fr/de/ko/ru/it/zh-Hant/id/tr/vi/th`。 |
| 群衆 | 通常は作業員12人＋他サンタ24人。低画質でも他サンタ24人、作業員6人以上、計30人以上。約2秒ごとの出発を表現する。 |
| 記録 | 名前任意、開始は1勤務1回。名前ありの確定結果を登録し、上位30件、詳細500人単位、同点同順位、自己ベストを表示する。 |
| 初回の対象外 | 手動投下、途中取消・返却、連絡不通、チップ、最短順の自動計算、勤務中の乗換え、町中の徒歩、実在の他プレイヤーとの競争。実在Uber、位置情報、決済、カメラ、電話帳、現実の人へのメッセージへ接続しない。 |

### 独立レビューで特に確認する入力

| 起こり得る問題 | 担当段階・検査 |
|---|---|
| 札の入替え前に触れた指や古い期限通知が、新しい札を受注・消去する | S03・S08／T05・T22 |
| 受取・召喚・乗車の連打や帰還で、荷物・容量・受取時計が増減する | S04／T07・T08 |
| 長い描画間隔で障害物・屋根・360秒境界を飛び越す | S05／T10・T13・T15 |
| 壁への押し付け、停止、複数壁への同時接触で事故が重複する | S05／T14・T16 |
| 保存失敗、再送、前勤務の遅い応答が得点・開始回数・直近結果を変える | S09／T24〜T26 |

## 2. 作成するファイルと責任

以下は今後作るファイル。操作部分はHTMLとCSS、町と倉庫はThree.jsで描く。描画と背景人物は業務の状態を直接変更しない。

| パス | 責任 |
|---|---|
| `package.json`, `package-lock.json`, `.nvmrc`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts` | 依存・実行環境・型検査・ビルドを固定する。 |
| `index.html`, `src/main.ts`, `src/app/controller.ts` | 起動確認、時刻付き入力、状態更新、描画・保存への通知をまとめる。 |
| `src/domain/types.ts`, `src/domain/rules.ts` | 共通型と要件の値を定義する。 |
| `src/domain/run.ts`, `src/domain/clock.ts` | 準備、開始、稼働時計、停止、終了を管理する。 |
| `src/domain/offers.ts`, `src/domain/orders.ts` | 3札、注文列の位置、受注、未完了数、案内先を管理する。 |
| `src/domain/pickup.ts`, `src/domain/vehicle.ts` | 候補の照合、荷物の受取、召喚、乗降を管理する。 |
| `src/domain/flight.ts`, `src/domain/collision.ts`, `src/domain/delivery.ts` | 飛行、接触と離隔、移動区間による配送域への到達を計算する。 |
| `src/domain/settlement.ts` | 配達記録、加点、事故減点、ノルマ減点、結果を一度だけ確定する。 |
| `src/content/town.ts`, `src/content/orders.ts`, `src/content/validate.ts` | 倉庫・12軒・障害物・繰返す注文列と、その整合性を管理する。 |
| `src/view/scene.ts`, `src/view/camera.ts`, `src/view/crowd.ts`, `src/view/audio.ts` | 北固定の町、倉庫、群衆、光と音を表現し、使い終えた資源を解放する。 |
| `src/input/pointer.ts`, `src/input/keyboard.ts`, `src/input/lifecycle.ts` | 指とキーの担当、札IDの記憶、取消・回転・非表示時の入力解除を扱う。 |
| `src/ui/screens.ts`, `src/ui/styles.css`, `src/i18n/index.ts`, `src/i18n/messages/*.json` | ホーム、レンタル、3札、受取、担当一覧、停止、結果、順位を15言語で表示する。 |
| `src/storage/local.ts`, `src/storage/outbox.ts`, `src/integration/ranking.ts` | 設定・成績・送信待ちを保存し、確認済みの外部契約に変換する。 |
| `src/share/x.ts`, `src/config/public.ts`, `public/og-image.png` | 共有文、確認済みの正規URL、共有画像を持つ。 |
| `tests/domain/*.test.ts`, `tests/content/*.test.ts`, `tests/integration/*.test.ts` | 状態、制作データ、保存・通信の境界を検査する。 |
| `tests/browser/*.spec.ts`, `playwright.config.ts`, `scripts/check-docs.mjs` | 通常画面の操作と文書の対応を検査する。 |
| `.github/workflows/ci.yml`, `docs/integration-contract.md`, `docs/validation-results.md` | 自動検査、確認した外部契約、実機・性能・調整の結果を記録する。 |

## 3. 状態・関数・時刻の契約

### 状態の正本

時刻は勤務開始からの稼働秒、位置はメートルで統一する。家・注文・包みを表示名で照合せず、識別子で区別する。`orderId`は`runId`と通し番号`n`、`parcelId`はその注文に一意に結び付ける。

```ts
type Id = string;
type Sec = number;
type Vec2 = Readonly<{ x: number; z: number }>;
type Gift = 'bear' | 'train' | 'book' | 'ball';
type ReindeerType = 'large' | 'medium' | 'small';
type SlotIndex = 0 | 1 | 2;
type Rental = Readonly<{ reindeerType: ReindeerType; capacity: 6 | 4 | 2; maxSpeed: 9 | 12 | 18 }>;
type Offer = Readonly<{ orderId: Id; n: number; houseId: Id; gift: Gift;
  openedAt: Sec; expiresAt: Sec }>;
type OfferSlots = [Offer | null, Offer | null, Offer | null];
type Expiry = Readonly<{ slotIndex: SlotIndex; orderId: Id; expiresAt: Sec }>;
type Order = { orderId: Id; n: number; houseId: Id; gift: Gift; acceptedAt: Sec;
  phase: 'awaitingPickup' | 'carrying' | 'delivered' | 'handedOver';
  parcelId: Id | null; pickedUpAt: Sec | null };
type PackageLabel = Readonly<{ packageId: Id; orderId: Id; houseId: Id; gift: Gift }>;
type Parcel = { parcelId: Id; orderId: Id; houseId: Id; gift: Gift;
  phase: 'carried' | 'delivered' | 'handedOver' };
type Vehicle = { phase: 'warehouse' | 'summoning' | 'summoned' | 'boarding' | 'flying' | 'landing';
  completesAt: Sec | null; position: Vec2; velocity: Vec2 };
type CollisionEpisode = { armed: boolean; clearSince: Sec | null; touchingIds: readonly Id[] };
type Receipt = Readonly<{ runId: Id; orderId: Id; parcelId: Id; houseId: Id;
  pickedUpAt: Sec; deliveredAt: Sec; elapsedSec: Sec; basePoints: 100; speedPoints: number }>;
type Accident = Readonly<{ accidentId: Id; at: Sec; obstacleIds: readonly Id[]; penalty: 30 }>;
type Result = Readonly<{ runId: Id; rulesVersion: string; scenarioId: string; rental: Rental;
  reason: 'timeout' | 'retired'; delivered: number; basePoints: number; speedPoints: number;
  accidents: readonly Accident[]; accidentPenalty: number; quotaShortfall: number;
  quotaPenalty: number; evaluationTotal: number; finalScore: number; receipts: readonly Receipt[] }>;
type RunState = { runId: Id | null; rulesVersion: string; scenarioId: string;
  phase: 'ready' | 'active' | 'paused' | 'finished'; now: Sec; rental: Rental;
  nextOrderIndex: number; offers: OfferSlots; orders: Record<Id, Order>; parcels: Record<Id, Parcel>;
  vehicle: Vehicle; collision: CollisionEpisode; moveInput: Vec2; guidanceId: Id | null;
  receipts: Receipt[]; accidents: Accident[]; processedCommandIds: Set<Id>; result: Result | null };
type Effect = { type: 'started'; runId: Id } | { type: 'delivered'; receipt: Receipt } |
  { type: 'accident'; accident: Accident } | { type: 'quotaReached'; runId: Id } |
  { type: 'finished'; result: Result } |
  { type: 'notice'; messageKey: string; orderId?: Id };
type Transition = Readonly<{ state: RunState; effects: readonly Effect[] }>;
```

`Rental`は選択肢ごとの表から取得し、大型なのに容量2という組合せを作らない。未完了数は`awaitingPickup + carrying`、運搬数は`carried`から求める。`pickedUpAt`は受取成功時だけ設定し、乗降、案内変更、倉庫への再立寄りでは変更しない。勤務中は3枠を埋め、準備前と終了後だけ札を空にできる。

### 外部へ渡す関数

引数の`state`は`RunState`、`at/toSec`は`Sec`、`slotIndex`は`SlotIndex`。以下を担当ファイルから公開し、他段階で別名を作らない。検査では画面を介さず呼べるようにする。

| 関数／定義先 | 入力 → 出力・条件 |
|---|---|
| `createReadyState(): RunState`／`run.ts` | 中型を表示する準備状態を作る。勤務時計と開始記録は動かさない。 |
| `startRun(state, runId: Id, reindeerType: ReindeerType, ready: {scene: boolean; input: boolean}): Transition`／`run.ts` | 両方の準備完了と未開始を検査し、選択を固定、3札を掲載、`started`を1回返す。 |
| `advanceTo(state, toSec): Transition`／`clock.ts` | 入力・予定イベント・移動を時刻順に進める。停止中は不変。360秒未満の移動を解決して終了する。 |
| `applyCommand(state, command): Transition`／`run.ts` | 下記の命令を同じ時計へ進めて処理。別runId、重複、過去時刻、停止中の業務操作、終了後を拒否する。 |
| `refillSlots(state, slotIndices: readonly SlotIndex[], at): Transition`／`offers.ts` | 空枠を0→1→2順に補充し、枠ごとに通し番号を1つ進める。受注上限でも掲載する。 |
| `expireOffer(state, expiry: Expiry): Transition`／`offers.ts` | 現在時刻が期限以上で、枠の注文ID・期限が通知と一致するときだけ失効する。同時失効をまとめた後に補充する。 |
| `acceptOffer(state, slotIndex, orderId: Id, at): Transition`／`orders.ts` | 同じ札、期限より前、未完了数が容量未満を再検査。担当だけ作り、その枠を補充する。 |
| `makePickupChoices(order: Order): readonly PackageLabel[]`／`pickup.ts` | 正しい包みと展示用の別注文を返す。展示用は注文列・容量・所持品を消費しない。 |
| `receiveParcel(state, orderId: Id, packageId: Id, at): Transition`／`pickup.ts` | 候補の注文・家・品の一致、倉庫徒歩、未受取を検査。包みと`pickedUpAt`を1回作る。 |
| `advanceVehicle(state, toSec): Transition`／`vehicle.ts` | 召喚・乗降の完了時刻で段階を進め、荷物を保持する。 |
| `advanceFlight(state, toSec): Transition`／`flight.ts` | 移動入力、容量に対応する速度、町・障害物・配送域を使い、到達と接触を時刻順に解決する。 |
| `sweepContacts(from: Vec2, to: Vec2, fromSec: Sec, toSec: Sec): readonly {obstacleId: Id; at: Sec; normal: Vec2}[]`／`collision.ts` | そり半径を含む障害物への最初の接触時刻と向きを返す。 |
| `updateCollisionEpisode(state, at, clearance: number, touchingIds: readonly Id[]): Transition`／`collision.ts` | 円外縁から全障害物への最小離隔を受け取り、0.1m以上で連続0.5秒なら再判定可能にし、接触1回を記録する。 |
| `findRoofEntries(state, from: Vec2, to: Vec2, fromSec: Sec, toSec: Sec): readonly {houseId: Id; at: Sec}[]`／`delivery.ts` | 運搬中の宛先だけ、線分と半径6mの交差時刻を返す。案内先では絞らない。 |
| `commitDelivery(state, orderId: Id, houseId: Id, at): Transition`／`settlement.ts` | 注文・包み・家・受取時刻を再検査し、記録、荷物除去、枠解放、件数、得点を同時確定する。 |
| `finalizeRun(state, reason: 'timeout' \| 'retired'): Transition`／`settlement.ts` | 未完了を引継ぎ、札を閉じ、ノルマ減点と結果を1回確定する。 |
| `validateContent(): readonly {id: string; field: string; message: string}[]`／`content/validate.ts` | 家・注文列・障害物・安全経路・識別子の違反箇所を返す。正常時は空配列。 |

命令は共通の`{id, runId, at, type, payload}`を持ち、`type`ごとにpayloadを区別する。`acceptOffer`は`{slotIndex, orderId}`、`receiveParcel`は`{orderId, packageId}`、`setMove`は`{x,z}`、`setGuidance`は`{orderId: Id | null}`。`summon / backToWarehouse / board / land / pause / resume / retire`は追加payloadを持たない。包みを選ぶ操作は画面上の選択とし、「受け取る」で初めて`receiveParcel`を発行する。

### 車両と入力の条件

車両は`warehouse → summoning → summoned → boarding → flying → landing → warehouse`と進む。召喚・乗車・降車はそれぞれ1秒。召喚は倉庫徒歩で運搬荷物が1個以上のときだけ、乗車は召喚完了後だけ受け付ける。`summoned`からの`backToWarehouse`は追加待ち時間なしでそりを戻し、荷物と受取時計を保持する。途中状態への連打で完了時刻を延ばさない。

受取は`warehouse`だけ。`summoning / summoned / boarding / flying / landing`では受取を拒否するが、勤務中の札閲覧・受注は可能とする。召喚と乗車は発着場で停止し、操縦を無効にする。降車は`flying`かつ発着場中心(0,18)から水平8m以内・速度2m/秒以下で開始し、速度を0にして移動入力を解除する。1秒の`landing`中も操縦できず、演出だけを安全域内で中心へ寄せ、完了時の位置を(0,18)に固定する。空荷でも帰還できる。配達と事故は`flying`だけで判定し、町の中で徒歩へ切り替えない。

指を押した時点で移動・対象札・対象包み・現在の乗降操作・一覧スクロールの担当を固定する。ボタンは同じボタン内で離し、対象IDと操作状態も同じ場合だけ、その時刻の命令を送る。移動とスクロールは押している間に連続して反映する。対象切替・停止・回転・取消で担当を解除する。札は`slotIndex + orderId`を記憶し、期限通知にも同じIDと`expiresAt`を持たせる。指の対策だけで古い通知による消去を防げたことにしない。

PCの割当はゲーム操作面に入力先がある場合だけ有効にし、名前入力・設定・通常ボタンの操作を奪わない。Enterと1〜3は押した瞬間の対象IDと状態で1回だけ判定し、押しっぱなしを無視する。状態側でも対象を照合する。

### 時間・衝突・完了の順番

すべての時計を単調に増える経過時間から作り、停止区間を除く。`Date.now()`や描画回数を配送時間に使わない。固定した更新間隔で移動を進め、描画の残り時間は保持する。入力時刻、乗降完了、札期限、接触再判定可能になる時刻、360秒は途中の区切りとして扱う。表示の間引きで未処理時間を捨てない。停止時は車両の途中段階と残り時間も保持し、再開時に最初からやり直さない。

360秒未満の同時刻は、召喚・乗降完了→移動区間の接触・屋根到達→札失効と補充→入力受付順。接触と到達が同時なら接触を先に解決する。衝突後の速度と残り経路を再計算し、壁を突き抜ける予定経路上の家を配達済みにしない。家番号、同じ家では注文番号の通し番号`n`順に確定し、該当する複数荷物をすべて届ける。

速度ベクトルは入力方向の目標速度へ、1秒につき`最高速度÷0.6`まで変化させる。斜め入力を正規化し、描画頻度で加速を変えない。

障害物を各方向へ1.25m広げた四角形は候補検出だけに使う。最後はそりの円と箱までの最短距離を調べ、辺と角の円弧への最初の接触時刻を求める。角からx・z各1.2m外側は非接触とする。接触方向の速度を除き、接線方向の移動は残す。事故の再判定を待つ間も通り抜けを防ぐ。円外縁から全障害物への最小離隔が0.1m未満になれば`clearSince`を解除し、停止中は離隔時間を進めない。町外周と発着場の背景サンタは事故に数えない。

359.9→360.2秒の更新でも360秒より前の交差だけ確定し、360秒ちょうどの新しい完了・事故・受注・受取・乗降は拒否する。延長の状態は作らない。`commitDelivery`は`runId + orderId`の既存記録を確認し、先に状態を確定してから光・ベル・保存を通知する。保存や演出の遅い応答は採点へ戻さない。

## 4. 実装の11段階

新規のパスは作成し、前段階にあるパスは変更する。各段階で担当するT番号の反例を検査にし、未実装による失敗を確認してから必要な処理を加え、同じ検査を通す。初期段階の単件検査を後段階で複数件へ広げる箇所は明記する。段階完了時は変更差分と結果を記録する。

### S01　起動、勤務時計、検査の土台を作る

**依存：** なし。**ファイル：** 設定6ファイル、`index.html`、`src/main.ts`、`src/app/controller.ts`、`src/domain/{types,rules,run,clock,settlement}.ts`、`src/view/scene.ts`、`tests/domain/run.test.ts`。
**入出力：** `createReadyState / startRun / advanceTo / applyCommand / finalizeRun`と第3節の型を用意する。ここは時計単独の検査用状態で開始・停止・終了を扱う。S02は単件の検査用注文を注入し、第3節の本番契約である開始時3札はS03で完成する。移動の終端はS05、採点全体はS06で完成する。

- [ ] Node.jsとライブラリの互換性を公式資料で確認する。まだ`package.json`がないため最初は`npm init -y`、次に`npm install --save-exact three`、`npm install --save-dev --save-exact vite typescript vitest @types/three @types/node`を実行する。解決した完全な版を固定し、`.nvmrc`とlockfileを残す。初回に`npm ci`を実行しない。
- [ ] `dev=vite`、`preview=vite preview`、`typecheck=tsc --noEmit`、`build=tsc --noEmit && vite build`、`test:domain=vitest run tests/domain`、`test:content=vitest run tests/content`、`test:integration=vitest run tests/integration`を設定する。ブラウザ設定はS02、文書検査はS11で追加する。
- [ ] T01、T15の入力拒否、T16の共通時計を先に検査する。準備中は計時せず、描画不能なら開始回数を増やさず再試行できるようにする。停止・再開・リタイアは一つの入口で処理する。
- [ ] `npm run typecheck`、`npx vitest run tests/domain/run.test.ts`、`npm run build`を実行し、開始と結果の通知が各1回、停止中の時間が不変なら完了とする。

### S02　中型1件で、倉庫から配達して帰る

**依存：** S01。**ファイル：** `src/domain/{orders,pickup,vehicle,flight,delivery,settlement}.ts`、`src/view/{scene,camera,audio}.ts`、`src/input/{pointer,lifecycle}.ts`、`src/ui/{screens.ts,styles.css}`、`playwright.config.ts`、`tests/domain/{pickup,vehicle,flight,delivery}.test.ts`、`tests/browser/core.spec.ts`。
**入出力：** `acceptOffer / receiveParcel / advanceVehicle / advanceFlight / findRoofEntries / commitDelivery`の単件経路。この段階だけは要件の行0の注文を開発・検査用に1件渡す。3札の開始・連続補充はS03で本番へ接続する。

- [ ] `npm install --save-dev --save-exact @playwright/test`、`npx playwright install chromium webkit`を実行し、`test:browser=playwright test`を追加する。設定に`testDir=tests/browser`、Chromium/WebKit、402×700と横画面、`webServer`の`npm run dev -- --host 127.0.0.1 --port 4173 --strictPort`と同じ`baseURL`を指定してから検査する。
- [ ] T02、T07・T08・T10・T11の単件部分、T12の中型移動を先に書く。倉庫の照合画面、発着場(0,18)、03番の家を本番の北固定カメラと同じ距離・高度で作る。倉庫の人物は仮の表示とし、包装と群衆を含む世界観の描写はS07・T19で完成する。
- [ ] 受注→包み選択→受取→召喚→乗車→光る屋根へ接近→空荷で帰還→降車を、指による通常操作でつなぐ。`audio.ts`へ確定音の最小処理を作り、窓とベルは配達記録の確定後に出す。音全体はS07で拡充する。端末の仮画面も操縦を隠さない配置にする。
- [ ] `npx vitest run tests/domain/pickup.test.ts tests/domain/vehicle.test.ts tests/domain/flight.test.ts tests/domain/delivery.test.ts`、`npm run test:browser -- tests/browser/core.spec.ts`を通す。画面検査用の時刻・位置変更口は公開用ビルドへ入れない。

### S03　3種類のレンタル、3札、12軒の注文列へ広げる

**依存：** S02。**ファイル：** `src/content/{town,orders,validate}.ts`、`src/domain/{offers,orders}.ts`、`src/domain/run.ts`、`src/ui/screens.ts`、`tests/content/scenario.test.ts`、`tests/domain/offers.test.ts`。
**入出力：** `refillSlots / expireOffer / acceptOffer / validateContent`。選んだ`Rental`を開始時に固定し、`nextOrderIndex`は補充のときだけ進める。

- [ ] T03〜T06を先に書き、要件第12節の480m四方、倉庫、12軒、4障害物、12行の品と家を転記する。`n mod 12`と`n mod 3`を別々に検査し、同時補充は枠0→1→2とする。
- [ ] 札の内容・期限を掲載時に固定する。満枠でも3枚を維持し、受注だけ無効にする。期限ちょうどは失効を先に処理し、古い札IDの受注と期限通知を拒否する。
- [ ] 未受取を含めて6/4/2件に制限する。飛行中の受注では荷物を増やさず、担当一覧に受取待ちを加える。任意取消や札の即時引き直しを作らない。
- [ ] `npm run test:content`、`npx vitest run tests/domain/offers.test.ts`を通し、2周以上の一意な注文番号と停止後の継続を確認する。

### S04　複数の照合、車両の全段階、案内先を完成させる

**依存：** S03。**ファイル：** `src/domain/{pickup,vehicle,orders}.ts`、`src/ui/screens.ts`、`tests/domain/{pickup,vehicle,orders}.test.ts`、`tests/browser/jobs.spec.ts`。
**入出力：** S02の受取・乗降を最大6件へ広げる。`setGuidance`は存在する未完了注文または`null`を受け取り、荷物と時計を変えず案内だけ更新する。

- [ ] T07〜T09を全条件へ広げ、同品の別注文、家違い、受取連打、6個の別時刻、召喚中受取、途中帰還を先に検査する。
- [ ] 注文票と候補ラベルの3項目を並べ、正しい候補を常に選べるようにする。候補を選んだだけでは受け取らず、確定操作時に条件を再検査する。
- [ ] 車両遷移、召喚完了からの受取画面への戻り、降車の8m/2m毎秒境界、途中状態の停止と帰還後の中心固定を実装する。荷物は同じ識別子のまま表示先だけ移し、途中追加の受取にも別の`pickedUpAt`を付ける。
- [ ] `npx vitest run tests/domain/pickup.test.ts tests/domain/vehicle.test.ts tests/domain/orders.test.ts`、`npm run test:browser -- tests/browser/jobs.spec.ts`を通し、大型6件・小型2件と案内先以外への配達を確認する。

### S05　事故、移動区間の判定、勤務の終了境界を固める

**依存：** S04。**ファイル：** `src/domain/{flight,collision,delivery,clock,settlement}.ts`、`src/view/scene.ts`、`tests/domain/{flight,collision,delivery,timeline}.test.ts`。
**入出力：** `sweepContacts / updateCollisionEpisode`を`advanceFlight`へ接続し、接触後に残り経路を再計算する。S02の単件到達を複数荷物と全時刻へ広げる。

- [ ] T10〜T16を先に検査する。半径6mの境界、同じ家の複数注文、薄い障害物、高速通過、壁への押し付け、0.5秒復帰、359.9→360.2秒を含める。
- [ ] 全種類で正規化した移動入力、毎秒`最高速度÷0.6`の速度変化制限、外周から戻れる処理を実装する。配送域を通過した時刻と、円形のそりが箱の辺・角へ最初に触れた時刻を求める。
- [ ] 同時刻の順序と一度だけの確定を守る。停止・回転・非表示で移動、札、荷物時計、乗降、離隔判定を止め、全入力を解除する。終了時は新しい業務イベントを処理しない。
- [ ] `npx vitest run tests/domain/flight.test.ts tests/domain/collision.test.ts tests/domain/delivery.test.ts tests/domain/timeline.test.ts`を通す。同じ時刻付き入力を細かい描画と粗い描画で再生し、配達・事故・得点・終了が一致することを確認する。

### S06　件数・速さ・事故・ノルマの明細を完成させる

**依存：** S05。**ファイル：** `src/domain/settlement.ts`、`src/ui/screens.ts`、`tests/domain/settlement.test.ts`、`tests/browser/results.spec.ts`。
**入出力：** `commitDelivery`が受取後の時間で明細を作る。`finalizeRun`は`Transition`を返し、その`state.result`と`finished`通知へ同じ`Result`を確定する。外部向けの最終スコアと勤務中の累計評価を分ける。

- [ ] T17・T18を先に検査する。20秒の配送、59.999/60秒、負の累計、6件・事故2件の620点、0件リタイア、8件ちょうどを含める。
- [ ] 件数点100と速さ0〜60点を配達ごとに保存し、事故は接触記録1件につき30点引く。ノルマ不足は終了時だけ80点ずつ引き、最後に0未満を0へ切り上げる。
- [ ] 勤務中は`配達済みn／8件`、結果は種類・配送時間・全内訳を表示する。8件目の確定時に`quotaReached`を1回通知して表示と音で知らせ、追加点は付けない。0点へ丸まった結果でも配達できた件数と内訳を残す。未完了を引き継ぎ、再戦は種類選択へ戻して新しいrunIdを使う。
- [ ] `npx vitest run tests/domain/settlement.test.ts`、`npm run test:browser -- tests/browser/results.spec.ts`を通し、同じ結果を再表示しても再加点・再減点しないことを確認する。

### S07　倉庫で働く人と、出発する他サンタを描く

**依存：** S02の場面とS06の確定通知。**ファイル：** `src/view/{scene,crowd,audio}.ts`、`tests/domain/crowd-isolation.test.ts`、`tests/browser/warehouse.spec.ts`。
**入出力：** `createCrowd(quality: 'normal' | 'low')`は`update(activeSec: Sec) / dispose()`を持つ描画用の集合を返す。業務の状態を書き換える参照を渡さない。

- [ ] T19・T20とT16の背景・音停止を先に検査し、作業員の棚出し・包装・ラベル付け・受渡しと、他サンタの受取・移動・乗車・離陸・帰還を別の段階で描く。T02の仮の倉庫を世界観どおりの場面へ置き換える。
- [ ] 通常36人、低画質30人以上と他サンタ24人を維持する。開始時刻をずらし、約2秒ごとの離陸が分かるようにする。自分の受取口と発着を群衆で隠さない。
- [ ] 模型を再利用し、低画質では遠い人物の姿勢更新と描画をまとめる。停止中は背景と音も止め、再戦時は人物・音・入力の重複を残さない。
- [ ] `npx vitest run tests/domain/crowd-isolation.test.ts`、`npm run test:browser -- tests/browser/warehouse.spec.ts`を通す。同じ入力を両画質で再生し、業務状態が一致することを確認する。性能値の実測はS11へ残す。

### S08　3札・6担当を小画面へ収め、15言語と入力を整える

**依存：** S07。**ファイル：** `src/ui/{screens.ts,styles.css}`、`src/i18n/index.ts`、`src/i18n/messages/*.json`、`src/input/{pointer,keyboard,lifecycle}.ts`、`tests/content/translations.test.ts`、`tests/browser/ui.spec.ts`。
**入出力：** `renderScreen(state, settings)`は表示だけを更新する。`translate(locale, key, params): string`は全言語の共通キーと同じ変数を使う。`settings`は言語、音、画質、キー割当を持つ。

- [ ] T21〜T23を先に検査する。402×700で3札、最大6件の一覧、地図、停止、操縦を使い、横画面と長い翻訳でも欠けない配置にする。
- [ ] ホーム左上の「language」、任意名、説明、レンタル、開始を用意し、ゲーム内3時間／プレイ約6分、受取からの評価、容量・事故・ノルマを説明する。初回言語と音の初期値を要件へ合わせる。
- [ ] 札の予約領域、左下の移動、右下の地図・担当一覧・降車を配置する。44×44以上の操作、番号・絵・文字、指ごとの担当、同じボタン内で離す条件、スクロールと取消時の解除を実装する。ゲーム操作面だけへ矢印・Esc・Enter・1〜3・Tabを割り当て、長押し・余分な指・Enter/数字の繰返し・古い札IDを処理する。
- [ ] `npm run test:content`、`npm run test:browser -- tests/browser/ui.spec.ts`を通す。設定の再読込はS09の保存と合わせて検査し、実機での端操作・2本指はS11で確認する。

### S09　端末保存と、確認済みの記録受付をつなぐ

**依存：** S06の結果型とS08の設定。外部契約の読取り調査は先行できる。**ファイル：** `src/storage/{local,outbox}.ts`、`src/integration/ranking.ts`、`docs/integration-contract.md`、`tests/integration/records.test.ts`、`tests/browser/settings-persistence.spec.ts`。
**入出力：** `saveLocal(snapshot): {ok: boolean; reason?: string}`、`enqueueStart(runId)`、`enqueueResult(result: Result, optionalName: string)`を分ける。`snapshot`は設定、`rulesVersion + scenarioId`で区分したベスト、直近結果、runId付き送信待ちを持ち、進行中の勤務を含めない。ベストは同じ区分内で3種類を共通に比較する。

- [ ] 実験場の現行コードで受付先、認証、既存登録、開始/結果の重複排除、結果が先に届く場合、ルール区分、`reindeerType`の保存を調べ、根拠の版とパスを契約文書へ記録する。
- [ ] T24〜T26を検査用受付で先に書く。名無しでも開始を1回送り、名前ありの確定結果は0点・リタイアも送り、途中離脱の結果は作らない。
- [ ] 同じrunIdで再送し、前勤務への応答はその勤務の送信待ちだけへ反映する。保存拒否・破損・容量不足でもゲームと結果を使えるようにし、保存できなければ明示する。
- [ ] `npm run test:integration`、`npm run test:browser -- tests/browser/settings-persistence.spec.ts`を通す。実契約が未確認・不足なら外部連携は未完了と記録し、推測したURL・表名・鍵で接続しない。

### S10　順位、再戦、X共有を仕上げる

**依存：** S08・S09。**ファイル：** `src/integration/ranking.ts`、`src/share/x.ts`、`src/config/public.ts`、`index.html`、`public/og-image.png`、`tests/browser/share-ranking.spec.ts`。
**入出力：** `loadRanking({rulesVersion, scenarioId, pageSize: 30 | 500, cursor})`は順位と次ページを返す。`buildShare({result?: Result, canonicalUrl: string})`は名前なしの文面と共有URLを返す。cursorと同順位の表現は確認した受付契約へ合わせる。

- [ ] T27・T28を先に検査し、再戦→X共有→ホーム→詳細ランキング、結果上部の30件とその下の明細を並べる。空一覧と取得失敗を区別する。
- [ ] 詳細500人単位、ページ境界の同点同順位、同じルール・注文列の自己ベストを表示する。3種類は共通の順位で比較し、結果の種類を保持する。
- [ ] Pages設定と応答で正規URLを確認し、黒地白字のXボタン、作品名、紹介または得点・件数・種類、`#派遣のサンタクロース`を作る。HTMLへ共有画像と説明を設定する。
- [ ] `npm run test:browser -- tests/browser/share-ranking.spec.ts`を通す。投稿せず文面を確認し、共有から戻ったときに同じ結果を保つ。URL未確認なら公開確認の欄を未検証とする。

### S11　自動検査と実機試遊を分け、公開候補を確認する

**依存：** S01〜S10。**ファイル：** `vite.config.ts`、`playwright.config.ts`、`scripts/check-docs.mjs`、`.github/workflows/ci.yml`、`tests/browser/release.spec.ts`、`docs/validation-results.md`。
**入出力：** ビルド済み`dist`と、実施版・検査・実機・性能・外部接続・公開確認を分けた記録を作る。資料上の計画を成功結果として記入しない。

- [ ] T29・T30を作り、公開先のサブパスを確認してViteへ設定する。S02の設定を`E2E_SERVE=preview`のときだけ`npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`へ切り替え、未指定時は開発サーバーを使う。両方の`baseURL`と検査の開始先を設定したサブパスへ合わせる。
- [ ] `check:docs=node scripts/check-docs.mjs`を追加し、相対リンク、R01〜R30とT01〜T30、現行値の対応を検査する。自動実行ではlockfileから`npm ci`、ブラウザ環境には`npx playwright install --with-deps chromium webkit`を使い、型・状態・制作データ・保存と、ビルド後の画面検査を分ける。
- [ ] `npm ci`、`npm run typecheck`、`npm run test:domain`、`npm run test:content`、`npm run test:integration`、`npm run build`、`E2E_SERVE=preview npm run test:browser`、`npm run check:docs`を対象版で実行し、成功/失敗と未検査を記録する。
- [ ] iPhone実機の低画質で群衆30人以上・6件運搬・3札を含む60秒を3回測る。95％の描画間隔33.4ミリ秒以下を目標として記録し、5回再戦と縦横・2本指・端操作も確認する。
- [ ] 3種類それぞれの初配達、満載、部分配送後の追加受取、8件達成、事故復帰を試す。初配達45稼働秒以内と、容量・速さの利点が出るかを実測する。達成困難・種類差が偏る場合は要件・制作データ・検査・ルール版を同時調整してから候補を確定する。

## 5. 要件に対応する受け入れ検査30件

以下は将来実施する検査であり、現在の成功結果ではない。検査名にT番号を含める。分岐の検査には直接状態を与え、画面の検査は通常操作を使う。時刻・位置の検査用入口を公開用ビルドへ含めない。

| ID／担当 | 対応要件 | 入力と合格条件 |
|---|---|---|
| T01／S01 | R02・R03・R29 | 準備で20秒待ち開始を連打。開始前は21:00、開始後に1稼働秒で30ゲーム秒、360秒で24:00。開始通知は名無し・0受注でも1件、描画失敗なら0件。 |
| T02／S02 | R07・R10・R11・R13・R30 | 本番カメラの通常操作で1件を受注・照合・召喚・乗車・自動配送・空荷帰還・降車。未受取で家へ行っても屋根は光らず、完了しない。この段階の倉庫人物は仮の表示で、世界観と群衆の完成はT19で確認する。 |
| T03／S03 | R02・R06・R11 | 初期選択は中型。大型/中型/小型の容量6/4/2と速度9/12/18が開始時に固定され、勤務中変更不可。各容量+1件目の受注を拒否し、未受取分も数える。 |
| T04／S03 | R04・R05・R30 | 初回3札、12行を2周以上回し家と品・8/10/12秒・一意な番号を照合。掲載中の内容は不変、受注/失効で即補充、同時補充は枠順、満枠でも3札。480m四方、倉庫、12軒と4障害物が要件の座標どおり。 |
| T05／S03・S08 | R05・R06・R23・R24 | 8秒札は7.999秒で受注可、8.000秒は不可。入替え前のpointerdown→入替え後のpointerupと古いキーIDを拒否。受注済み札の期限通知が新札を消さず、同じコマンド再送も無効。 |
| T06／S03 | R06・R07 | 飛行中の受注で担当だけ増える。失効は減点なし、受注済み注文は元札の期限後も残る。容量満杯の受注、任意取消、即時引き直しで荷物や注文列を不正に進めない。 |
| T07／S02・S04 | R07・R08・R09 | 同品でも注文/家違いは拒否し、正しい候補は常に存在。選択のみでは0個、確定連打でも1個。10/12/14/16/18/20秒に6個受取なら各時刻を保持。展示包みは注文列と容量を消費しない。 |
| T08／S02・S04 | R09・R10 | 空荷召喚不可、召喚/乗車/降車は各1秒で連打による延長なし。召喚済みから追加待ちなしで受渡しへ戻れる。途中状態は操縦/受取/配送/事故なし、受注可。帰還は(0,18)基準8m・2m/秒を含み、各超過を拒否。降車開始で速度0、1秒後は中心。空荷/残荷物でもIDと時計を保持。 |
| T09／S04 | R12・R13 | 運搬中4＋受取待ち2／容量6を区別し、一覧・地図に地区/家/品/受取後秒数を表示。一覧中も時計は進む。Aを案内中にBへ近づけばBだけ完了し、案内変更で荷物/時計が不変。 |
| T10／S02・S05 | R13・R14 | 水平6mちょうどは完了、6.001mは不可。飛行中の高速通過は交差時刻で完了し、倉庫/乗降/未受取は不可。同じ家の2荷物を注文番号順で届け、別の家の荷物を残す。 |
| T11／S02・S05 | R14 | 受取済み注文・包み・家・時刻の対応を確認し、別箱/別家/受取前時刻を拒否。同域に滞在、再侵入、通知重複でも記録・枠解放・加点は1回。保存/ベル失敗でも配達記録は成立する。 |
| T12／S02・S05 | R11 | 北固定と画面方向が一致し、斜めでも各最高速度以下。毎秒`最高速度÷0.6`まで速度ベクトルが変わり、静止から0.6秒で最高速、解放後0.6秒で停止。外周は外向き速度だけ止めて内側へ戻れ、事故に数えない。 |
| T13／S05 | R15・R30 | 高速でも薄い障害物を検出し、円形半径1.25mで辺/角に停止・滑走。箱の角からx・z各1.2m外側は距離約1.697mで非接触。判定と模型を合わせ、配送域・発着域へ2m以上の余白を置き、全12軒に安全経路を確保。 |
| T14／S05 | R15 | 壁へ押し続けても30点1回、同時2壁も1回。円外縁が全障害物から0.1m以上を0.499秒では再判定不可、0.500秒で可。途中で近づくと離隔時計を解除。判定待ち中も壁を抜けず、荷物と受取時計を保持。 |
| T15／S01・S05 | R14・R19 | 359.9→360.2秒の更新で359.999秒の到達/事故は記録、360.000秒は拒否。360秒の乗降完了/受注/受取も不可。同時刻は乗降→接触/到達→失効補充→入力、接触後の経路で届かない家は完了させない。結果は1回。 |
| T16／S01・S05・S07 | R20・R21 | 召喚/乗車/飛行/降車/離隔待ち中に停止・回転・非表示。札寿命、配送時計、移動、背景、音も停止し、入力を解除。車両の途中段階と残秒を保持し、明示再開1回で続く。日時変更で不変。粗い描画でも同じ時刻付き入力の業務結果が一致する。 |
| T17／S06 | R17・R18 | 受取20秒→配送40秒は140点。経過0/0.999/1/59.999/60/90秒は160/160/159/101/100/100点。勤務中−30を表示し、結果でのみ0丸め。6件各20秒・事故2回・不足2件は840−60−160＝620点。 |
| T18／S06 | R16・R18・R19 | 完了注文7/8/9件で不足80/0/0点、8件達成の表示/音は1回で追加点なし。受注数・受取数・家の種類数では数えず、同家複数も各1件。事故なしの各20秒7件は900点、各60秒8件は800点。リタイアも同式、0件は評価合計−640・最終0。未完了は引継ぎのみ、再表示で再減点なし。 |
| T19／S07 | R01・R25 | 子どもの願い、サンタ服での棚出し・包装・ラベル付け、夜限定の派遣という説明と場面を照合。通常12作業員＋24他サンタ、低画質6以上＋24で30人以上。約2秒ごとの離陸と帰還を目視し、全員同時開始を避ける。自分の受取/出発が見える。 |
| T20／S07 | R25・R26 | 群衆の人数・画質・背景の動きを変えて同じ入力を再生し、注文列・荷物・点数・速度・時計・事故が一致。人物の経路と実際のプレイヤーの障害物を分離する。 |
| T21／S08 | R22・R23・R24 | 402×700と横で3札と6担当を確認でき、主要操作44×44以上。各札に注文番号/地区/家/品の名前と絵/残秒/受注を表示し、色・音だけに頼らない。長い翻訳でも時刻/停止/操縦/受注を覆わず、累計・n/8・内訳を表示。通知で全面を切り替えない。 |
| T22／S08 | R23・R24 | 移動＋受注の2本指、余分な指、長押し、pointercancel、画面端、一覧スクロールを検査。指の担当を固定し、同じボタン内・ID・状態で離した時だけ成立。古い札/受取を新札/乗車へ使わない。指定PCキーはゲーム操作面だけに作用し、名前入力や通常ボタンを奪わず、Enter/数字の長押しも1回。 |
| T23／S08 | R22・R24 | 15言語でキー/変数/家番号/絵を揃え、ブラウザ言語→不明時日本語、左上language、音は初期オンで開始後に再生。説明に容量/配送時計/事故/ノルマ/ゲーム3時間と約6分を含める。 |
| T24／S09 | R21・R22・R24・R27 | 保存拒否・破損・容量不足でも遊べて結果を見られ、未保存を表示。言語/音/画質/キー、直近結果、送信待ちを保持。ベストはrulesVersion＋scenarioId別・3種類共通で、低得点では下げない。進行中の勤務は復元しない。 |
| T25／S09 | R03・R29 | 名前の有無によらず開始1回、名無し結果は送信しない。名前あり0点/リタイアは送信、途中離脱は開始だけ。同じrunIdの再送と結果先着を契約どおり扱い、ルール/注文列/種類を保持する。 |
| T26／S09 | R21・R27・R29 | 応答消失・再送・前勤務の遅い成功/失敗で二重計上せず、現在のrunId/直近結果を上書きしない。通信停止中もゲームと結果を利用し、送信待ちを別に表示する。 |
| T27／S10 | R27・R29 | 上位30件、詳細500人、ページ境界の同点同順位、自己ベストを確認。指定の操作順と明細位置、種類の記録、再戦の選び直し/新runId、0件と取得失敗を区別。旧ルールの順位を混ぜない。 |
| T28／S10 | R28 | ホームは紹介、結果は得点・件数・種類、作品名・指定タグ・正規URLを共有し、入力名を含めない。黒地白字、戻った後も同じ結果。共有画像/説明は公開URLからの取得を別途確認する。 |
| T29／S11 | R30 | 公開ビルドを非ルート配下で開き、模型/音/翻訳/画像を取得。オフラインでも受注・照合・飛行・配達が進む。公開物に検査用の状態変更口がなく、対象外サービスへの接続や旧方式の操作がない。 |
| T30／S11 | R02・R11・R24・R25・R26・R30 | 実機低画質で30人以上・6運搬・3札を含む60秒×3回、描画間隔95％≤33.4msを目標として実測。再戦5回で人数/音/入力/資源が累積しない。全12軒、3種類の初配達45秒目標、満載、部分帰還、8件達成、事故復帰を試し、速度と点数の調整根拠を残す。 |

## 6. 記録・共有・公開の確認条件

外部受付の実契約は現時点で未確認。S09で実験場の現行コードと権限を確認する。Supabaseを使う場合も公開用キーからプロジェクトURL・表・関数を推測しない。確認した契約が不足する場合は、互換性を保つ変更を別途設計する。

提案識別子はゲーム`haken_no_santaclaus`、ルール`santa-rental-v1`、注文列`christmas-warehouse-v1`。登録済みか確認して採用し、旧方式の得点と混ぜない。表示名は本人確認として扱わず、結果の`reindeerType`を保持する。検査用と公開用の送信先を区別する。

URL共有時の題名・説明・画像を指定する情報（Open Graph Protocol）をHTMLへ置く。正規URLはPages設定と応答で確認し、画像は作品用デザインまたは実装画面から作る。画像ファイルの配置と共有先での表示確認を別々に記録する。

自動検査、iPhone実機操作、性能目標、3種類の試遊、外部接続、公開応答は別欄で記録する。WebKitの自動検査だけで実機確認済みと書かない。今回の文書更新ではゲーム本体の作成、依存導入、外部接続変更、公開、マージを行わない。

## 7. 参照版と文書の確認

参照ハーネスは版を固定する。[入口](https://github.com/chameleonjp-lab/chameleonjp-browser-game-harness/tree/774da55c3378addf6550ea7311938b58d7524b6f) ／ [ゲーム設計](https://github.com/chameleonjp-lab/chameleonjp-browser-game-harness/blob/774da55c3378addf6550ea7311938b58d7524b6f/domains/game-design.md) ／ [順位の既定](https://github.com/chameleonjp-lab/chameleonjp-browser-game-harness/blob/774da55c3378addf6550ea7311938b58d7524b6f/domains/ranking.md)。本作品の名前任意・上位30件を優先し、既定との差を保持する。

技術資料：[Three.js描画](https://threejs.org/docs/pages/WebGLRenderer)、[画面サイズ](https://threejs.org/manual/pages/responsive.html)、[指とマウスの入力](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)、[ページの表示状態](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)、[Vite静的公開](https://vite.dev/guide/static-deploy.html)、[Vitest](https://vitest.dev/guide/)、[Playwright設定](https://playwright.dev/docs/test-configuration)、[Playwrightブラウザ導入](https://playwright.dev/docs/browsers)。採用版で使える設定と互換性は実装開始時に再確認する。

文書確認ではR01〜R30とT01〜T30の対応、型と関数名、初回セットアップ順、時刻・容量・照合の境界、参照リンクを調べる。本書のゲーム実装検査と実機計測はすべて未実施であり、アプリ完成を示すものではない。
