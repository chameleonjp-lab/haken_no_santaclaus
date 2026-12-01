# 派遣のサンタクロース｜実装計画書

2026年12月1日（日本時間）／改訂版 v0.4（要件v0.4に対応）

> 実装担当へ：実装を別途依頼された段階で `superpowers:subagent-driven-development` または `superpowers:executing-plans` を使い、各段階のチェック項目を進める。本書の更新では実装を開始しない。

**目的：** 依頼を受け、工房で照合し、正しい家の煙突へ贈り物を届ける180秒のブラウザゲームを作る。
**構成：** ゲームの状態と時間を一か所で決め、画面・音・保存は決定済みの結果を受け取る。通常カメラで1件を遊び切ってから町・例外・記録を増やす。
**技術の提案：** Three.js、Vite、TypeScript、Vitest、Playwright。現時点ではREADMEと資料のみで、アプリ、依存設定、検査、自動実行設定は存在しない。
**要件の正本：** [要件仕様書 v0.4](santa-delivery-requirements.md)。根拠は[調査資料](uber-eats-delivery-research.md)、変更理由は[検証記録](santa-delivery-review.md)を参照する。

## 1. 全段階で守る条件

本書のファイル名・型・関数・構成は実装時の提案である。遊び方と数値は要件を優先し、変更する場合は要件・制作データ・検査を一緒に更新する。

| 項目 | 固定する内容 |
|---|---|
| 勤務・依頼 | 180秒、0〜144秒を12秒刻みの13枠、回答8秒、未完了の受諾注文は最大2件。説明中は計時せず、「配達を始める」で開始を1回記録する。 |
| 町・受取 | 160m四方、3地区各4軒、番号01〜12、中央と西側の2工房、4品。半径5m・水平速度1m/秒以下で受取画面を開ける。座標と13依頼は要件第11節を正本にする。 |
| 飛行・投下 | 高度固定、最高速度12m/秒、放出点高さ12m、口高さ8m、地面0m、屋根2〜6m、重力12.5m/秒²、縦初速0、口半径1.5m、箱半径0.35m、回収0.8秒。 |
| 例外 | 包装待ち・蓋閉鎖・受領魔法不通は別々の1注文。包装待ち3秒、返信3秒。問題がある煙突から水平5m以内で、当該箱が荷台にある場合に連絡できる。 |
| 画面 | iPhone 17 ProのSafari縦横、402×700、主要操作44×44表示ピクセル以上。番号・品の絵・文字を併用し、色と音だけで区別しない。 |
| 言語 | `ja/en/es/pt-BR/zh-Hans/fr/de/ko/ru/it/zh-Hant/id/tr/vi/th`。初回はブラウザの言語、判定不可は日本語。左上は「language」。 |
| 記録 | 名前任意、開始は名前によらず1勤務1回、名前ありの確定結果を登録。上位30件、詳細500人単位、同点同順位、自己ベスト、ルール版・予定表別の順位。 |
| 対象外 | 実在Uber、位置情報、決済、カメラ、電話帳へ接続しない。対面確認・暗証番号、同時3件、装備能力差、現実の料金計算は作らない。 |

実装開始時に各ライブラリの公式資料と互換性を確認し、採用した完全な版番号を `package.json`、`package-lock.json`、実行環境設定へ固定する。将来の最新版を本書で推測しない。自動検査では `npm ci` を使い、手元と同じ依存を再現する。

### 独立レビューで特に確認する入力

| 起こり得る問題 | 担当段階・検査 |
|---|---|
| 受諾・受取・受領通知の連打で、注文や報酬が二重になる | S01・S02・S06／T01・T06・T14 |
| 180秒と同時の投下・返信・準備完了・依頼発生で順序が逆転する | S01・S05／T10・T11・T12 |
| 指を置いたまま画面回転・非表示になり、移動や別ボタンの操作が残る | S02・S07／T04・T16 |
| 満枠中の依頼を後から復活させる、待機の開き直しで猶予を増やす | S03・S05／T02・T07・T08 |
| 保存失敗・応答消失・前勤務の遅い応答で結果や開始回数が変わる | S08・S09／T18・T19・T20 |

## 2. 作成するファイルと責任

以下は将来作るファイルであり、今回追加するアプリコードではない。画面の操作部分はHTMLとCSS、町はThree.jsで描く。描画処理から直接注文や点数を書き換えない。

