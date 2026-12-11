import { deliveryFee, DEPOT, HOUSE_BY_ID } from '../content/town'
import { routeMap, updateFlightMap } from './route-map'
import type { RoutePoint } from '../domain/types'
import {
  hasOrderSpace,
  RENTALS,
  liveScore,
  quoteReturn,
  type ReindeerType,
  type RunState,
  type Result,
} from '../domain/game'
import { GAME_ID } from '../integration/protocol'
import { records, type Prefs } from '../integration/ranking'
import { pointsToNextAward } from '../domain/awards'
import { REFRESH_COOLDOWN } from '../domain/rules'
import { awardName } from '../i18n/awards'
import type { Key, Lang } from '../i18n'
export type Tr = (key: Key) => string
export const esc = (s: unknown) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (ch) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        ch
      ]!,
  )
export const icons = { bear: '🧸', train: '🚂', book: '📖', ball: '⚽' }
const canonical = 'https://chameleonjp-lab.github.io/haken_no_santaclaus/'
export function labRankingUrl(lang: Lang) {
  const query = new URLSearchParams({ game: GAME_ID, lang })
  return (globalThis.location?.origin === "https://chameleonjp.com" ? 'https://chameleonjp.com/chameleonjp_lab/ranking.html?' : 'https://chameleonjp-lab.github.io/chameleonjp_lab/ranking.html?') + query
}
function rankingLink(t: Tr, lang: Lang) {
  return '<a class="btn" data-lab-ranking href="' + esc(labRankingUrl(lang)) +
    '" target="_blank" rel="noopener noreferrer">' + esc(t('ranking')) + '</a>'
}
export function share(t: Tr, r?: Result | null) {
  const desc = r
    ? t('score') +
      ' ' +
      r.finalScore +
      ' · ' +
      t('delivered') +
      ' ' +
      r.delivered +
      ' · ' +
      t(r.rental.reindeerType)
    : t('subtitle')
  return '<form class="compose-form" method="get" action="https://x.com/intent/tweet" target="_blank" rel="noopener noreferrer">' +
    '<input type="hidden" name="text" value="' + esc(t('title') + '\n' + desc) + '">' +
    '<input type="hidden" name="url" value="' + canonical + '">' +
    '<input type="hidden" name="hashtags" value="派遣のサンタクロース">' +
    '<button type="submit" class="btn compose-post" data-testid="share">' + esc(t('share')) + '</button></form>'
}
export function btn(
  action: string,
  label: string,
  css = '',
  data = '',
  disabled = false,
) {
  return (
    '<button type="button" class="' +
    css +
    '" data-act="' +
    action +
    '" ' +
    data +
    (disabled ? ' disabled' : '') +
    '>' +
    label +
    '</button>'
  )
}
export const button = (
  a: string,
  k: Key,
  t: Tr,
  css = '',
  data = '',
  disabled = false,
) => btn(a, esc(t(k)), css, data, disabled)
export const close = (t: Tr) =>
  btn('close', '×', 'icon', 'aria-label="' + esc(t('close')) + '"')
const readOrder = (id: string, t: Tr) => esc(t('house')) + ' ' + esc(id)
function addressBadge(id: string, t: Tr) {
  return `<span class="area-badge" data-area="${esc(id[0])}" aria-label="${readOrder(id, t)}">${esc(id)}</span>`
}

export function secondsLeft(s: RunState) {
  const elapsed = s.firstDepartureAt === null ? 0 : s.now - s.firstDepartureAt
  return Math.max(0, Math.ceil(360 - elapsed))
}
function clock(left: number) {
  return [Math.floor(left / 60), left % 60].map(n => String(n).padStart(2, '0')).join(':')
}
export function homeArt(t: Tr) {
  const title =
    t('title') === '派遣のサンタクロース'
      ? '<span class="title-prefix">派遣の</span><strong>サンタクロース</strong>'
      : esc(t('title'))
  return (
    '<div class="hero-copy"><h1>' +
    title +
    '</h1><p>' +
    esc(t('subtitle')) +
    '</p></div>'
  )
}
export const orderGuide = (t: Tr) => t('guideOrder').replace('{route}', t('chooseRoute'))

export function flightGuide(t: Tr, keys?: Prefs['keys']) {
  if (!keys) return t('guideFly')
  const labels: Record<string, string> = {
    ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
  }
  const label = (direction: string) => labels[keys[direction]] ?? keys[direction].replace(/^(Key|Digit)([A-Z0-9])$/, '$2')
  return t('guideFlyKeys').replace('{turn}', label('left') + ' / ' + label('right'))
    .replace('{height}', label('up') + ' / ' + label('down'))
}

