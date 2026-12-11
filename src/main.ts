import { HomeClock, MotionCues } from './view/motion-state'
import './ui/styles.css'
import { HOUSE_BY_ID } from './content/town'
import { boardingSeconds } from './domain/rules'
import { hasFlightDanger } from './domain/ambush'
import type { RoutePoint, SlotIndex } from './domain/types'
import { addTracePoint, boardPoint, markTowerCrossings, markVisits, startTrace } from './ui/route-map'
import { keepPhrasesTogether } from './ui/phrases'
import {
  createReadyState,
  startRun,
  advanceTo,
  applyCommand,
  validateContent,
  hasOrderSpace,
  steeringLocked,
  type CommandBody,
  type Effect,
  type ReindeerType,
} from './domain/game'
import { bindSantaResultShare } from './ui/result-image'
import { santaThanks } from './i18n/santa-thanks'
import { NightScene, type WorkshopSound } from './view/scene'
import { Bells, musicFor } from './view/audio'
import { records, type RankingRow } from './integration/ranking'
import { detect, names, translator, type Key, type Lang } from './i18n'
import {
  btn,
  button,
  close,
  esc,
  home,
  homeArt,
  howToPlay,
  flightGuide,
  orderGuide,
  labRankingUrl,
  manifest,
  dispatch,
  dispatchFooter,
  rankRows,
  result,
  settings,
  updateHomeRental,
  updateTimes,
  shiftHud,
  secondsLeft,
  work,
} from './ui/markup'
const select = <T extends HTMLElement>(q: string) =>
  document.querySelector<T>(q)!
const shell = select('#shell'),
  surface = select('#surface'),
  layer = select('#layer'),
  art = select('#art'),
  toast = select('#toast'),
  pop = select('#pop'),
  dangerCue = select('#danger-cue'),
  canvas = select<HTMLCanvasElement>('#scene')
const baseKeys = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  up: 'ArrowUp',
  down: 'ArrowDown',
  pause: 'Escape',
  primary: 'Enter',
  list: 'Tab',
  accept1: 'Digit1',
  accept2: 'Digit2',
  accept3: 'Digit3',
  accept4: 'Digit4',
  accept5: 'Digit5',
}
const prefs = records.loadPrefs()
// Older settings may already use Digit4 or Digit5 for another action.
for (const action of ['accept4', 'accept5'] as const) {
  if (Object.hasOwn(prefs.keys, action) || !Object.values(prefs.keys).includes(baseKeys[action])) continue
  const alternate = baseKeys[action].replace('Digit', 'Numpad')
  prefs.keys[action] = Object.values(prefs.keys).includes(alternate) ? '' : alternate
}
prefs.keys = { ...baseKeys, ...prefs.keys }
const desktopInput = matchMedia('(hover: hover) and (pointer: fine)')
// A mouse may become the primary pointer on a phone. Keep its instructions touch-first.
const mobileDevice = /Mobi|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const showKeyboardControls = () => !mobileDevice && desktopInput.matches
const flightControls = () => flightGuide(t, showKeyboardControls() ? prefs.keys : undefined)
const requestedLanguage = new URLSearchParams(location.search).get('lang')
let lang = detect(requestedLanguage && Object.hasOwn(names, requestedLanguage) ? requestedLanguage : prefs.lang, navigator.languages),
  t = translator(lang),
  kind: ReindeerType = 'medium',
  name = '',
  s = createReadyState()
const sceneFrame = select<HTMLElement>('#scene-frame')
let previewScene: NightScene | undefined
let imageShare: ReturnType<typeof bindSantaResultShare> = null
let scene: NightScene | undefined,
  readiness = 'loading',
  panel = '',
  binding = '',
  retiring = false
let topRows: RankingRow[] = [],
  topStatus = 'loading',
  topRequest = 0
let choosing = false
let homeLanguage: string | undefined
let signature = '',
  panelSignature = '',
  messageUntil = 0,
  lastFrame = performance.now(),
  lastClock = lastFrame,
  seq = 0,
  joy: number | null = null
let draft: RoutePoint[] = startTrace()
let draftRun: string | null = null
let draftVersion = -1
let resumePanel = ''
let townView = false
let tracePointer: number | null = null
let strokeStart = 0
let joyOriginX = 0, joyOriginY = 0
let joyX = 0,
  joyY = 0,
  lastTiming = 0,
  contentReady = false,
  panelOpener = '',
  renderedPanel = ''
const down = new Map<
    number,
    { identity: string; x: number; y: number; at: number }
  >(),
  keys = new Set<string>()