| パス | 一つの責任 |
|---|---|
| `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts` | 依存・型検査・ビルド・公開先のサブパスを管理する。 |
| `src/main.ts`, `src/app/controller.ts` | 起動と描画確認、入力を命令へ変換し、状態変更後の処理を配る。 |
| `src/domain/types.ts`, `src/domain/rules.ts` | 共通型と要件の定数を定義する。画面や検査に定数を複製しない。 |
| `src/domain/run.ts`, `src/domain/clock.ts` | 開始、共通時計、停止、終了、結果確定を管理する。 |
| `src/domain/offers.ts`, `src/domain/orders.ts`, `src/domain/routes.ts` | 固定依頼、提示時の条件保存、受諾、未完了枠、増分経路を管理する。 |
| `src/domain/pickup.ts`, `src/domain/support.ts` | 店頭照合、準備待ち、連絡、辞退、工房返却を管理する。 |
| `src/domain/flight.ts`, `src/domain/drop.ts` | 移動、予測点、口の通過、着地、回収を計算する。 |
| `src/domain/settlement.ts` | 受領・返却・報酬・勤務目標・評価を一度だけ確定する。 |
| `src/content/town.ts`, `src/content/scenario.ts`, `src/content/validate.ts` | 工房・家・13依頼と、矛盾した制作データの検出を担当する。 |
| `src/view/scene.ts`, `src/view/camera.ts`, `src/view/reticle.ts`, `src/view/audio.ts` | 決定済みの状態を描き、音を鳴らす。模型・素材を再利用し、破棄する。 |
| `src/input/pointer.ts`, `src/input/keyboard.ts`, `src/input/lifecycle.ts` | 指・キーの担当を追跡し、回転・非表示・取消で全入力を解除する。 |
| `src/ui/screens.ts`, `src/ui/styles.css`, `src/i18n/index.ts`, `src/i18n/messages/*.json` | ホーム、準備、依頼、飛行、受取、支援、停止、結果、順位と15言語を表示する。 |
| `src/storage/local.ts`, `src/storage/outbox.ts`, `src/integration/ranking.ts` | 端末保存、送信待ち、確認済みの実験場受付との変換を担当する。 |
| `src/share/x.ts`, `src/config/public.ts`, `index.html`, `public/og-image.png` | 正規URL、Xの共有文、URL共有時の説明・画像を管理する。 |
| `tests/domain/*.test.ts`, `tests/content/*.test.ts`, `tests/integration/*.test.ts` | 描画を起動せず状態・制作データ・外部受付境界を検査する。 |
| `tests/browser/*.spec.ts`, `playwright.config.ts`, `scripts/check-docs.mjs` | 通常画面の操作と短い資料検査を行う。 |
| `.github/workflows/ci.yml`, `docs/validation-results.md`, `docs/integration-contract.md` | 自動検査、実機を含む検証記録、確認した外部契約を残す。 |

## 3. 状態・時間・通知の契約

### 主要型

時刻は勤務開始からの秒、距離はメートルで統一する。`Id`は実装時に勤務・注文・箱・工房・煙突を区別する型を付ける。次の型は境界を決める最小の一覧で、描画用の座標や翻訳文を正本にしない。

```ts
type Id = string;
type Sec = number;
type Vec2 = Readonly<{ x: number; z: number }>;
type Gift = 'bear' | 'train' | 'book' | 'ball';
type RunPhase = 'ready' | 'active' | 'paused' | 'settling' | 'finished';
type OrderPhase = 'pickupPending' | 'delivering' | 'returning' |
  'delivered' | 'returned' | 'cancelled' | 'handedOver';
type ParcelPhase = 'cargo' | 'falling' | 'recovering' | 'delivered' | 'returned' | 'handedOver';
type Problem = 'none' | 'lidClosed' | 'receiverOffline';
type ScenarioOrder = Readonly<{ scenarioOrderId: Id; workshopId: Id; chimneyId: Id;
  gift: Gift; slotSec: Sec; prepSec: 0 | 3; problem: Problem;
  busy: boolean; tipCap: 0 | 20; memoKey: string }>;
type RouteStop = Readonly<{ id: string; orderId: Id; kind: 'pickup' | 'dropoff' | 'return'; point: Vec2 }>;
type Route = Readonly<{ stops: readonly RouteStop[]; distance: number }>;
type Quote = Readonly<{ quoted: number; distance: number; estimateSec: Sec;
  onTimeLimitSec: Sec; extraDistance: number; extraEstimateSec: Sec | null }>;
type Offer = Readonly<{ orderId: Id; spec: ScenarioOrder; openedAt: Sec; expiresAt: Sec;
  additional: boolean; positionSnapshot: Vec2; pendingStopsSnapshot: readonly RouteStop[];
  routeSnapshot: Route; quote: Quote }>;
type Wait = { prepOpenedAt: Sec | null; prepReadyAt: Sec | null;
  prepCreditSec: Sec; replyAt: Sec | null; replyCreditSec: Sec;
  reportUsed: boolean; replyPending: boolean; returnAuthorized: boolean };
type Order = { orderId: Id; offer: Offer; phase: OrderPhase; acceptedAt: Sec;
  wait: Wait; misses: number; parcelId: Id | null;
  returnReason: 'voluntary' | 'receiverOffline' | null };
type Drop = Readonly<{ parcelId: Id; releasedAt: Sec; origin: Vec2; velocity: Vec2; releaseY: number }>;
type Parcel = { parcelId: Id; orderId: Id; phase: ParcelPhase;
  drop: Drop | null; recoverAt: Sec | null };
type Receipt = Readonly<{ runId: Id; orderId: Id; parcelId: Id; chimneyId: Id; crossedAt: Sec }>;
type LedgerEntry = Readonly<{ key: string; orderId: Id | null; kind: 'delivery' | 'return' | 'goal';
  quoted: number; onTime: number; firstTry: number; tip: number; returned: number; goal: number }>;
type Result = Readonly<{ runId: Id; rulesVersion: string; scenarioId: string;
  reason: 'timeout' | 'retired'; score: number; delivered: number; misses: number;
  onTime: number; satisfied: number; cancelledAfterAccept: number;
  receipts: readonly Receipt[]; ledger: readonly LedgerEntry[] }>;
type RunState = { runId: Id; rulesVersion: string; scenarioId: string; phase: RunPhase;
  now: Sec; resumePhase: 'active' | 'settling' | null; nextSlot: number; offer: Offer | null;
  orders: Record<Id, Order>; parcels: Record<Id, Parcel>; position: Vec2; velocity: Vec2;
  guidanceId: Id | null; selectedParcelId: Id | null; activeDropId: Id | null;
  dockedWorkshopId: Id | null; openLids: Set<Id>; receipts: Receipt[]; ledger: LedgerEntry[];
  processedCommands: Set<Id>; result: Result | null };
type Effect = { type: 'started'; runId: Id } | { type: 'received'; receipt: Receipt } |
  { type: 'returned'; orderId: Id } | { type: 'finished'; result: Result } |
  { type: 'notice'; key: string; orderId?: Id };
type Transition = Readonly<{ state: RunState; effects: readonly Effect[] }>;
```