export function howToPlay(t: Tr, controls: string) {
  const steps = [
    [t('orders'), orderGuide(t)],
    [t('route'), t('guideRoute')],
    [t('deliveryStage'), controls + ' ' + t('helpDelivery')],
    [t('return'), t('helpReturn')],
  ]
  return '<p class="help-goal">' + esc(t('helpGoal')) + '</p><ol class="help-steps">' +
    steps.map(([heading, detail]) => '<li><h3>' + esc(heading) + '</h3><p>' + esc(detail) + '</p></li>').join('') + '</ol>'
}

const traits: Record<ReindeerType, Key> = { small: 'traitSmall', medium: 'traitMedium', large: 'traitLarge' }
const speedLevel: Record<ReindeerType, number> = { small: 3, medium: 2, large: 1 }
// Compare the three reindeer at a glance: six cargo boxes and three speed marks.
function rentalCard(t: Tr, k: ReindeerType) {
  const r = RENTALS[k]
  const boxes = Array.from({ length: 6 }, (_, i) => '<i' + (i < r.capacity ? ' class="on"' : '') + '></i>').join('')
  const marks = Array.from({ length: 3 }, (_, i) => '<i' + (i < speedLevel[k] ? ' class="on"' : '') + '></i>').join('')
  return btn('rental',
    '<span class="pin" aria-hidden="true"></span><img alt="" src="models/portraits/' + k + '.webp">' +
    '<b>' + esc(t(k)) + '</b>' +
    '<span class="meters"><span class="meter" role="img" aria-label="' + esc(t('capacity') + ' ' + r.capacity) + '">' +
    '<small>' + esc(t('capacity')) + '</small><span class="boxes">' + boxes + '</span></span>' +
    '<span class="meter" role="img" aria-label="' + esc(t('speed') + ' ' + r.forwardSpeed + ' m/s') + '">' +
    '<small>' + esc(t('speed')) + '</small><span class="ticks">' + marks + '</span></span></span>' +
    '<em>' + esc(t(traits[k])) + '</em>',
    'rental', 'data-value="' + k + '" aria-pressed="false"')
}
export function home(t: Tr, lang: Lang, name: string, choosing: boolean) {
  const mast = '<nav class="mast">' +
    btn('lang', '◎　' + esc(t('languageLabel')), 'glass') +
    btn('settings', '⚙', 'glass icon', 'aria-label="' + esc(t('settings')) + '"') + '</nav>'
  if (choosing)
    return mast + '<section class="ticket"><div class="ticket-head"><h2>' + esc(t('rental')) + '</h2>' +
      '<div class="ticket-links">' + button('home', 'back', t, 'link') + btn('help', '？' + esc(t('help')), 'link') + '</div></div>' +
      '<div class="rentals">' + (['small', 'medium', 'large'] as const).map(k => rentalCard(t, k)).join('') + '</div>' +
      button('start', 'loading', t, 'primary start', '', true) +
      '<p role="alert" hidden>' + esc(t('loadError')) + '</p></section>'
  return mast + '<section class="ticket"><div class="ticket-head"><input id="name" aria-label="' + esc(t('name')) +
    '" maxlength="20" autocomplete="off" value="' + esc(name) + '" placeholder="' + esc(t('name')) + '"></div>' +
    button('chooseRental', 'beginShift', t, 'primary start') +
    '<p role="alert" hidden>' + esc(t('loadError')) + '</p>' +
    '<div class="aux">' + share(t) + rankingLink(t, lang) + button('help', 'help', t) + '</div></section>'
}
export function updateHomeRental(root: HTMLElement, t: Tr, kind: ReindeerType, ready: string, choosing: boolean) {
  for (const rental of root.querySelectorAll<HTMLElement>('.rental')) {
    const selected = rental.dataset.value === kind
    rental.setAttribute('aria-pressed', String(selected))
    rental.classList.toggle('chosen', selected)
    rental.querySelector('.pin')!.textContent = selected ? '✓' : ''
  }
  const start = root.querySelector<HTMLButtonElement>('.start')!
  start.dataset.act = ready === 'error' ? 'retry' : choosing ? 'start' : 'chooseRental'
  start.textContent = t(ready === 'error' ? 'retry' : !choosing ? 'beginShift' : ready === 'ready' ? 'start' : 'loading')
  start.disabled = choosing && ready === 'loading'
  root.querySelector<HTMLElement>('[role="alert"]')!.hidden = ready !== 'error'
}