// Commands received between flight frames are provisional until the next frame is visible.
const pendingInputs: { wall: number; apply: () => void }[] = []
const countdown = select('#countdown')
let timeUpUntil = 0
let scoreStartedAt = 0
let statusReadAt = -Infinity
let deliveryNotice = ''
let deliveryNoticeAt = 0
let deliveryNoticeUntil = 0
let claimedUntil = 0
const krampusSeenKey = 'haken-no-santaclaus:krampus-introduction'
let krampusSeen = false
try { krampusSeen = localStorage.getItem(krampusSeenKey) === '1' } catch { /* Session only. */ }
let drawIntroduction = false
let firstShift = false
let startedHere = false
const guideSteps = new Set<Key>()
let visibleGuide: Key | undefined
function startGuides() {
  firstShift = !startedHere
  startedHere = true
  try {
    const key = 'haken-no-santaclaus:first-shift'
    firstShift = firstShift && !localStorage.getItem(key)
    localStorage.setItem(key, '1')
  } catch { /* Keep the session flag when device storage is unavailable. */ }
  guideSteps.clear()
  visibleGuide = undefined
}
function currentGuide(): Key | undefined {
  if (!firstShift || s.phase !== 'active') return
  if (!panel && s.vehicle.flight?.mode === 'delivery' && s.receipts.length < 2) {
    visibleGuide = undefined
    return 'guideFly'
  }
  // The order hint goes away once the first order is taken.
  const step = panel === 'dispatch' && !Object.keys(s.orders).length ? 'guideOrder' :
    panel === 'route' && s.vehicle.phase === 'warehouse' ? 'guideRoute' : undefined
  if (step === visibleGuide) return step
  visibleGuide = undefined
  if (step && !guideSteps.has(step)) {
    guideSteps.add(step)
    visibleGuide = step
  }
  return visibleGuide
}
let pausedForGap = false
let nightView = false
// Big center pop for each delivery and the quota celebration.
function celebrate(html: string, kind: 'delivery' | 'quota') {
  pop.dataset.kind = kind
  pop.innerHTML = html
  pop.classList.remove('show')
  void pop.offsetWidth
  pop.classList.add('show')
}
// Flight stands still while the player reads the map or the order list in the air.
const flightHeld = () => (panel === 'dispatch' || panel === 'route') && s.vehicle.flight?.mode === 'delivery'
const bells = new Bells()
const workshopSound = (name: WorkshopSound) => bells.ring(name)
bells.setVisible(!document.hidden)
bells.setEnabled(prefs.sound)
document.documentElement.lang = lang
keepPhrasesTogether(document.body, () => lang)
shell.tabIndex = -1
function say(text: string, event = '') {
  toast.dataset.event = event
  toast.textContent = text
  messageUntil = performance.now() + 2500
  toast.classList.add('visible')
}
function settingsSave() {
  const r = records.savePrefs(prefs)
  if (!r.ok) say(t('unsaved'))
  bells.setEnabled(prefs.sound)
  scene?.quality(prefs.quality === 'low')
}
function cancelStroke() {
  if (tracePointer === null) return
  const id = tracePointer
  tracePointer = null
  draft.length = strokeStart
  if (layer.hasPointerCapture(id)) layer.releasePointerCapture(id)
  refreshTrace()
}
function clearInput() {
  pendingInputs.length = 0
  cancelStroke()
  down.clear()
  keys.clear()
  joy = null
  joyX = joyY = 0
  if (s.vehicle.flight) s.vehicle.flight.input = { lateral: 0, vertical: 0 }
}
const motionInput = new MotionCues(),
  homeClock = new HomeClock()