町には要件第11節の座標、口の高さ、穴を除く屋根の衝突面、工房が扱う品を持つ。`orderId`は`runId + scenarioOrderId`、`parcelId`は当該注文に一意とする。設備状態は煙突単位に保持し、注文ごとに同じ家の蓋を作り直さない。残り時間・得点・未完了件数は正本から導出する。

### 命令と処理の境界

| 関数／定義先 | 入力 → 出力・約束 |
|---|---|
| `startRun(runId, scenarioId): Transition`／`run.ts` | 起動準備済みから開始する。`started`は1回。再戦は新しい識別子で作る。 |
| `advanceTo(state, targetSec): Transition`／`clock.ts` | 同一時計の到達時刻まで予定イベントを時刻順に処理する。停止中は進めない。 |
| `applyCommand(state, command): Transition`／`run.ts` | 命令は`{id, runId, at, type, payload}`。勤務違い・再処理・停止中の業務操作・終了後を拒否する。型ごとにpayloadを検査する。 |
| `issueDueOffers(state): Transition`／`offers.ts` | 枠を一度だけ通過し、満枠なら破棄する。表示する場合はその時点の条件を固定する。 |
| `quoteOffer(state, spec): Offer`／`orders.ts` | 現在位置・未処理地点・報酬・目安・基準・増分を固定し、受諾時も同じ値を保存する。 |
| `shortestRoute(position, stops): Route`／`routes.ts` | 受取→当該配達の制約を満たす全順序を比較。同距離は地点IDの辞書順。 |
| `predictCrossing(drop, mouthY): {at: Sec; point: Vec2}`／`drop.ts` | 照準と判定が共用する。注文先が正しいかを入力しない。 |
| `resolveDrop(state, parcelId, toSec): Transition`／`drop.ts` | 口の通過または最初の接触を1回解決し、正配・設備都合・誤配を分ける。 |
| `commitDelivery(state, receipt): Transition`／`settlement.ts` | 注文・箱・受領・明細・目標をまとめて更新してから演出通知を返す。 |
| `commitReturn(state, orderId, at): Transition`／`settlement.ts` | 元工房5m内・速度1以下・荷台の箱・未返却・資格を確認し、1回確定する。 |
| `finalizeRun(state, reason): Transition`／`run.ts` | 未完了を引継ぎとして閉じる。生成済みの結果を再確定しない。 |

命令型は `acceptOffer / declineOffer / setMove / setGuidance / selectParcel / openPickup / closePickup / choosePackage / drop / cancelBeforePickup / requestReturn / reportProblem / acknowledgeReturn / confirmReturn / pause / resume / retire`。受諾は`orderId`、包装選択は`orderId + packageOrderId`、投下は`parcelId`、連絡は`orderId + Problem`をpayloadにする。入力層が時刻と一意の命令IDを付け、押した指を別命令へ使い回さない。

### 時間と投下の計算

時計は端末の日時ではなく単調に増える経過時間から停止区間を除いて作る。描画が遅れた時間を捨てず、予定イベントと入力の境目で区切る。水平移動は固定間隔で更新し、同じ時刻付き入力列から描画頻度によらず同じ結果を得る。