export function rankRows(
  t: Tr,
  rs: { rank: number; displayName: string; score: number }[] | null,
  status: string,
) {
  if (status === 'loading' || status === 'error')
    return (
      '<p class="muted" role="status">' +
      esc(t(status === 'error' ? 'error' : 'loading')) +
      '</p>'
    )
  return rs?.length
    ? '<ol class="ranks">' +
        rs
          .map(
            (r) =>
              '<li><strong>' +
              r.rank +
              '</strong><span>' +
              esc(r.displayName) +
              '</span><b>' +
              r.score +
              '</b></li>',
          )
          .join('') +
        '</ol>'
    : '<p class="muted">' + esc(t('empty')) + '</p>'
}
export function result(t: Tr, lang: Lang, r: Result, ranks: string) {
  const early = r.thefts.filter(theft => theft.secondsFromTakeoff !== undefined && theft.secondsFromTakeoff <= 10).length
  const recap = early ? t('earlyThefts').replace('{all}', String(r.thefts.length)).replace('{n}', String(early)) :
    t('shiftRecap').replace('{n}', String(r.delivered)).replace('{bonus}', String(r.speedPoints))
  const remaining = pointsToNextAward(r.finalScore)
  const row = (k: Key, v: string | number) =>
    '<div><dt>' + esc(t(k)) + '</dt><dd>' + esc(v) + '</dd></div>'
  return (
    '<section class="paper result" aria-label="' + esc(t('results')) + '"><div class="result-summary"><h1 class="award">' +
    esc(awardName(lang, t, r.finalScore)) +
    '</h1><div class="result-total"><span data-score-count>' + r.finalScore + '</span>' + ' <small>' + esc(t('score')) +
    '</small></div>' + (remaining === null ? '' : '<small>' + esc(t('nextAward').replace('{n}', String(remaining))) + '</small>') + '</div><div class="result-actions">' +
    button('again', 'again', t, 'primary') + button('home', 'home', t) + share(t, r) +
    rankingLink(t, lang) + button('nightView', 'scenic', t, 'night-view') +
    '</div><details class="result-details"><summary data-act="breakdown">' + esc(t('receipt')) +
    '</summary><div class="ledger"><p class="shift-recap">' + esc(recap) + '</p><p>' + esc(t(r.rental.reindeerType)) + ' · ' +
    esc(t('quota')) + ' ' + r.delivered + ' / 8</p>' +
    '<dl class="points-ledger">' +
    row('base', r.basePoints) +
    row('bonus', r.speedPoints) +
    row('accident', r.accidents.length + ' (−' + r.accidentPenalty + ')') +
    row('stolen', r.thefts.length + ' (−' + r.theftPenalty + ')') +
    row('shortfall', r.quotaShortfall + ' (−' + r.quotaPenalty + ')') +
    '</dl><h2>' +
    esc(t('ranking')) +
    '</h2>' +
    '<div class="result-ranks">' + ranks + '</div>' +
    '<dl>' +
    row('total', r.evaluationTotal) +
    row('skipped', r.skippedSec.toFixed(1) + ' ' + t('seconds')) +
    row('best', records.getBest()?.finalScore ?? r.finalScore) +
    '</dl><ol class="receipts">' +
    r.receipts
      .map(
        (x) =>
          '<li>' +
          readOrder(x.houseId, t) +
          ' · ' +
          x.elapsedSec.toFixed(1) +
          ' ' +
          esc(t('seconds')) +
          '　+' +
          (x.basePoints + x.speedPoints) +
          '</li>',
      )
      .join('') +
    r.thefts
      .map(
        (x) =>
          '<li>' +
          esc(t('stolen')) + '　−' + x.penalty + '</li>',
      )
      .join('') +
    '</ol></div></details><aside id="save-state"></aside></section>' +
    '<div class="night-exit">' + button('nightBack', 'back', t, 'primary') + '</div>'
  )
}
const waitingOrders = (s: RunState) => Object.values(s.orders).filter(o => o.phase === 'awaitingPickup')
export function dispatch(t: Tr, s: RunState) {
  const accepted = Object.values(s.orders).filter(o => o.phase === 'awaitingPickup' ||
    (s.vehicle.phase === 'warehouse' && o.phase === 'carrying'))
  const full = !hasOrderSpace(s)
  const offers = s.offers.map((o, i) => {
    if (!o) return ''
    const h = HOUSE_BY_ID.get(o.houseId)!
    const meters = Math.floor(Math.hypot(h.x - DEPOT.x, h.z - DEPOT.z))
    return `<li class="dispatch-card">
      <span class="gift-tile" aria-hidden="true">${icons[o.gift]}</span>
      <div class="request-copy"><h3>${esc(t(o.gift))}</h3>
      <div class="request-meta">${addressBadge(h.id, t)}<span class="request-trip">${meters} m · ${deliveryFee(h)} pt</span></div></div>
      ${button('accept', full ? 'capacityFull' : 'accept', t, 'terminal', `data-index="${i}" data-order="${esc(o.orderId)}"`, full)}
      <span class="offer-timer" aria-hidden="true" data-open="${o.openedAt}" data-exp="${o.expiresAt}"><i style="--left:${timerLeft(o.openedAt, o.expiresAt, s.now)}"></i></span></li>`
  }).join('')
  return `<ol class="dispatch-list">${offers}</ol>` + (accepted.length ?
    `<h3>${esc(t('acceptedOrders'))}</h3><ul class="accepted-list">${accepted.map(o => `<li>${icons[o.gift]} ${esc(t(o.gift))} · ${addressBadge(o.houseId, t)}</li>`).join('')}</ul>` : '')
}
const timerLeft = (open: number, end: number, now: number) => Math.max(0, Math.min(1, (end - now) / Math.max(1e-6, end - open))).toFixed(3)
export function dispatchFooter(t: Tr, s: RunState) {
  const waiting = waitingOrders(s).length
  const used = waiting + Object.values(s.orders).filter(o => o.phase === 'carrying').length
  const slots = Array.from({ length: s.rental.capacity }, (_, i) => '<i' + (i < used ? ' class="on"' : '') + '></i>').join('')
  return `<footer class="dispatch-footer"><small data-claimed role="status"></small>` +
    `<span class="load-slots" role="img" aria-label="${esc(t('capacity'))} ${used} / ${s.rental.capacity}">${slots}</span>` +
    (s.vehicle.phase === 'warehouse' ? button('loadOrders', 'chooseRoute', t, 'primary', '', used === 0) : '') + '</footer>'
}
// Eight chips fill as gifts arrive. Past the quota, count every extra delivery.
export function quotaChips(n: number) {
  if (n > 8) return '<b class="quota-chips over" aria-label="' + n + ' / 8">★ ' + n + '</b>'
  return '<b class="quota-chips" aria-label="' + n + ' / 8">' +
    Array.from({ length: 8 }, (_, i) => '<i' + (i < n ? ' class="on"' : '') + '></i>').join('') + '</b>'
}
export function shiftHud(t: Tr, s: RunState) {
  return (
    '<div class="hud"><div><small>' +
    esc(t('remaining')) +
    '</small><b data-clock>' +
    clock(secondsLeft(s)) +
    '</b></div><div><small>' +
    esc(t('score')) +
    '</small><b>' +
    liveScore(s) +
    '</b></div><div><small>' +
    esc(t('quota')) +
    '</small>' + quotaChips(s.receipts.length) + '</div>' +
    btn('pause', '<span class="pause-bars" aria-hidden="true"></span>', 'pause', 'aria-label="' + esc(t('pause')) + '"', s.phase !== 'active') +
    '</div>'
  )
}

