export type Id = string
export type Sec = number
export type Vec3 = Readonly<{ x: number; y: number; z: number }>
export type Offset = Readonly<{ lateral: number; vertical: number }>
export type Gift = 'bear' | 'train' | 'book' | 'ball'
export type ReindeerType = 'large' | 'medium' | 'small'
export type Rental =
  | Readonly<{ reindeerType: 'large'; capacity: 6; forwardSpeed: 9 }>
  | Readonly<{ reindeerType: 'medium'; capacity: 4; forwardSpeed: 12 }>
  | Readonly<{ reindeerType: 'small'; capacity: 2; forwardSpeed: 18 }>
export type SlotIndex = 0 | 1 | 2 | 3 | 4
export type Offer = Readonly<{
  orderId: Id
  n: number
  houseId: Id
  gift: Gift
  openedAt: Sec
  expiresAt: Sec
}>
export type OfferSlots = [Offer | null, Offer | null, Offer | null, Offer | null, Offer | null]
export type Expiry = Readonly<{
  slotIndex: SlotIndex
  orderId: Id
  expiresAt: Sec
}>
export type Order = {
  orderId: Id
  n: number
  houseId: Id
  gift: Gift
  acceptedAt: Sec
  phase: 'awaitingPickup' | 'carrying' | 'delivered' | 'stolen' | 'handedOver'
  parcelId: Id | null
  pickedUpAt: Sec | null
}
export type Parcel = {
  parcelId: Id
  orderId: Id
  houseId: Id
  gift: Gift
  phase: 'carried' | 'delivered' | 'stolen' | 'handedOver'
}
export type Sortie = Readonly<{
  sortieId: Id
  departedAt: Sec
  parcelIds: readonly Id[]
}>
export type RouteStop = Readonly<{ houseId: Id; orderIds: readonly Id[] }>
export type RoutePoint = Readonly<{ x: number; z: number; houseId?: Id }>
export type RoutePlan = {
  trace: RoutePoint[]
  version: number
  stops: RouteStop[]
  confirmed: boolean
}
export type CubicCurve = Readonly<{ p0: Vec3; p1: Vec3; p2: Vec3; p3: Vec3 }>
export type ArcSample = Readonly<{
  distance: number
  curveIndex: number
  t: number
}>
export type FlightPath = Readonly<{
  pathId: Id
  fromNodeId: Id
  toNodeId: Id
  curves: readonly CubicCurve[]
  arcTable: readonly ArcSample[]
  length: number
}>
export type PathPose = Readonly<{ position: Vec3; forward: Vec3; right: Vec3 }>
export type FlightLeg = Readonly<{ pathId: Id; targetHouseId: Id | null }>
export type FlightMode = 'delivery' | 'safeReturn' | 'sightseeing'
export type Flight = {
  mode: FlightMode
  leg: FlightLeg
  distance: number
  offset: Offset
  input: Offset
  waypointIndex: number
  safeWaypoints: Vec3[]
  sightseeingNextNode: number
}
export type Vehicle = {
  phase:
    | 'warehouse'
    | 'summoning'
    | 'summoned'
    | 'boarding'
    | 'flying'
    | 'landing'
  autoBoard?: boolean
  boardingStartedAt?: Sec
  completesAt: Sec | null
  position: Vec3
  forward: Vec3
  flight: Flight | null
}
export type CollisionEpisode = {
  armed: boolean
  clearSince: Sec | null
  recoveringUntil: Sec | null
  // After a wall hit the sleigh keeps flying straight away from the tower until this time.
  steerAwayUntil?: Sec | null
  touchingIds: readonly Id[]
}
export type Attack = {
  attackId: Id
  n: number
  direction: 'front' | 'frontLeft' | 'frontRight' | 'above'
  phase: 'telegraph' | 'lunge' | 'retreat'
  targetOrderId: Id
  targetParcelId: Id
  impact: Vec3
  fromForward: Vec3
  warnedAt: Sec
  strikeAt: Sec
  endsAt: Sec
  theftAttempted: boolean
}
export type AttackState = {
  sortieCount: number
  nextIndex: number
  eligibleSec: Sec
  active: Attack[]
}
export type Receipt = Readonly<{
  runId: Id
  orderId: Id
  parcelId: Id
  houseId: Id
  pickedUpAt: Sec
  deliveredAt: Sec
  elapsedSec: Sec
  basePoints: number
  speedPoints: number
}>
export type Accident = Readonly<{
  accidentId: Id
  at: Sec
  obstacleIds: readonly Id[]
  penalty: 30 | 50
}>
export type Theft = Readonly<{
  theftId: Id
  attackId: Id
  runId: Id
  orderId: Id
  parcelId: Id
  at: Sec
  secondsFromTakeoff?: Sec
  penalty: 70 | 90 | 250
}>
export type ReturnQuote = Readonly<{
  routeVersion: number
  fromSec: Sec
  arrivalAt: Sec
  durationSec: Sec
  remainingLeg: FlightLeg
  returnPathIds: readonly Id[]
}>
export type ReturnSkip = Readonly<{
  commandId: Id
  routeVersion: number
  fromSec: Sec
  toSec: Sec
  skippedSec: Sec
  reachedWarehouse: boolean
}>
export type Result = Readonly<{
  runId: Id
  rulesVersion: string
  scenarioId: string
  rental: Rental
  reason: 'timeout' | 'retired'
  delivered: number
  basePoints: number
  speedPoints: number
  accidents: readonly Accident[]
  accidentPenalty: number
  thefts: readonly Theft[]
  theftPenalty: number
  quotaShortfall: number
  quotaPenalty: number
  evaluationTotal: number
  finalScore: number
  receipts: readonly Receipt[]
  returnSkips: readonly ReturnSkip[]
  skippedSec: Sec
}>
export type RunState = {
  runId: Id | null
  rulesVersion: string
  scenarioId: string
  phase: 'ready' | 'active' | 'paused' | 'finished'
  now: Sec
  firstDepartureAt: Sec | null
  rental: Rental
  nextOrderIndex: number
  offerSeed: number
  offers: OfferSlots
  refreshReadyAt: Sec
  // A first-time pilot meets no enemy until the first parcel of the first sortie lands.
  calmFirstSortie: boolean
  orders: Record<Id, Order>
  parcels: Record<Id, Parcel>
  currentSortie: Sortie | null
  route: RoutePlan
  vehicle: Vehicle
  collision: CollisionEpisode
  attacks: AttackState
  receipts: Receipt[]
  accidents: Accident[]
  thefts: Theft[]
  returnSkips: ReturnSkip[]
  processedCommandIds: Set<Id>
  result: Result | null
}
export type DeliveryPose = Readonly<{
  position: Vec3
  forward: Vec3
  offset: Offset
}>
export type Effect =
  | { type: 'started'; runId: Id }
  | { type: 'delivered'; receipt: Receipt; vehiclePose: DeliveryPose }
  | { type: 'accident'; accident: Accident }
  | { type: 'attackWarning'; attack: Readonly<Attack> }
  | { type: 'dodged' }
  | { type: 'stolen'; theft: Theft; attack: Readonly<Attack> }
  | { type: 'cargoEmpty'; deliveredAll: boolean; stolenCount: number; perfect: boolean }
  | { type: 'quotaReached'; runId: Id }
  | { type: 'returnSkipped'; record: ReturnSkip }
  | { type: 'finished'; result: Result }
export type Transition = Readonly<{
  state: RunState
  effects: readonly Effect[]
}>
export type CommandBody =
  | { type: 'refreshOffers' }
  | { type: 'acceptOffer'; payload: { slotIndex: SlotIndex; orderId: Id } }
  | { type: 'receiveParcel'; payload: { orderId: Id } }
  | {
      type: 'setTrace'
      payload: { points: readonly RoutePoint[]; routeVersion: number }
    }
  | { type: 'confirmRoute'; payload: { routeVersion: number } }
  | { type: 'setEvasion'; payload: Offset }
  | {
      type: 'skipReturn' | 'sightsee' | 'returnNormally'
      payload: { routeVersion: number }
    }
  | {
      type: 'summon' | 'backToWarehouse' | 'board'
      payload: { routeVersion: number }
    }
  | { type: 'pause' | 'resume' | 'retire' }
export type Command = Readonly<{ id: Id; runId: Id; at: Sec }> & CommandBody