180秒未満の同時刻は、準備/返信完了→荷物の交差・接触・回収・受領→回答期限失効→固定依頼提示→入力の受付順に処理する。180秒以上は既存の落下だけ進める。新しい受諾・受取・返却・投下と返信・準備完了を処理しない。リタイアでは空中の箱を採点しない。

投下時からの秒数を `t = sqrt(2 * (12 - mouthY) / 12.5)`、通過点を `origin + velocity * t` とする。高さ8mの口へ0.8秒、速度5m/秒なら4m先。口中心から1.15m以下を含め、1.16mを除く。口の交差と穴を除く屋根・地面の最初の接触を時刻順で解決する。地面まで最大約1.386秒で終わる。

最後の1個を確認中も通過・接触の実時刻を求め、時間内加点へ使う。残り表示は0。正配なら4件目標も確定し、失敗なら回収を待たず結果へ進める。結果確定後の返信、音、通信応答を採点に戻さない。

`commitDelivery`は`runId + orderId + delivery`を一意の明細キーにし、既存キー・完了注文・別箱を拒否する。一つの状態更新で受領記録、箱の除去、注文終了、報酬、4件目標を確定した後に通知する。返却は別キー、目標は`runId + goal4`。保存・音・表示の成功を確定条件にしない。

### 追加経路と待機控除

未受取は受取と配達、受取済み・連絡中・落下中・回収中は届け先、返却中は元工房を未処理地点にする。地点IDは予定IDに`pickup/dropoff/return`を付ける。新依頼込みと既存のみの最短距離の差を0以上にし、`ceil(追加距離/8)+4+新依頼の予定待ち秒`を追加目安にする。単独目安・追加目安・時間内基準を分け、追加受諾で既存基準を延ばさない。

待機控除は問題未解決、指定地点5m内、速度1以下、当該問題のために実際に待つ区間だけを積算する。包装・連絡ごと最大3秒、同時刻の二重加算なし。移動、他注文の作業、一時停止を加えない。準備・返信は開き直しや連打で再開始しない。

## 4. 実装の10段階

各段階で新規に示したパスを作り、既出のパスは変更する。検査は第5節の反例から書き、未実装で失敗することを確認してから必要な処理を加える。説明文の編集だけに、同じ処理を写した検査を増やさない。

### S01　起動・勤務時計・状態の正本を作る

**依存：** なし。**対象：** 設定5ファイル、`index.html`、`src/main.ts`、`src/app/controller.ts`、`src/domain/{types,rules,run,clock}.ts`、`tests/domain/run.test.ts`。起動用の最小描画確認を`src/view/scene.ts`に作り、S02で本番の場面へ広げる。
**入出力：** `startRun / advanceTo / applyCommand / finalizeRun`と第3節の型を次段階へ渡す。

- [ ] T01とT10〜T12の時計・段階遷移部分を`run.lifecycle`として記述し、開始連打、停止中入力、180秒の新規操作拒否を確認する。既存落下があればsettlingへ進む条件まではここで検査する。物理を含む終端はS02、返信はS05、最終投下の全加点はS06でそれぞれ検査を完成する。
- [ ] 依存を版固定し、`dev / typecheck / build / test:domain / test:content / test:integration / test:browser / check:docs`を実行スクリプトとして定義する。
- [ ] 準備・稼働・停止・最後の箱の確認・結果を分け、描画不能なら開始を増やさず理由と再試行を表示する。
- [ ] `npm run typecheck`と`npm run test:domain -- tests/domain/run.test.ts`が成功し、開始通知と結果が各1回であることを確認する。

### S02　1工房・正解1軒・誤配1軒を通常カメラで遊ぶ

**依存：** S01。**対象：** `src/domain/{flight,drop,pickup,settlement}.ts`、`src/view/{scene,camera,reticle}.ts`、`src/input/{pointer,lifecycle}.ts`、`playwright.config.ts`、`tests/domain/drop.test.ts`、`tests/browser/core.spec.ts`。Playwrightの開発サーバーとブラウザ実行の設定を、この段階で作る。
**入出力：** `predictCrossing / resolveDrop / commitDelivery`。要件の通常注文1件を入力し、受領または失敗理由を返す。得点内訳はS06で完成させる。

- [ ] T03・T04・T06の単件照合部分、T10の最終落下、T14の二重受領を失敗する検査にする。13件データのT05はS03で作る。S02では既定の単件Offerを検査用に与え、固定時刻の自動依頼はS03で完成させる。高さ12/8/0m、屋根2〜6mを模型と判定に共用する。
- [ ] 本番の斜め見下ろし・北固定・2本指操作で受諾→照合→受取→移動→投下→受領をつなぐ。説明や町全体の装飾より先にこの一往復を完成させる。
- [ ] 別煙突、縁の外、連打、落下中の旋回を試し、同じ箱が0.8秒後に戻り、当該注文だけが完了するようにする。
- [ ] `npm run test:domain -- tests/domain/drop.test.ts`と`npm run test:browser -- tests/browser/core.spec.ts`を通し、通常画面の照準と通過位置を比較する。実機未確認なら明記する。