function command(c: CommandBody, clock = s.now) {
  if (!s.runId) return
  const acceptedBefore =
    c.type === 'acceptOffer' && !!s.orders[c.payload.orderId]
  const confirmedBefore = s.route.confirmed
  const tr = applyCommand(s, {
    ...c,
    runId: s.runId,
    at: clock,
    id: s.runId + '/' + ++seq,
  })
  if (
    c.type === 'acceptOffer' &&
    !acceptedBefore &&
    s.orders[c.payload.orderId]
  )
    motionInput.acceptedAt = s.now
  if (c.type === 'confirmRoute' && !confirmedBefore && s.route.confirmed)
    motionInput.confirmedAt = s.now
  effects(tr.effects)
}
function effects(list: readonly Effect[]) {
  if (!list.length) return
  const messages: string[] = []
  const incidents: string[] = []
  let incident: 'stolen' | 'accident' = 'accident'
  const emphasis = ['quotaReached', 'delivered'] as const
  const event = emphasis.find(type => list.some(e => e.type === type))
  const sounded = new Set<Effect['type']>()
  for (const e of list) {
    if (!sounded.has(e.type)) {
      if (e.type === 'finished') {
        const best = records.getBest()
        bells.ring(!best || e.result.finalScore > best.finalScore ? 'personalBest' : 'finished')
      } else if (e.type === 'cargoEmpty' && e.perfect) bells.ring('perfectDelivery')
      else bells.ring(e.type)
    }
    sounded.add(e.type)
    switch (e.type) {
      case 'started':
        motionInput.reset()
        startGuides()
        records.onStart(e.runId, s.rental)
        break
      case 'attackWarning':
        if (!krampusSeen && s.phase === 'active') {
          clearInput()
          resumePanel = ''
          command({ type: 'pause' })
          panel = 'krampus'
          drawIntroduction = true
        }
        break
      case 'delivered': {
        const heading = Math.atan2(e.vehiclePose.forward.x, e.vehiclePose.forward.z)
        motionInput.deliveries.set(e.receipt.parcelId, {
          position: e.vehiclePose.position,
          yaw: scene?.sledYawAt(e.receipt.deliveredAt, heading) ?? heading,
          bank: prefs.steady
            ? 0
            : (scene?.bankAt(
                e.receipt.deliveredAt,
                e.vehiclePose.offset.lateral,
                s.rental.reindeerType,
              ) ?? 0),
        })
        if (!list.some(other => other.type === 'quotaReached'))
          celebrate('<b>+' + (e.receipt.basePoints + e.receipt.speedPoints) + '</b>' +
            (e.receipt.speedPoints ? '<small>' + esc(t('bonus')) + ' +' + e.receipt.speedPoints + '</small>' : ''), 'delivery')
        break
      }
      case 'accident':
        incidents.push(t('towerHit') + '　−' + e.accident.penalty)
        break
      case 'stolen':
        motionInput.lastTheft = e.attack
        incident = 'stolen'
        incidents.push('⚠ ' + t('stolen') + '　−' + e.theft.penalty)
        break
      case 'quotaReached':
        celebrate('<b>★ ' + esc(t('quotaMet')) + ' ★</b><small>' + esc(t('quotaBonus')) + '</small>', 'quota')
        break
      case 'cargoEmpty':
        messages.push(e.deliveredAll ? t('allDelivered') : t('someStolen').replace('{n}', String(e.stolenCount)))
        clearInput()
        break
      case 'finished':
        toast.classList.remove('visible')
        clearInput()
        panel = ''
        retiring = false
        if (e.result.reason === 'timeout') timeUpUntil = performance.now() + 2000
        records.onResult(e.result, name)
        void fetchTop()
        break
    }
  }
  if (s.phase === 'finished') return
  if (messages.length && (event || incidents.length)) {
    deliveryNotice = messages.join(' · ')
    deliveryNoticeAt = s.now + (event ? 0.45 : 0)
    deliveryNoticeUntil = deliveryNoticeAt + 2.5
  } else if (messages.length) say(messages.join('\n'))
  if (incidents.length) say(incidents.join('\n'), incident)
}
async function fetchTop() {
  const id = ++topRequest
  topStatus = 'loading'
  topRows = []
  try {
    // getRanking already waits for pending scores, but not for delayed starts.
    const r = await records.getRanking(0, 30)
    if (id !== topRequest) return
    topRows = r.rows
    topStatus = 'loaded'
  } catch {
    if (id !== topRequest) return
    topStatus = 'error'
  }
  paint(true)
}
function openOrdersOnArrival() {
  if (s.phase !== 'active' || s.vehicle.phase !== 'warehouse') return
  if (toast.dataset.event === 'stolen' || toast.dataset.event === 'accident') toast.classList.remove('visible')
  loadWaitingOrders()
  setPanel('dispatch')
}
function loadWaitingOrders() {
  const extendDraft = draftRun === s.runId && draftVersion === s.route.version
  for (const order of Object.values(s.orders)) {
    if (order.phase === 'awaitingPickup')
      command({ type: 'receiveParcel', payload: { orderId: order.orderId } })
  }
  if (extendDraft) draftVersion = s.route.version
}
function setPanel(p: string) {
  cancelStroke()
  if (p === 'route' && (draftRun !== s.runId || draftVersion !== s.route.version)) {
    townView = false
    draftRun = s.runId
    draftVersion = s.route.version
    draft = s.route.trace.length ? s.route.trace.map(pt => ({ ...pt })) : startTrace()
  }
  if (p && (joy !== null || keys.size)) {
    keys.clear()
    joy = null
    joyX = joyY = 0
    evade()
  }
  if (p !== 'dispatch') claimedUntil = 0
  panel = p
  binding = ''
  retiring = false
  down.clear()
  paint(true)
}
function pause(gap = false) {
  if (s.phase !== 'active') return
  resumePanel = panel === 'dispatch' || panel === 'route' ? panel : ''
  clearInput()
  pausedForGap = gap
  command({ type: 'pause' })
  panel = 'pause'
  retiring = false
  paint(true)
}
function reset(replay = false) {
  timeUpUntil = 0
  nightView = false
  choosing = replay
  s = createReadyState()
  deliveryNotice = ''
  claimedUntil = 0
  clearInput()
  selectRental('medium')
  panel = ''
  toast.classList.remove('visible')
  paint(true)
  window.scrollTo(0, 0)
}
function modalBody() {
  switch (panel) {
    case 'lang':
      return (
        '<div class="languages">' +
        Object.entries(names)
          .map(([code, n]) =>
            btn(
              'language',
              esc(n),
              code === lang ? 'chosen' : '',
              'lang="' + code + '" data-value="' + code + '"',
            ),
          )
          .join('') +
        '</div>'
      )
    case 'krampus':
      return '<div class="warning-band"><div class="warning-copy"><span class="warning-word" aria-hidden="true">WARNING</span>' +
        '<p class="krampus-copy">' + esc(t('krampusIntro')) + '</p><p class="key-tags"><span>↑↓ ' + esc(t('heightKeys')) +
        '</span><span>←→ ' + esc(t('turnKeys')) + '</span></p>' + button('resume', 'tryDodge', t, 'primary') + '</div>' +
        '<img class="krampus-portrait" alt="" src="models/portraits/krampus.webp"></div>'
    case 'help':
      return howToPlay(t, flightControls())
    case 'settings':
      return (
        settings(t, prefs, showKeyboardControls()) +
        (binding ? '<p role="status">⌨　' + esc(binding) + ' …</p>' : '')
      )
    case 'dispatch':
      return (visibleGuide === 'guideOrder' ? '<p class="first-guide">' + esc(orderGuide(t)) + '</p>' : '') + dispatch(t, s)
    case 'route':
      return manifest(t, s, draft, townView, visibleGuide === 'guideRoute')
    case 'pause':
      return retiring
        ? '<p>' +
            esc(t('retireConfirm')) +
            '</p><div class="actions">' +
            button('retireNow', 'retire', t, 'primary') +
            button('cancelRetire', 'back', t) +
            '</div>'
        : (pausedForGap ? '<p role="status">' + esc(t('frameGap')) + '</p>' +
            '<label class="setting">' + esc(t('quality')) + ' · ' + esc(t('low')) +
            '<input type="checkbox" data-setting="low" ' + (prefs.quality === 'low' ? 'checked' : '') + '></label>' : '') +
          '<div class="actions">' +
            button(
              'resume',
              readiness === 'ready'
                ? 'resume'
                : readiness === 'error'
                  ? 'retry'
                  : 'loading',
              t,
              'primary',
              '',
              readiness === 'loading',
            ) +
            button('retire', 'retire', t) +
            '</div>'
    default:
      return ''
  }
}
function statusStamp() {
  return [
    s.phase,
    s.vehicle.phase,
    s.vehicle.flight?.mode,
    s.route.version,
    s.route.confirmed,
    Object.keys(s.orders).length,
    s.receipts.length,
    s.thefts.length,
    s.accidents.length,
  ].join('|')
}
function controlSelector(control: Element | null) {
  if (!(control instanceof HTMLElement)) return ''
  return [
    'data-act', 'data-setting', 'data-order', 'data-house', 'data-key', 'data-value',
  ]
    .filter((key) => control.hasAttribute(key))
    .map((key) => '[' + key + '="' + CSS.escape(control.getAttribute(key)!) + '"]')
    .join('')
}
let lastVehicle = s.vehicle.phase
let lastLunge: string | undefined
function syncAudio(timeUp: boolean) {
  bells.scene(timeUp ? 'shift' : musicFor(s), s.phase === 'paused')
  const phase = s.vehicle.phase
  if (s.phase === 'active' && phase !== lastVehicle) {
    if (phase === 'summoning') bells.ring('summon')
    if (phase === 'summoned') bells.ring('hooves')
    if (phase === 'flying') bells.ring('takeoff')
    if (phase === 'landing') bells.ring('land')
  }
  const lunging = s.attacks.active.find(a => a.phase === 'lunge')
  if (s.phase === 'active' && lunging && lunging.attackId !== lastLunge) bells.ring('lunge')
  lastLunge = lunging?.attackId
  lastVehicle = phase
}
function paint(force = false) {
  const timeUp = performance.now() < timeUpUntil
  syncAudio(timeUp)
  const left = secondsLeft(s)
  const count = timeUp ? 'TIME UP' : s.phase === 'active' && left <= 10 && left > 0 ? String(left) : ''
  if (countdown.textContent !== count) countdown.textContent = count
  if (panel && !renderedPanel)
    panelOpener = controlSelector(document.activeElement)
  const danger = hasFlightDanger(s)
  document.body.classList.toggle('flight-danger', danger)
  const threat = danger ? s.attacks.active.find(a => !a.theftAttempted) : undefined
  const cue = threat && !panel ? threat.direction : ''
  if (dangerCue.dataset.dir !== cue) {
    dangerCue.dataset.dir = cue
    dangerCue.textContent = cue ? t(cue) : ''
  }
  const guide = currentGuide()
  const stamp = statusStamp(),
    homePage = s.phase === 'ready',
    finished = s.phase === 'finished' && !timeUp,
    key = [stamp, finished, Boolean(panel), guide, lang, kind, choosing, readiness, topStatus, nightView].join('/')
  if ((!finished || s.result!==imageShare?.result || lang!==imageShare?.lang) && imageShare) {
    imageShare.dispose(); imageShare=null
  }
  if (force || signature !== key) {
    signature = key
    const mode = homePage ? 'home' : finished ? 'finished' : 'working'
    shell.className = mode + (homePage && choosing ? ' choosing' : '') + (finished && nightView ? ' night' : '')
    if (!homePage) homeLanguage = undefined
    if (homePage) {
      if (homeLanguage !== lang + choosing) {
        art.innerHTML = choosing ? '' : homeArt(t)
        surface.innerHTML = home(t, lang, name, choosing)
        homeLanguage = lang + choosing
      }
      updateHomeRental(surface, t, kind, readiness, choosing)
    } else if (finished && s.result) {
      if (!surface.querySelector('.result') || !imageShare) {
        const bubble = document.createElement('p')
        bubble.className = 'santa-thanks'
        bubble.textContent = santaThanks(lang, s.result.finalScore)
        art.replaceChildren(bubble)
        scoreStartedAt = performance.now()
        surface.innerHTML = result(t, lang, s.result, rankRows(t, topRows, topStatus))
        imageShare = bindSantaResultShare(surface,t,lang,s.result,records.getBest()?.finalScore??s.result.finalScore,bubble.textContent??'')
      } else {
        const board = surface.querySelector<HTMLElement>('.result-ranks')!
        const rows = rankRows(t, topRows, topStatus)
        // Compare with the markup we wrote: the shown markup gains <wbr> between Japanese phrases.
        if (board.dataset.rows !== rows) {
          board.innerHTML = rows
          board.dataset.rows = rows
        }
      }
    } else {
      const activeControl = !panel && surface.contains(document.activeElement)
        ? controlSelector(document.activeElement) : ''
      art.replaceChildren()
      surface.innerHTML = work(t, s, guide === 'guideFly' ? flightControls() : '', !panel)
      if (activeControl) surface.querySelector<HTMLElement>(activeControl + ':enabled')?.focus({ preventScroll: true })
      stickVisual()
    }
  }
  const modKey = [
    key,
    panel,
    panel === 'dispatch' ? s.nextOrderIndex : '',
    townView,
    binding,
    retiring,
  ].join('/')
  if (force || panelSignature !== modKey) {
    panelSignature = modKey
    const samePanel = Boolean(panel) && renderedPanel === panel
    const selected = samePanel ? controlSelector(document.activeElement) : ''
    const slot = samePanel && document.activeElement instanceof HTMLElement ? document.activeElement.dataset.index : undefined
    const detailsScroll = samePanel ? layer.querySelector('.manifest-details')?.scrollTop ?? 0 : 0
    const scroll = samePanel
      ? layer.querySelector('.dialog-body')?.scrollTop ?? 0
      : 0
    const title =
      panel === 'lang'
        ? t('languageLabel')
        : t(
            (
              {
                settings: 'settings',
                help: 'help',
                route: 'route',
                dispatch: 'orders',
                pause: 'paused',
                krampus: 'krampusTitle',
              } as Record<string, Key>
            )[panel] ?? 'close',
          )
    layer.innerHTML = panel
      ? '<div class="shade"><section class="dialog" data-panel="' + panel + '" role="dialog" aria-modal="true" aria-labelledby="dialog-title">' +
        (homePage || finished ? '' : '<div class="dialog-hud">' + shiftHud(t, s) + '</div>') +
        '<header><h2 id="dialog-title">' +
        esc(title) +
        '</h2>' +
        (panel === 'dispatch' ? button('refreshOffers', 'refreshOffers', t, 'refresh-orders') : '') +
        (panel === 'pause' || panel === 'krampus' ? '' : close(t)) +
        '</header><div class="dialog-body">' +
        modalBody() +
        '</div>' + (panel === 'dispatch' ? dispatchFooter(t, s) : '') + '</section></div>'
      : ''
    if (panel === 'route') refreshTrace()
    shell.inert = !!panel
    const body = layer.querySelector('.dialog-body')
    if (body) body.scrollTop = scroll
    const details = layer.querySelector('.manifest-details')
    if (details) details.scrollTop = detailsScroll
    if (panel) {
      const target =
        (selected && layer.querySelector<HTMLElement>(selected + ':enabled')) ||
        (slot !== undefined && (layer.querySelector<HTMLElement>(`[data-index="${CSS.escape(slot)}"]:enabled`) ||
          layer.querySelector<HTMLElement>('[data-act="loadOrders"]'))) ||
        layer.querySelector<HTMLElement>('button:enabled:not(.pause)')
      target?.focus({ preventScroll: true })
    } else if (renderedPanel) {
      const opener =
        panelOpener && surface.querySelector<HTMLElement>(panelOpener + ':enabled')
      ;(opener || shell).focus({ preventScroll: true })
    }
    renderedPanel = panel
  }
  if (s.phase === 'active' || s.phase === 'paused' || timeUp) {
    updateTimes(t, s)
    const banner = surface.querySelector<HTMLElement>('[data-delivery-notice]')
    if (banner) {
      const message = s.now >= deliveryNoticeAt && s.now < deliveryNoticeUntil ? deliveryNotice : ''
      if (banner.textContent !== message) banner.textContent = message
    }
    const note = layer.querySelector<HTMLElement>('[data-claimed]')
    if (note) {
      const show = panel === 'dispatch' && performance.now() < claimedUntil && hasOrderSpace(s)
      const message = show ? t('claimed') : ''
      if (message !== note.textContent) note.textContent = message
    }
  }
  const wall = performance.now()
  if (finished && s.result) {
    const counter = surface.querySelector<HTMLElement>('[data-score-count]')
    const fraction = prefs.steady || matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 1 : Math.min(1, (wall - scoreStartedAt) / 1050)
    const value = String(Math.round(s.result.finalScore * (1 - (1 - fraction) ** 2)))
    if (counter && counter.textContent !== value) counter.textContent = value
  }
  if (finished && (force || wall - statusReadAt > 750)) {
    statusReadAt = wall
    const pending = records.pending
    const st = document.querySelector('#save-state')
    if (st)
      st.textContent = [
        records.unsaved ? t('unsaved') : '',
        pending ? t(records.sending ? 'pending' : 'sendLater') : '',
      ]
        .filter(Boolean)
        .join(' · ')
  }
}
function advanceClock(wall: number, presentWarning = false) {
  const dt = Math.max(0, (wall - lastClock) / 1000)
  lastClock = Math.max(wall, lastClock)
  if (s.phase !== 'active' || flightHeld()) return
  const expired = panel === 'dispatch' && hasOrderSpace(s) && s.offers.some((o) => o && o.expiresAt <= s.now + dt)
  const wasReturning = s.vehicle.phase === 'landing' || s.vehicle.flight?.mode === 'safeReturn'
  const lastOffer = s.nextOrderIndex
  const before = s.now
  const transition = advanceTo(s, before + dt, presentWarning || !krampusSeen)
  const warning = transition.effects.at(-1)?.type === 'attackWarning'
  // Draw the actual spawn before consuming the rest of this frame or later steering input.
  if (presentWarning && warning) lastClock = wall - Math.max(0, dt - (s.now - before)) * 1000
  effects(transition.effects)
  if (wasReturning) openOrdersOnArrival()
  if (s.phase === 'active' && panel === 'dispatch' && lastOffer !== s.nextOrderIndex) bells.ring('refresh', .4)
  if (expired && hasOrderSpace(s)) claimedUntil = wall + 2500
  return presentWarning && warning
}
function inputAt(wall: number, apply: () => void) {
  const v = s.vehicle
  if (
    s.phase === 'active' &&
    (v.flight?.mode === 'delivery' || v.phase === 'boarding' || v.autoBoard)
  ) {
    pendingInputs.push({ wall, apply })
    return
  }
  advanceClock(wall)
  apply()
}
function presentClock(wall: number) {
  const gap = (wall - lastFrame) / 1000
  const v = s.vehicle
  const departureAt = v.phase === 'boarding' ? v.completesAt :
    v.autoBoard && v.completesAt !== null ? v.completesAt + boardingSeconds(s.firstDepartureAt) : null
  if (
    s.phase === 'active' &&
    !flightHeld() &&
    gap > 0.25000001 &&
    (v.flight?.mode === 'delivery' ||
      (departureAt !== null && s.now + (wall - lastClock) / 1000 >= departureAt))
  ) {
    pause(true)
    lastClock = wall
    return
  }
  while (pendingInputs.length && pendingInputs[0].wall <= wall) {
    const input = pendingInputs[0]
    if (advanceClock(input.wall, true)) return
    pendingInputs.shift()
    if (s.phase === 'active') input.apply()
  }
  advanceClock(wall, true)
}
function frame(wall: number) {
  const dt = Math.max(0, (wall - lastFrame) / 1000)
  presentClock(wall)
  lastFrame = wall
  if (wall >= messageUntil && toast.classList.contains('visible'))
    toast.classList.remove('visible')
  const home = s.phase === 'ready',
    ceremony = (s.phase === 'finished' && performance.now() >= timeUpUntil) || (home && !choosing),
    show = home || ceremony || s.phase === 'active' || drawIntroduction
  motionInput.homeTime = homeClock.sample(wall, (home || ceremony) && !document.hidden)
  if (!scene && previewScene?.cast.humans && home && !document.hidden && wall - lastTiming > 42) {
    previewScene.portrait(false, motionInput.homeTime, kind)
    lastTiming = wall
  }
  if (
    scene &&
    (readiness === 'ready' || (ceremony && scene.cast.humans)) &&
    show &&
    !document.hidden &&
    (!(home || ceremony) || wall - lastTiming > 42)
  ) {
    motionInput.reading = panel === 'dispatch' || panel === 'route'
    motionInput.selected = panel === 'dispatch' && s.now - motionInput.acceptedAt < 0.4
    if (ceremony && nightView && s.phase === 'finished') scene.nightTour(motionInput.homeTime, prefs.steady)
    else if (ceremony) {
      scene.portrait(s.phase === 'finished', motionInput.homeTime, s.rental.reindeerType, s.result?.quotaShortfall === 0)
      if (s.phase === 'finished') imageShare?.capture(canvas, sceneFrame)
    }
    else scene.draw(
      s,
      home ? kind : s.rental.reindeerType,
      Math.min(dt, 0.25),
      prefs.steady,
      home,
      motionInput,
      workshopSound,
    )
    if (toast.classList.contains('visible') && (toast.dataset.event === 'stolen' || toast.dataset.event === 'accident'))
      toast.style.setProperty('--deer-height', scene.deerScreenHeight())
    drawIntroduction = false
    lastTiming = wall
  }
  paint()
  requestAnimationFrame(frame)
}
function guardedIdentity(el: HTMLElement) {
  const a = el.dataset.act
  const live = s.phase === 'active' || s.phase === 'paused'
  const versioned = [
    'board',
    'backToWarehouse',
    'skipReturn',
    'returnNormally',
    'traceHouse',
    'clearTrace',
    'confirm',
    'pickup',
    'loadOrders',
  ]
  return [
    a,
    el.dataset.order,
    el.dataset.value,
    el.dataset.house,
    el.dataset.key,
    el.dataset.index,
    panel,
    live ? s.runId : '',
    live ? s.phase : '',
    versioned.includes(a ?? '') ? s.vehicle.phase + '@' + s.route.version : '',
  ].join('|')
}
function act(el: HTMLElement) {
  if (el instanceof HTMLButtonElement && el.disabled) return
  const a = el.dataset.act!,
    d = el.dataset,
    rv = { routeVersion: s.route.version }
  bells.button(a)
  switch (a) {
    case 'retry':
      if (scene) selectRental(kind)
      else void loadScene()
      break
    case 'lang':
    case 'help':
    case 'settings':
    case 'dispatch':
    case 'route':
      setPanel(a)
      break
    case 'language':
      lang = d.value as Lang
      prefs.lang = lang
      if (requestedLanguage !== null) {
        const url = new URL(location.href)
        url.searchParams.set('lang', lang)
        history.replaceState(history.state, '', url)
      }
      t = translator(lang)
      document.documentElement.lang = lang
      settingsSave()
      setPanel('')
      break
    case 'close':
      setPanel('')
      break
    case 'bind':
      binding = d.key!
      break
    case 'chooseRental':
      choosing = true
      selectRental(kind)
      paint(true)
      shell.focus({ preventScroll: true })
      break
    case 'rental':
      if (s.phase === 'ready') selectRental(d.value as ReindeerType)
      break
    case 'start':
      if (
        s.phase === 'ready' && choosing &&
        readiness === 'ready' &&
        scene &&
        !scene.renderer.getContext().isContextLost() &&
        contentReady
      ) {
        lastFrame = lastClock = performance.now()
        effects(
          startRun(s, crypto.randomUUID(), kind, {
            scene: true,
            content: true,
            input: true,
          }).effects,
        )
        window.scrollTo(0, 0)
        shell.focus({ preventScroll: true })
        setPanel('dispatch')
      }
      break
    case 'accept':
      if (s.orders[d.order!]) break
      command({
        type: 'acceptOffer',
        payload: { slotIndex: Number(d.index) as SlotIndex, orderId: d.order! },
      })
      if (s.vehicle.phase !== 'warehouse' || !s.orders[d.order!]) break
      loadWaitingOrders()
      if (!hasOrderSpace(s)) setPanel('route')
      break
    case 'refreshOffers':
      command({ type: 'refreshOffers' })
      break
    case 'pickup':
    case 'loadOrders':
      if (s.vehicle.phase === 'warehouse') {
        loadWaitingOrders()
        setPanel('route')
      }
      break
    case 'toggleMap':
      cancelStroke()
      townView = !townView
      break
    case 'traceHouse': {
      cancelStroke()
      const house = HOUSE_BY_ID.get(d.house!)
      if (house) extendTrace(house)
      break
    }
    case 'clearTrace':
      cancelStroke()
      draft = startTrace()
      refreshTrace()
      break
    case 'confirm':
      cancelStroke()
      command({ type: 'setTrace', payload: { ...rv, points: draft.map(p => ({ ...p })) } })
      if (s.route.version !== rv.routeVersion) {
        command({ type: 'confirmRoute', payload: { routeVersion: s.route.version } })
        if (s.route.confirmed) {
          command({ type: 'board', payload: { routeVersion: s.route.version } })
          setPanel('')
        }
      }
      break
    case 'nightView':
    case 'nightBack':
      nightView = a === 'nightView'
      paint(true)
      break
    case 'board':
    case 'backToWarehouse':
    case 'skipReturn':
    case 'returnNormally':
      command({ type: a, payload: rv })
      if (a === 'skipReturn') {
        lastClock = performance.now()
        openOrdersOnArrival()
      }
      break
    case 'pause':
      pause()
      break
    case 'resume':
      if (readiness !== 'ready') {
        void loadScene()
        break
      }
      if (panel === 'krampus') {
        krampusSeen = true
        try { localStorage.setItem(krampusSeenKey, '1') } catch { /* Session only. */ }
      }
      command({ type: 'resume' })
      lastClock = lastFrame = performance.now()
      setPanel(resumePanel)
      resumePanel = ''
      break
    case 'retire':
      retiring = true
      break
    case 'cancelRetire':
      retiring = false
      break
    case 'retireNow':
      if (retiring) command({ type: 'retire' })
      break
    case 'breakdown': {
      const details = el.closest('details')
      if (details) details.open = !details.open
      break
    }
    case 'again':
    case 'home':
      reset(a === 'again')
      break
  }
  paint()
  if (a === 'bind') paint(true)
}
function targetAt(e: PointerEvent) {
  return (
    document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
  )?.closest<HTMLElement>('[data-act]')
}
function steeringCue(input: { lateral: number; vertical: number }) {
  if (Math.max(Math.abs(input.lateral), Math.abs(input.vertical)) < .12) return 'center'
  if (Math.abs(input.lateral) > Math.abs(input.vertical)) return input.lateral < 0 ? 'left' : 'right'
  return input.vertical > 0 ? 'up' : 'down'
}
function evade() {
  if (!s.vehicle.flight || s.phase !== 'active') return
  const k = prefs.keys
  const payload = {
    lateral: joyX + Number(keys.has(k.right)) - Number(keys.has(k.left)),
    vertical: joyY + Number(keys.has(k.up)) - Number(keys.has(k.down)),
  }
  inputAt(performance.now(), () => {
    const flight = s.vehicle.flight
    if (flight?.mode !== 'delivery') return
    const before = steeringCue(flight.input)
    command({ type: 'setEvasion', payload })
    const after = steeringCue(flight.input)
    if (after !== before) bells.ring(after, .16)
  })
  stickVisual()
}
function refreshTrace() {
  const board = layer.querySelector<SVGSVGElement>('.route-map')
  if (!board) return
  const edit = board.hasAttribute('data-trace-board')
  const points = edit ? draft : s.route.trace
  board.querySelector('.planned-line')!.setAttribute('points', points.map(p => p.x + ',' + p.z).join(' '))
  markVisits(board, points)
  markTowerCrossings(board, points)
  if (!edit) return
  const visited = new Set(points.flatMap(p => p.houseId ? [p.houseId] : []))
  layer.querySelector<HTMLButtonElement>('[data-act="confirm"]')!.disabled =
    !s.route.stops.every(stop => visited.has(stop.houseId))
  for (const chip of layer.querySelectorAll<HTMLElement>('[data-act="traceHouse"]'))
    chip.setAttribute('aria-pressed', String(visited.has(chip.dataset.house!)))
}
function extendTrace(point: RoutePoint, radius = 8) {
  const count = draft.length
  addTracePoint(draft, point, s.route.stops.map(stop => stop.houseId), radius)
  if (tracePointer !== null && draft.length > count) {
    if (draft.slice(count).some(p => p.houseId)) bells.ring('waypoint')
    else bells.ring('trace', .18)
  }
  refreshTrace()
}
function traceAt(e: PointerEvent) {
  const board = layer.querySelector<SVGSVGElement>('[data-trace-board]')
  const point = board && boardPoint(board, e.clientX, e.clientY)
  if (board && point) {
    const width = board.getBoundingClientRect().width
    if (width > 0) extendTrace(point, Math.max(8, 22 * board.viewBox.baseVal.width / width))
  }
}
function stickVisual() {
  const pad = surface.querySelector<HTMLElement>('#stick')
  if (!pad) return
  pad.classList.toggle('grabbed', joy !== null)
  pad.style.left = joyOriginX + 'px'
  pad.style.top = joyOriginY + 'px'
  pad.querySelector('i')!.style.transform = 'translate(' + joyX * 22 + 'px,' + -joyY * 22 + 'px)'
}
function moveStick(e: PointerEvent) {
  const x = (e.clientX - joyOriginX) / 40, y = (joyOriginY - e.clientY) / 40
  const n = Math.max(1, Math.hypot(x, y))
  joyX = x / n
  joyY = y / n
  evade()
}
document.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return
  const node = e.target as HTMLElement
  if (node.closest('[data-trace-board]') && tracePointer === null) {
    bells.ring('trace', .12)
    tracePointer = e.pointerId
    strokeStart = draft.length
    e.preventDefault()
    layer.setPointerCapture(e.pointerId)
    traceAt(e)
    return
  }
  if (!panel && joy === null && s.phase === 'active' && s.vehicle.flight?.mode === 'delivery' &&
      shell.contains(node) && !node.closest('button,a,input,select,label,[data-act]')) {
    bells.ring('tap', .12)
    joy = e.pointerId
    joyOriginX = e.clientX
    joyOriginY = e.clientY
    e.preventDefault()
    shell.focus({ preventScroll: true })
    shell.setPointerCapture(e.pointerId)
    moveStick(e)
    return
  }
  const b = node.closest<HTMLElement>('[data-act]')
  if (
    b &&
    !Array.from(down.values()).some((x) => x.identity === guardedIdentity(b))
  )
    down.set(e.pointerId, {
      identity: guardedIdentity(b),
      x: e.clientX,
      y: e.clientY,
      at: performance.now(),
    })
})
document.addEventListener('pointermove', (e) => {
  if (tracePointer === e.pointerId) {
    e.preventDefault()
    traceAt(e)
  } else if (joy === e.pointerId) {
    e.preventDefault()
    moveStick(e)
  }
})
function release(e: PointerEvent, ok: boolean) {
  if (tracePointer === e.pointerId) {
    if (ok) {
      traceAt(e)
      tracePointer = null
    } else cancelStroke()
    return
  }
  if (e.pointerId === joy) {
    joy = null
    joyX = joyY = 0
    evade()
    return
  }
  const p = down.get(e.pointerId)
  down.delete(e.pointerId)
  const b = ok ? targetAt(e) : null
  if (
    !p ||
    !b ||
    p.identity !== guardedIdentity(b) ||
    Math.hypot(p.x - e.clientX, p.y - e.clientY) > 18 ||
    performance.now() - p.at > 850
  )
    return
  submitButton(b)
}
function submitButton(b: HTMLElement) {
  if (performance.now() < timeUpUntil) return
  const identity = guardedIdentity(b)
  if (b.dataset.act === 'pause') {
    pause()
    bells.button('pause')
    return
  }
  inputAt(performance.now(), () => {
    if (identity === guardedIdentity(b)) act(b)
  })
}
// Touch activation is granted on release on iOS. Capture it before game input is deferred.
for (const event of ['pointerdown', 'pointerup', 'keydown', 'click'] as const)
  document.addEventListener(event, () => bells.unlock(), { capture: true, passive: true })