export function work(t: Tr, s: RunState, flightHelp: string, showHud: boolean) {
  const v = s.vehicle, f = v.flight, w = waitingOrders(s)
  const cargo = Object.values(s.orders).filter(o => o.phase === 'carrying')
  let action = ''
  if (v.phase === 'warehouse') {
    if (w.length) action = button('pickup', 'chooseRoute', t, 'primary')
    else if (cargo.length) action = button('route', 'chooseRoute', t, 'primary')
  }
  if (v.phase === 'summoned')
    action =
      button('board', 'board', t, 'primary') +
      button('backToWarehouse', 'back', t)
  if (['boarding', 'landing', 'summoning'].includes(v.phase))
    action = '<b>' + esc(t(v.phase as Key)) + '</b>'
  // The sleigh flies home on its own. One button trades shift time for an instant return.
  if (f && f.mode !== 'delivery')
    action = btn('skipReturn', '<span data-quote></span>', 'primary') +
      (f.mode === 'sightseeing' ? button('returnNormally', 'return', t) : '')
  const routeButton = (f || (cargo.length > 0 && w.length > 0))
    ? button('route', f ? 'map' : 'cargo', t, 'terminal') : ''
  const dispatchButton = button('dispatch', 'orders', t, v.phase === 'warehouse' && !w.length && !cargo.length ? 'primary' : 'terminal')
  return (
    '<div class="flight-status">' + (showHud ? shiftHud(t, s) : '') +
    '<aside data-delivery-notice role="status"></aside></div>' +
    '<div class="flight-overview">' +
    (f?.mode === 'delivery' ? '<aside class="flight-nav">' + routeMap(s, s.route.trace, false, true) +
      guide(t, s) + '</aside>' : '') +
    (f ? '' : '<div class="cargo"><span>' + esc(t('warehouse')) + '</span><b>' + esc(t('cargo')) + ' ' + cargo.length +
      ' ＋ ' + esc(t('waiting')) + ' ' + w.length + ' / ' + s.rental.capacity + '</b></div>') +
    '</div><div class="work-bottom"><div class="controls">' +
    (f?.mode === 'delivery'
      ? '<div class="stick" id="stick" role="group" aria-label="' +
        esc(t('evade')) +
        '"><span>↑</span><i></i><strong>←　 →</strong><span>↓</span></div>' +
        (flightHelp ? '<small class="drive-help first-guide">' + esc(flightHelp) + '</small>' : '')
      : '') +
    '<div class="work-actions">' +
    action +
    routeButton + dispatchButton +
    '</div></div></div>'
  )
}
export function updateTimes(t: Tr, s: RunState) {
  for (const el of document.querySelectorAll<HTMLElement>('[data-exp]')) {
    const left = timerLeft(Number(el.dataset.open), Number(el.dataset.exp), s.now)
    el.firstElementChild?.setAttribute('style', '--left:' + left)
    el.classList.toggle('low', Number(el.dataset.exp) - s.now <= 4)
  }
  const refresh = document.querySelector<HTMLButtonElement>('[data-act="refreshOffers"]')
  if (refresh) {
    const wait = Math.max(0, s.refreshReadyAt - s.now)
    refresh.disabled = wait > 1e-6
    refresh.style.setProperty('--cool', (wait / REFRESH_COOLDOWN).toFixed(3))
    // Show how long until another refresh, so a greyed-out button does not look broken.
    const left = wait > 1e-6 ? new Intl.NumberFormat(document.documentElement.lang, {
      style: 'unit', unit: 'second', unitDisplay: 'short' }).format(Math.ceil(wait - 1e-6)) : ''
    let badge = refresh.querySelector<HTMLElement>('.cool-left')
    if (left && !badge) {
      badge = document.createElement('span')
      badge.className = 'cool-left'
      refresh.append(badge)
    }
    if (badge && badge.textContent !== left) badge.textContent = left
    badge?.toggleAttribute('hidden', !left)
  }
  const c = document.querySelector('[data-clock]')
  if (c) {
    const left = secondsLeft(s)
    const value = clock(left)
    if (c.textContent !== value) c.textContent = value
    c.classList.toggle('urgent', left <= 30 && left > 0)
  }
  updateFlightMap(s)
  const q = document.querySelector('[data-quote]')
  if (q) {
    const quote = quoteReturn(s)
    if (quote) {
      const locale = document.documentElement.lang
      const duration = (amount: number, unit: string) =>
        new Intl.NumberFormat(locale, {
          style: 'unit',
          unit,
          unitDisplay: 'short',
        }).format(Math.ceil(amount))
      const remaining = s.firstDepartureAt! + 360 - s.now
      q.textContent = quote.durationSec >= remaining
        ? t('cleared') + ' · ' + t('remaining') + ' ' + duration(remaining, 'second')
        : t('skip').replace('{n}', duration(quote.durationSec, 'second'))
    } else {
      q.textContent = ''
    }
  }
  document
    .querySelectorAll<HTMLElement>('[data-age]')
    .forEach(
      (el) =>
        (el.textContent =
          Math.max(0, Math.floor(s.now - Number(el.dataset.age))) +
          ' ' +
          t('seconds')),
    )
}
// One arrow follows the drawn route. The house number says where that line leads.
function guide(t: Tr, s: RunState) {
  return '<div data-guide><b class="destination" data-no-phrases><i data-route-bearing>↑</i> ' + esc(t('house')) + ' ' +
    esc(s.vehicle.flight?.leg.targetHouseId) + '</b><output></output>' +
    '<span>' + esc(t('altitude')) + ' <strong data-altitude></strong></span></div>'
}
// Warn when even the nearest drop cannot be reached before the shift ends.
function mayBeLate(s: RunState) {
  if (s.firstDepartureAt === null) return false
  const left = s.firstDepartureAt + 360 - s.now
  const nearest = Math.min(...s.route.stops.map(stop => {
    const h = HOUSE_BY_ID.get(stop.houseId)!
    return Math.hypot(h.x - DEPOT.x, h.z - DEPOT.z) - 6
  }))
  return nearest / s.rental.forwardSpeed + 2 > left
}
export function manifest(t: Tr, s: RunState, draft: readonly RoutePoint[], townView: boolean, firstGuide = false) {
  const edit = s.vehicle.phase === 'warehouse' && s.route.stops.length > 0
  const points = edit ? draft : s.route.trace
  const waiting = waitingOrders(s)
  return (
    '<div class="map-slot"><div class="map">' + routeMap(s, points, edit, false, townView, t('towerShort')) + '</div></div>' +
    (edit ? '<div class="trace-actions">' + button('toggleMap', townView ? 'fitStops' : 'wholeTown', t) + button('clearTrace','redraw',t) +
      (mayBeLate(s) ? '<small class="late-warning" role="status">⚠ ' + esc(t('lateWarning')) + '</small>' : '') +
      button('confirm','board',t,'primary','',true) + '</div>' : '') +
    (s.vehicle.flight?.mode === 'delivery' ? '<p class="flight-held" role="status">⏸ ' + esc(t('flightHeld')) + '</p>' : '') +
    '<div class="manifest-details">' +
    (edit && hasOrderSpace(s) ? button('dispatch', 'addOrder', t, 'terminal') : '') +
    (edit ? '<p class="trace-hint' + (firstGuide ? ' first-guide' : '') + '">' + esc(t(firstGuide ? 'guideRoute' : 'traceHint')) + '</p>' : '') +
    (s.vehicle.flight?.mode === 'delivery' ? guide(t, s) : '') +
    '<ol class="stops">' + s.route.stops.map(stop =>
      '<li>' + (edit ? btn('traceHouse', esc(stop.houseId), 'house-chip',
        'data-house="' + esc(stop.houseId) + '" data-area="' + esc(stop.houseId[0]) + '"') : '<b>' + esc(stop.houseId) + '</b>' +
      '<div>' + stop.orderIds.map(id => {
        const o = s.orders[id]
        return icons[o.gift] + ' ' + esc(t(o.gift)) +
          (s.currentSortie ? ' · <span data-age="' + s.currentSortie.departedAt + '"></span>' : '')
      }).join('<br>') + '</div>') + '</li>'
    ).join('') + '</ol>' +
    (waiting.length ? '<h3>' + esc(t('waiting')) + '</h3>' : '') +
    waiting.map(o => '<p>' + addressBadge(o.houseId, t) +
      (s.vehicle.phase === 'warehouse' ? '' : ' · ' + icons[o.gift] + ' ' + esc(t(o.gift))) + '</p>').join('') + '</div>'
  )
}
export function settings(t: Tr, p: Prefs, showKeys: boolean) {
  const checkbox = (v: string, label: string, on: boolean) =>
    '<label class="setting"><span>' +
    esc(label) +
    '</span><input type="checkbox" data-setting="' +
    v +
    '" ' +
    (on ? 'checked' : '') +
    '></label>'
  const general = checkbox('sound', t('sound'), p.sound) +
    checkbox('low', t('quality') + ' · ' + t('low'), p.quality === 'low') +
    checkbox('steady', t('steady'), p.steady)
  if (!showKeys) return general
  const options: Record<string, string> = {
    left: t('evade') + ' ←',
    right: t('evade') + ' →',
    up: t('evade') + ' ↑',
    down: t('evade') + ' ↓',
    pause: t('pause'),
    primary: [t('chooseRoute'), t('board')].join(' / '),
    list: t('cargo'),
    accept1: t('accept') + ' 1',
    accept2: t('accept') + ' 2',
    accept3: t('accept') + ' 3',
    accept4: t('accept') + ' 4',
    accept5: t('accept') + ' 5',
  }
  return (
    general +
    '<section class="key-settings"><h3>' +
    esc(t('keys')) +
    '</h3>' +
    Object.entries(p.keys)
      .filter(([name]) => Object.hasOwn(options, name))
      .map(([name, value]) =>
        btn(
          'bind',
          esc(options[name]) + ' · ' + esc(value || '—'),
          '',
          'data-key="' + esc(name) + '"',
        ),
      )
      .join(' ') +
    '</section>'
  )
}