### S03　固定13依頼と2工房・12軒へ広げる

**依存：** S02。**対象：** `src/content/{town,scenario,validate}.ts`、`src/domain/{offers,orders,routes}.ts`、`tests/content/scenario.test.ts`、`tests/domain/offers.test.ts`。
**入出力：** `issueDueOffers / quoteOffer / shortestRoute`。`validateScenario()`は違反した予定IDと項目名を返す。

- [ ] T02・T05・T13の条件を検査にする。要件第11節を転記し、例外は04/10専用、重複03は通常のみ、13枠で12軒を網羅することを検査する。
- [ ] 満枠なら枠を通過済みにし、依頼は1枚・8秒。提示時の条件を保存して、受諾を待つ間に数字を変更しない。
- [ ] 有効順序の全列挙と同距離の辞書順を実装し、「単独なら約○秒」「追加で約○秒」を別表示する。全住所は受諾時から確認可能にする。
- [ ] `npm run test:content`と`npm run test:domain -- tests/domain/offers.test.ts`を通し、見送りや満枠後も次依頼が固定時刻のままと確認する。

### S04　2注文の受取・荷台・案内先を分ける

**依存：** S03。**対象：** `src/domain/{orders,pickup}.ts`、`src/ui/screens.ts`、`tests/domain/pickup.test.ts`、`tests/browser/jobs.spec.ts`。
**入出力：** `openPickup / choosePackage / selectParcel / setGuidance`命令。受諾時は注文だけ、照合成功後に対応箱1個を作る。

- [ ] T05・T06の距離・速度境界、同品で番号違い、連打、受取前投下、2注文逆順を検査にする。
- [ ] 停泊時に入力を解除し時計は継続。正しい包装を明示選択した時点で工房・速度・期限・準備を再確認して受取を確定する。
- [ ] 箱の受取・回収で別の選択中箱を変えない。未受取・落下・回収・返却中も担当枠に数える。案内先と箱選択は独立、残り1箱ならそれを選ぶ。
- [ ] `npm run test:domain -- tests/domain/pickup.test.ts`と`npm run test:browser -- tests/browser/jobs.spec.ts`を通し、別工房で追加受取し任意順に届ける。

### S05　包装待ち・連絡・辞退・返却を加える

**依存：** S04。**対象：** `src/domain/{pickup,support,settlement}.ts`、`src/ui/screens.ts`、`tests/domain/support.test.ts`。
**入出力：** `reportProblem / requestReturn / acknowledgeReturn / cancelBeforePickup / confirmReturn`と`commitReturn`。猶予と返却資格は注文ごとに保持する。

- [ ] T07〜T09・T12を検査にし、開き直し、返信連打、5m外、虚偽報告、自分都合の返却を含める。
- [ ] 準備期限を初回開場時に1回作り、待機中は受取を無効にする。準備後に棚を改めて選んだ場合だけ積み、控除は実際に待った区間だけ加える。
- [ ] 連絡開始は配達中・荷台・返信未開始の場合のみ。連絡中は当該箱の投下と自主返却申請を拒否し、返却開始後は再連絡や配達再開を拒否する。取消後の準備・返信通知は無効にする。他注文は操作可能。正解先の設備都合回収はミス・初回資格喪失なし、他宛先は誤配にする。
- [ ] 不通の指示を確認後、元工房5m内・速度1以下・荷台・未返却を確認して返却する。`npm run test:domain -- tests/domain/support.test.ts`を通し、窓が光らず枠だけが空くことを確認する。

### S06　報酬明細・お礼・4件目標・勤務内評価を完成させる

**依存：** S05。**対象：** `src/domain/{orders,settlement}.ts`、`src/ui/screens.ts`、`tests/domain/settlement.test.ts`。
**入出力：** 提示済み`Offer.quote`を受諾時に保存し、`commitDelivery / commitReturn`が明細を確定、`finalizeRun`が`Result`を生成する。

- [ ] T13〜T15の境界・例・重複・0正配・他注文への非波及と、T10の最終投下による4件目標・お礼を検査にする。ここでT10の全条件を通す。
- [ ] 65m以下100点／超過140点、繁忙＋20、時間内＋30、初回＋20、お礼0か20、正配4件＋80、不通の正当返却30を要件の式で実装する。
- [ ] 提示・時間内・初回・お礼・返却と目標を別表示にする。見送りを辞退件数や満足度へ混ぜず、正配0件は評価なしにする。
- [ ] `npm run test:domain -- tests/domain/settlement.test.ts`を通し、230点＋140点＝370点・目標未達と、4件目の加点が1回であることを確認する。

### S07　15言語と画面・入力・説明を仕上げる