document.addEventListener('pointerup', (e) => release(e, true))
document.addEventListener('pointercancel', (e) => release(e, false))
document.addEventListener('lostpointercapture', (e) => {
  if (e.pointerId === joy || e.pointerId === tracePointer) release(e, false)
})
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')
  if (!b) {
    if ((e.target as Element).closest('.compose-post')) bells.button('share')
    if ((e.target as Element).closest('a[data-lab-ranking]')) bells.button('rank')
    return
  }
  e.preventDefault()
  if (e.detail === 0) submitButton(b)
})
document.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement
  if (el.id === 'name') {
    name = el.value
    bells.ring('tap', .09)
  }
})
document.addEventListener('change', (e) => {
  const el = e.target as HTMLInputElement
  switch (el.dataset.setting) {
    case 'sound':
      prefs.sound = el.checked
      break
    case 'low':
      prefs.quality = el.checked ? 'low' : 'normal'
      break
    case 'steady':
      prefs.steady = el.checked
      break
    default:
      return
  }
  settingsSave()
  bells.ring('switch')
})
document.addEventListener('keydown', (e) => {
  if (binding) {
    e.preventDefault()
    if (
      !e.repeat &&
      !Object.entries(prefs.keys).some(
        ([k, v]) => k !== binding && v === e.code,
      )
    ) {
      bells.ring('switch')
      prefs.keys[binding] = e.code
      binding = ''
      settingsSave()
      paint(true)
    }
    return
  }
  if (panel === 'dispatch') {
    const index = ['accept1','accept2','accept3','accept4','accept5'].findIndex(key => prefs.keys[key] === e.code)
    if (index >= 0) {
      e.preventDefault()
      const offer = layer.querySelector<HTMLElement>(`[data-act="accept"][data-index="${index}"]`)
      if (!e.repeat && offer) submitButton(offer)
      return
    }
  }
  if (panel && e.code === 'Escape') {
    e.preventDefault()
    if (panel !== 'pause' && panel !== 'krampus') {
      bells.button('close')
      setPanel('')
    }
    return
  }
  if (panel || s.phase !== 'active') return
  const key = Object.entries(prefs.keys).find(([, value]) => value === e.code)?.[0]
  if (!key) return
  const steering = ['up', 'down', 'left', 'right'].includes(key)
  const flightButton = steering && s.vehicle.flight?.mode === 'delivery' &&
    e.target instanceof HTMLButtonElement && surface.contains(e.target) &&
    !['Enter', ' ', 'Tab'].includes(e.key)
  if (e.target !== shell && e.target !== document.body && !flightButton) return
  e.preventDefault()
  if (e.repeat) return
  if (key === 'pause') {
    pause()
    bells.button('pause')
  }
  else if (steering) {
    keys.add(e.code)
    evade()
  } else if (key === 'list') {
    bells.button('route')
    setPanel('route')
  }
  else {
    const selector = key === 'primary' ? '.work-actions .primary' : ''
    if (selector) {
      const b = surface.querySelector<HTMLElement>(selector)
      if (b && b.dataset.act !== 'skipReturn') submitButton(b)
    }
  }
})
document.addEventListener('keyup', (e) => {
  if (keys.delete(e.code)) evade()
})
document.addEventListener('contextmenu', (e) => {
  if (!(e.target as Element).closest('input,textarea')) e.preventDefault()
})
for (const event of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'dragstart']) {
  document.addEventListener(event, e => {
    if (!(e.target as Element).closest?.('input,textarea')) e.preventDefault()
  }, { passive: false })
}
document.addEventListener('touchstart', e => {
  const x = e.touches[0]?.clientX
  const control = (e.target as Element).closest?.('button,a,input,textarea,summary,label')
  if (e.touches.length > 1 || (!control && x !== undefined && (x < 18 || x > innerWidth - 18))) {
    if (e.cancelable) e.preventDefault()
  }
}, { passive: false })
document.addEventListener('visibilitychange', () => {
  bells.setVisible(!document.hidden)
  if (document.hidden) homeClock.sample(performance.now(), false)
  if (document.hidden) pause()
})
window.addEventListener('blur', () => {
  if (s.phase === 'active') pause()
})
window.addEventListener('pagehide', () => {
  bells.setVisible(false)
  pause()
})
window.addEventListener('pageshow', () => bells.setVisible(!document.hidden))
desktopInput.addEventListener('change', () => {
  if (!showKeyboardControls()) binding = ''
  paint(true)
})
const orientation = matchMedia('(orientation: landscape)')
orientation.addEventListener('change', () => pause())
let sceneVersion = 0
let rentalVersion = 0