**依存：** S06。**対象：** `src/ui/screens.ts`、`src/ui/styles.css`、`src/i18n/*`、`src/input/{keyboard,lifecycle}.ts`、`src/view/audio.ts`、`tests/browser/ui.spec.ts`。
**入出力：** `renderScreen(state, settings)`は表示だけを更新。`translate(locale, key, params)`は全言語共通キーを使い、命令や識別子と混ぜない。

- [ ] T16とT17の表示・翻訳部分を作り、長文、番号・絵、ホームと結果の順序、PCキー変更を検査する。再読込による保持はS08の保存実装後にsettings-persistence検査として統合する。
- [ ] 成立した配達操作を基に出発前の説明を作る。ホーム左上「language」、音の初期オンと開始後の再生、結果の再戦→X共有→ホーム→詳細順位を守る。
- [ ] 依頼は予約した領域に表示し、操縦中に全画面へ切り替えない。メモは1行要約と詳細を用意する。受諾と投下を離し、表示前から接触中の指では受諾させない。
- [ ] 指ごとの担当、長押し・余分な指・取消を処理し、説明と順位のスクロールを残す。回転・非表示は共通の停止処理へ渡す。
- [ ] `npm run test:content`と`npm run test:browser -- tests/browser/ui.spec.ts`を通す。402×700と横で44×44以上と欠けを検査し、実機判定はS10へ記録する。

### S08　端末保存と実験場の受付契約をつなぐ

**依存：** 完了はS07後。保存処理と受付契約の調査はS06後から独立して準備できる。**対象：** `src/storage/{local,outbox}.ts`、`src/integration/ranking.ts`、`docs/integration-contract.md`、`tests/integration/records.test.ts`、`tests/browser/settings-persistence.spec.ts`。
**入出力：** `saveLocal(snapshot)`は成功または失敗理由を返す。`enqueueStart(runId)`と`enqueueResult(result, optionalName)`を分け、外部形式への変換は受付アダプターに閉じる。

- [ ] 現行の実験場コードで登録名、受付先、認証、名前任意、重複排除、結果先着、ルール別順位を確認し、根拠の版とパスを契約文書へ記録する。
- [ ] T18〜T20を検査用接続で先に作る。開始は名前なしでも記録し、結果は名前ありの0点・リタイアを含める。途中離脱は結果を作らない。
- [ ] 同じrunIdで送信待ちを保持し、古い応答は元勤務へ戻す。設定・ベスト・直近結果を保存し、失敗は未保存と知らせる。進行中の勤務を復元しない。
- [ ] `npm run test:integration -- tests/integration/records.test.ts`と`npm run test:browser -- tests/browser/settings-persistence.spec.ts`を通し、T17の再読込保持も完了させる。必要な受付能力がなければ連携を未完成として残し、架空のURL・表名・鍵で埋めない。

### S09　順位とX共有・URL共有用の情報を作る

**依存：** S07・S08。**対象：** `src/integration/ranking.ts`、`src/share/x.ts`、`src/config/public.ts`、`index.html`、`public/og-image.png`、`tests/browser/share-ranking.spec.ts`。
**入出力：** `loadRanking({rulesVersion, scenarioId, pageSize, cursor})`は順位と次ページを返す。`buildShare({result?, canonicalUrl})`は名前を含めないURLと文面を返す。

- [ ] T20・T21を作り、上位30、詳細500人、同点、0件と取得失敗、共有から戻った結果を検査する。ページ位置から順位を捏造しない。
- [ ] ハーネスの名前必須・上位10件をコピーせず、本作品の名前任意・上位30件を優先する。受付との差はS08の契約記録へ残す。
- [ ] Pages設定と応答で正規URLを確認し、黒地白字のX共有、作品名・紹介または得点/正配数・指定タグを作る。HTMLに説明と共有画像の絶対URLを設定する。
- [ ] `npm run test:browser -- tests/browser/share-ranking.spec.ts`を通す。投稿せず文面を確認する。公開先が未確認なら共有URLと画像の公開確認は未検証とする。

### S10　自動検査・実機計測を分けて公開候補を確認する

**依存：** S01〜S09。**対象：** `vite.config.ts`、`playwright.config.ts`、`scripts/check-docs.mjs`、`.github/workflows/ci.yml`、`docs/validation-results.md`、`tests/browser/release.spec.ts`。
**入出力：** ビルド済み`dist`と検証記録。公開済みとは扱わず、残件付きの候補をレビューできる状態にする。

- [ ] T22〜T24を実装し、確認済み公開先のサブパスをViteの`base`へ設定する。非ルート配下で模型・音・翻訳・共有画像が読み込めることを検査する。
- [ ] S01の型/単体設定とS02のブラウザ設定を再利用して変更判定を追加し、`domain-content`（型・状態・制作データ・受付）と`browser-smoke`（ビルド後の通常画面）を並列実行する。資料だけなら`check-docs`で相対リンク・要件対応・旧値混入を短く調べる。
- [ ] 実機低画質60秒×3回、再戦5回、縦横、画面端、移動＋投下を計測する。描画間隔95％が33.4ミリ秒以下は目標として実測し、自動WebKit検査を実機の証明にしない。
- [ ] `npm ci`、型検査、各検査、ビルドの対象版を記録する。初成功30秒以内の目標、公開予定表で正配可能な11軒と10番の正当返却、180秒内に4正配へ到達する代表経路を試遊し、未実機検証・未接続・未公開を明記してレビューへ渡す。

## 5. 受け入れ検査24件

以下は将来実施する検査であり、現在の成功結果ではない。T番号をテスト名に含め、画面検査は通常操作を使う。時刻と位置を固定する検査用入口は公開ビルドへ含めない。

| ID／担当 | 要件 | 入力と合格条件 |
|---|---|---|
| T01／S01 | R01・R24 | 準備で20秒待ち開始を連打。準備中180秒、開始通知1件。0受諾でも開始1回。描画失敗時は0回。 |
| T02／S03 | R03〜R05 | 0秒依頼は8秒未満のみ受諾、144秒依頼は152秒で閉じる。満枠の枠は復活せず、見送りは減点・辞退数・次依頼時刻へ影響しない。 |
| T03／S02 | R07〜R09 | 高さ差4m・速度5m/秒は0.8秒後4m先。中心距離1.15mは通過、1.16mは外れ。描画頻度によらず同じ入力列から同じ判定。 |
| T04／S02 | R06・R13・R25 | 北固定と画面方向が一致し速度12以下、指を離すと減速。境界から戻れる。取消・回転・非表示後に入力が残らない。 |
| T05／S03・S04 | R02・R04・R05 | 要件第11節と座標・13依頼が一致。例外04/10と通常重複03を検査。未受取・落下・回収・返却も2枠に含む。 |
| T06／S02・S04 | R04・R08〜R10・R19 | 5m内・速度1以下で受取。番号違いは不可、連打でも1箱。準備完了だけでは積まず再タップ時に再確認。受取・回収で別箱の選択を変えない。 |
| T07／S05 | R19・R20・R22 | 初回開場から準備3秒、開き直しても同期限。1秒待って離れたら控除は実停泊分のみ。最大3秒・重複加算なし・停止時間を含めない。 |
| T08／S05 | R09・R22 | 問題の家5m内・荷台から連絡し3秒後に解決。移動分は控除せず当該箱は連絡中投下不可。設備都合回収はミスなし、他宛先は常に誤配。返信中の自主返却、返却中の再連絡、取消後の遅い準備通知で注文が復活しない。 |
| T09／S05 | R04・R22・R23 | 受取前辞退は箱なし・0点・辞退1。受取後は元工房へ返却まで枠保持。元工房5m内・速度1以下・荷台・未返却を検査。不通資格だけ30点、自分都合0。 |
| T10／S01 | R12 | 179.9秒投下は最後まで判定、180.000秒の投下・受取・返却・受諾は不可。救済正配が4件目なら目標も含む。通過時刻で時間内判定。 |
| T11／S01 | R12・R13・R24 | 落下・回収・回答・包装・返信中に停止し全時計と音が止まる。明示再開1回。リタイアは空中箱0点、結果後の通知で成績不変。 |
| T12／S01・S05 | R05・R12・R20・R22 | 同時刻は準備/返信→荷物→失効→提示→入力順。180秒以降は既存落下のみ。長い更新でも飛ばさず、受取と取消の連続入力を状態条件で判定。 |
| T13／S03・S06 | R03・R11 | 65m以下100・超過140・繁忙＋20。提示後移動でもD/Q/目安/基準不変。経路増分は受取先行と辞書順に一致。時間内基準ちょうど＋30、直後0。 |
| T14／S02・S06 | R09〜R11・R21 | 誤投下は1回加算・0.8秒後同じ箱。他注文の初回資格を維持。受領重複で明細1、4件目標1。受領の箱・家・時刻が一致。案内先BのままA用の箱をAへ届けると正配、案内先AでもB用の箱をAへ入れると誤配。 |
| T15／S06 | R11・R17・R23 | 230＋140＝370、2正配で目標なし。0正配は評価なし、時間内かつ初回だけ満足。見送り・正当返却を満足度や辞退数へ混ぜない。 |
| T16／S07 | R14〜R18・R25 | 402×700と横で主要操作44×44以上。通知は予約領域、メモ要約と詳細、表示前の接触指は受諾不可。受諾の指が投下へ流れず、2本指・取消・PCキー変更・説明と順位スクロールが使える。 |
| T17／S07・S08 | R02・R14〜R18 | 15言語の同一キーと変数を検査。番号・絵・長文が欠けず、ホーム/結果の指定順を守る。音・言語・画質・キー設定を再読込で保持。 |
| T18／S08 | R13・R24 | 保存拒否・破損・容量不足でも操作と結果を使える。未保存を表示。進行勤務を復元せず、確定ベストを低得点で下げない。 |
| T19／S08 | R01・R17・R26 | 名無しでも開始1、名無し結果は送らない。名前あり0点・リタイアは送る。途中離脱は開始のみ。同じrunId再送と結果先着は確認済み契約に従う。 |
| T20／S08・S09 | R17・R24・R26 | 応答消失・古い応答で二重計上や直近結果上書きなし。順位30件・詳細500人・ページ境界の同点同順位。空一覧と取得失敗を区別。 |
| T21／S09 | R18 | ホーム紹介/結果の得点・正配数、作品名・指定タグ・正規URLを共有し名前なし。戻ると同じ結果。説明・画像URLを取得できる。 |
| T22／S10 | R24〜R26 | 公開用ビルドを非ルート配下で開き素材を取得。通信停止でも依頼・飛行・受領が進む。作品内不通と順位通信失敗を混同しない。 |
| T23／S10 | R06・R10・R25 | 実機低画質60秒×3回の描画間隔を記録。95％が33.4ミリ秒以下を目標とする。再戦5回で素材数が増え続けず、画質で判定不変。 |
| T24／S10 | R01〜R26 | 通常画面で初成功時刻、公開予定表の正配可能11軒と10番への正当返却、追加、待ち、最終投下、再戦を確認。全12軒の通常投下判定は例外を無効にした検査用データで別に確認する。初成功30秒以内は試作目標。180秒で4正配する代表経路を実測し、到達困難なら要件・予定表・検査を同時調整する。各Rの未確認理由を残す。 |