function selectRental(selected: ReindeerType) {
  kind = selected
  const current = scene
  if (!current || current.renderer.getContext().isContextLost()) return
  const version = ++rentalVersion
  readiness = 'loading'
  void current.cast
    .prepareRental(selected)
    .then(() => {
      if (
        version !== rentalVersion ||
        scene !== current ||
        current.renderer.getContext().isContextLost()
      )
        return
      if (s.phase === 'finished' || (s.phase === 'ready' && !choosing))
        current.portrait(s.phase === 'finished', motionInput.homeTime, selected)
      else current.draw(
        s,
        selected,
        0,
        prefs.steady,
        s.phase === 'ready',
        motionInput,
      )
      readiness = 'ready'
      paint()
    })
    .catch((error) => {
      if (version !== rentalVersion || scene !== current) return
      console.error('Santa rental:', error)
      readiness = 'error'
      paint()
    })
}

canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  sceneVersion++
  previewScene = undefined
  rentalVersion++
  pause()
  readiness = 'loading'
  say(t('loadError'))
  paint()
})
canvas.addEventListener('webglcontextrestored', () => void loadScene())
async function loadScene() {
  const version = ++sceneVersion
  readiness = 'loading'
  paint(true)
  try {
    scene?.dispose()
    scene = undefined
    const contentErrors = validateContent()
    if (contentErrors.length)
      throw new Error('Invalid town data: ' + contentErrors[0])
    contentReady = true
    const next = await NightScene.load(canvas, sceneFrame, (preview) => {
      if (version === sceneVersion && s.phase === 'ready') {
        previewScene = preview
        preview.portrait(false, 0, kind)
      }
    })
    if (version !== sceneVersion) {
      next.dispose()
      return
    }
    previewScene = undefined
    scene = next
    scene.quality(prefs.quality === 'low')
    selectRental(s.phase === 'ready' ? kind : s.rental.reindeerType)
  } catch (e) {
    if (version !== sceneVersion) return
    previewScene = undefined
    console.error('Santa scene:', e)
    readiness = 'error'
  }
  paint(true)
}
function redirectLegacyRanking() {
  if (location.hash !== '#ranking' || (s.phase !== 'ready' && s.phase !== 'finished')) return false
  location.replace(labRankingUrl(lang))
  return true
}
window.addEventListener('hashchange', redirectLegacyRanking)
if (!redirectLegacyRanking()) {
  paint(true)
  void loadScene()
  requestAnimationFrame(frame)
}