## 6. 記録・共有・公開の確認条件

外部受付はS08のアダプターに閉じる。Supabaseを使用する場合も現行コードの契約・権限・開始と結果の重複排除を確認してから接続する。公開用キーだけからプロジェクトURL、表、関数を推測しない。検査データの送信先と公開用の送信先を区別する。

提案識別子 `haken_no_santaclaus`、`santa-courier-v1`、`christmas-town-v1`は既存登録を確認して採用する。表示名は認証ではない。ルール版・予定表の区分が既存契約で保証できなければ旧得点と混ぜて公開しない。通信確認前も端末内の得点表示と再戦は使えるようにする。

URL共有時に題名・説明・画像を表示する情報（Open Graph Protocol）をHTMLへ置く。正規URLはPages設定と応答で確認する。共有画像は実装画面または作品用デザインから作り、実在の利用者名を含めない。ファイルを置けたことと共有先で表示確認できたことを別々に記録する。

自動検査の成功、実機の操作、性能目標、外部接続、公開先の応答は別欄で記録する。未確認の実機操作を「スマホ対応確認済み」と書かない。今回の資料更新ではアプリ作成、接続先変更、公開、マージを実行しない。

## 7. v0.3から実装前に明確化した点

| 発見した曖昧さ | 要件v0.4に合わせた計画 |
|---|---|
| 追加依頼の増分と読む間の数値変化 | S03で有効順序を全列挙し、提示時の条件を固定する。受諾時の無断再計算を行わない。 |
| 目安と時間内基準の混同 | S06で別表示・別判定にする。140点の例は時間内基準も超過した条件でT15へ固定する。 |
| 終了と返信・準備・依頼の同時発生 | 第3節の時刻順と180秒境界をT10〜T12で検査する。 |
| 煙突高さと最初の接触 | S02から12/8/0mと屋根2〜6mを使い、口・屋根・地面の時刻順を共用する。 |
| 自動積込・設備都合・返却連打 | S04・S05で明示選択、設備都合の初回資格保持、元工房条件と一度だけ返却を検査する。 |

## 8. 参照版と検査記録

参照ハーネスは版を固定する。[入口](https://github.com/chameleonjp-lab/chameleonjp-browser-game-harness/tree/774da55c3378addf6550ea7311938b58d7524b6f) ／ [ゲーム設計](https://github.com/chameleonjp-lab/chameleonjp-browser-game-harness/blob/774da55c3378addf6550ea7311938b58d7524b6f/domains/game-design.md) ／ [順位の既定](https://github.com/chameleonjp-lab/chameleonjp-browser-game-harness/blob/774da55c3378addf6550ea7311938b58d7524b6f/domains/ranking.md)。本作品は名前任意・上位30件を優先し、既定との差を保持する。

技術資料：[Three.js描画](https://threejs.org/docs/pages/WebGLRenderer)、[画面サイズ](https://threejs.org/manual/pages/responsive.html)、[指とマウスの入力](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)、[ページの表示状態](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)、[Vite静的公開](https://vite.dev/guide/static-deploy.html)、[Vitest](https://vitest.dev/guide/)、[Playwright設定](https://playwright.dev/docs/test-configuration)。採用版で使える設定は実装開始時に再確認する。

文書確認は要件対応、型と関数名、境界、参照リンクを対象とする。本書の実装検査はすべて未実施であり、アプリ完成を示すものではない。
