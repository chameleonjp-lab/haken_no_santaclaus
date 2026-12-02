import { onAttackCourse } from '../domain/simulation'
import { DEPOT, HOUSE_BY_ID } from '../content/town'
import { routeMap, updateFlightMap } from './route-map'
import type { RoutePoint } from '../domain/types'
import {
  hasOrderSpace,
  RENTALS,
  makePickupChoices,
  liveScore,
  quoteReturn,
  type ReindeerType,
  type RunState,
  type Result,
} from '../domain/game'
import { records, type Prefs } from '../integration/ranking'
import type { Key } from '../i18n'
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
  const q = new URLSearchParams({
    text: t('title') + '\n' + desc,
    url: canonical,
    hashtags: '派遣のサンタクロース',
  })
  return (
    '<a class="btn share" data-testid="share" href="https://twitter.com/intent/tweet?' +
    esc(q) +
    '" target="_blank" rel="noopener noreferrer">𝕏　' +
    esc(t('share')) +
    '</a>'
  )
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
function clock(sec: number) {
  const m = Math.min(1440, 1260 + Math.floor(sec / 2))
  return (
    String(Math.floor(m / 60)).padStart(2, '0') +
    ':' +
    String(m % 60).padStart(2, '0')
  )
}
export function homeArt(t: Tr) {
  const title =
    t('title') === '派遣のサンタクロース'
      ? '派遣の<br><strong>サンタクロース</strong>'
      : esc(t('title'))
  return (
    '<div class="hero-copy"><div class="dateline"><span>✦</span> 12 / 24 <i></i> 21:00 — 24:00</div><h1>' +
    title +
    '</h1><p>' +
    esc(t('subtitle')) +
    '</p></div>'
  )
}
export function home(t: Tr, name: string) {
  const rent = (['small', 'medium', 'large'] as const)
    .map((k) => {
      const r = RENTALS[k]
      return btn(
        'rental',
        '<span class="pin" aria-hidden="true"></span><img alt="" src="models/portraits/' +
          k +
          '.webp">' +
          '<b>' +
          esc(t(k)) +
          '</b><small>' +
          esc(t('capacity')) +
          ' ' +
          r.capacity +
          ' · ' +
          r.forwardSpeed +
          ' m/s</small>',
        'rental',
        'data-value="' + k + '" aria-pressed="false"',
      )
    })
    .join('')
  return (
    '<nav class="mast">' +
    btn('lang', '◎　language', 'glass') +
    btn(
      'settings',
      '⚙',
      'glass icon',
      'aria-label="' + esc(t('settings')) + '"',
    ) +
    '</nav><section class="ticket"><div class="ticket-head"><h2>' +
    esc(t('rental')) +
    '</h2><label class="name"><span>' +
    esc(t('name')) +
    '</span><input id="name" maxlength="20" autocomplete="off" value="' +
    esc(name) +
    '" placeholder="' +
    esc(t('namePlaceholder')) +
    '"></label></div><div class="rentals">' +
    rent +
    '</div>' +
    button('start', 'loading', t, 'primary start', '', true) +
    '<p role="alert" hidden>' + esc(t('loadError')) + '</p>' +
    '<div class="aux">' +
    share(t) +
    button('help', 'help', t) +
    button('rank', 'ranking', t) +
    '</div></section>'
  )
}
export function updateHomeRental(root: HTMLElement, t: Tr, kind: ReindeerType, ready: string) {
  for (const rental of root.querySelectorAll<HTMLElement>('.rental')) {
    const selected = rental.dataset.value === kind
    rental.setAttribute('aria-pressed', String(selected))
    rental.classList.toggle('chosen', selected)
    rental.querySelector('.pin')!.textContent = selected ? '✓' : ''
  }
  const start = root.querySelector<HTMLButtonElement>('.start')!
  start.dataset.act = ready === 'error' ? 'retry' : 'start'
  start.textContent = t(ready === 'error' ? 'retry' : ready === 'ready' ? 'start' : 'loading')
  start.disabled = ready === 'loading'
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
export function result(t: Tr, r: Result, ranks: string) {
  const row = (k: Key, v: string | number) =>
    '<div><dt>' + esc(t(k)) + '</dt><dd>' + esc(v) + '</dd></div>'
  return (
    '<section class="paper result"><div class="dateline">✦　12 / 24</div><h1>' +
    esc(t('results')) +
    '</h1><div class="result-total">' +
    r.finalScore +
    ' <small>' +
    esc(t('score')) +
    '</small></div><p>' +
    esc(t(r.rental.reindeerType)) +
    ' · ' +
    esc(t('quota')) +
    ' ' +
    r.delivered +
    ' / 8</p><div class="actions">' +
    button('again', 'again', t, 'primary') +
    share(t, r) +
    button('home', 'home', t) +
    button('rank', 'ranking', t) +
    '</div><h2>' +
    esc(t('ranking')) +
    '</h2>' +
    ranks +
    '<h2>' +
    esc(t('receipt')) +
    '</h2><dl>' +
    row('base', r.basePoints) +
    row('bonus', r.speedPoints) +
    row('accident', r.accidents.length + ' (−' + r.accidentPenalty + ')') +
    row('stolen', r.thefts.length + ' (−' + r.theftPenalty + ')') +
    row('shortfall', r.quotaShortfall + ' (−' + r.quotaPenalty + ')') +
    row('total', r.evaluationTotal) +
    row('skipped', r.skippedSec.toFixed(1) + ' ' + t('seconds')) +
    row('best', records.getBest()?.finalScore ?? r.finalScore) +
    '</dl><ol class="receipts">' +
    r.receipts
      .map(
        (x) =>
          '<li>' +
          readOrder(x.houseId, t) +
          ' #' +
          esc(Number(x.orderId.split(':').at(-1)) + 1) +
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
          esc(t('stolen')) +
          ' · #' +
          esc(Number(x.orderId.split(':').at(-1)) + 1) +
          '　−' + x.penalty + '</li>',
      )
      .join('') +
    '</ol></section>'
  )
}
export function work(t: Tr, s: RunState) {
  const v = s.vehicle,
    f = v.flight,
    orders = Object.values(s.orders),
    w = orders.filter((o) => o.phase === 'awaitingPickup'),
    cargo = orders.filter((o) => o.phase === 'carrying'),
    full = !hasOrderSpace(s)
  const offers = s.offers
    .map((o, i) =>
      o
        ? btn(
            'accept',
            '<span class="offer-id">#' +
              String(o.n + 1).padStart(3, '0') +
              ' · <time data-exp="' +
              o.expiresAt +
              '">' +
              Math.ceil(o.expiresAt - s.now) +
              's</time></span><b>' +
              icons[o.gift] +
              ' ' +
              esc(t(o.gift)) +
              '</b><span>' +
              esc(t('house')) +
              ' ' +
              o.houseId + ' · ' + esc(t('fromDepot')) + ' ' +
              Math.ceil(Math.hypot(HOUSE_BY_ID.get(o.houseId)!.x - DEPOT.x, HOUSE_BY_ID.get(o.houseId)!.z - DEPOT.z) / s.rental.forwardSpeed) + 's' +
              '</span><strong>' +
              esc(t(full ? 'capacityFull' : 'accept')) +
              '</strong>',
            'offer',
            'data-index="' + i + '" data-order="' + esc(o.orderId) + '"',
            full,
          )
        : '',
    )
    .join('')
  let action = ''
  if (v.phase === 'warehouse')
    action =
      (!orders.length ? '<b class="first-order">' + esc(t('firstOrder')) + '</b>' : '') +
      (w.length ? button('pickup', 'match', t, 'primary') : '') +
      (cargo.length
        ? s.route.confirmed
          ? button('summon', 'summon', t, 'primary')
          : button('route', 'route', t, 'primary')
        : '')
  if (v.phase === 'summoned')
    action =
      button('board', 'board', t, 'primary') +
      button('backToWarehouse', 'back', t)
  if (['boarding', 'landing', 'summoning'].includes(v.phase))
    action = '<b>' + esc(t(v.phase as Key)) + '…</b>'
  if (f && f.mode !== 'delivery')
    action =
      btn(
        'skipReturn',
        esc(t('skip')) + ' <span data-quote></span>',
        'primary',
      ) +
      button(
        f.mode === 'safeReturn' ? 'sightsee' : 'returnNormally',
        f.mode === 'safeReturn' ? 'scenic' : 'return',
        t,
      )
  const routeButton = button('route', f ? 'map' : 'cargo', t, 'terminal')
  const warn = s.attacks.current
  return (
    '<header class="hud"><div><small>' +
    esc(t('clock')) +
    '</small><b data-clock>' +
    clock(s.now) +
    '</b></div><div><small>' +
    esc(t('score')) +
    '</small><b>' +
    liveScore(s) +
    '</b></div><div><small>' +
    esc(t('quota')) +
    '</small><b>' +
    s.receipts.length +
    ' / 8</b></div>' +
    btn('pause', 'Ⅱ', 'pause', 'aria-label="' + esc(t('pause')) + '"') +
    '</header><div class="offers">' +
    offers +
    '</div>' +
    (warn && warn.phase !== 'retreat'
      ? '<aside class="warning" role="status">⚠ ' +
        esc(t('approach')) +
        ' · ' +
        esc(t(warn.direction)) +
        ' <span data-strike="' +
        warn.strikeAt +
        '"></span><b data-danger></b></aside>'
      : '') +
    '<div class="work-bottom">' +
    (f?.mode === 'delivery' ? '<aside class="flight-nav">' + routeMap(s, s.route.trace, false, true) +
      guide(t) + '</aside>' : '') +
    '<div class="cargo"><span>' +
    esc(
      t(
        f
          ? f.mode === 'delivery'
            ? 'flight'
            : f.mode === 'sightseeing'
              ? 'scenic'
              : 'safe'
          : 'warehouse',
      ),
    ) +
    '</span><b>' +
    esc(t('cargo')) +
    ' ' +
    cargo.length +
    ' ＋ ' +
    esc(t('waiting')) +
    ' ' +
    w.length +
    ' / ' +
    s.rental.capacity +
    '</b><small data-claimed role="status"></small></div><div class="controls">' +
    (f?.mode === 'delivery'
      ? '<div class="stick" id="stick" role="group" aria-label="' +
        esc(t('evade')) +
        '"><span>↑</span><i></i><strong>←　 →</strong><span>↓</span></div><small class="drive-help">' + esc(t('driveHint')) + '</small>'
      : '') +
    '<div class="work-actions">' +
    action +
    routeButton +
    '</div></div></div>'
  )
}
export function updateTimes(t: Tr, s: RunState) {
  document
    .querySelectorAll<HTMLElement>('[data-exp]')
    .forEach(
      (el) =>
        (el.textContent =
          Math.max(0, Math.ceil(Number(el.dataset.exp) - s.now)) + 's'),
    )
  const c = document.querySelector('[data-clock]')
  if (c) c.textContent = clock(s.now)
  const a = document.querySelector<HTMLElement>('[data-strike]')
  if (a)
    a.textContent =
      Math.max(0, Number(a.dataset.strike) - s.now).toFixed(1) + 's'
  const danger = document.querySelector<HTMLElement>('[data-danger]')
  if (danger && s.attacks.current && s.vehicle.flight) {
    const inside = onAttackCourse(s, s.attacks.current)
    const label = (inside ? '⚠ ' : '✓ ') + t(inside ? 'inside' : 'outside')
    if (danger.textContent !== label) {
      danger.textContent = label
      danger.parentElement!.classList.toggle('outside', !inside)
    }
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
      q.textContent =
        duration(quote.durationSec, 'second') +
        ' · ' +
        t('clock') +
        ' ' +
        duration(quote.durationSec / 2, 'minute')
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
function guide(t: Tr) {
  return '<div data-guide><small>' + esc(t('nextPoint')) + '</small><b><i>↑</i> <output></output></b>' +
    '<span>' + esc(t('altitude')) + ' <strong data-altitude></strong></span></div>'
}
export function manifest(t: Tr, s: RunState, draft: readonly RoutePoint[]) {
  const edit = s.vehicle.phase === 'warehouse' && s.route.stops.length > 0
  const points = edit ? draft : s.route.trace
  const all = Object.values(s.orders)
  return (
    '<div class="map-slot"><div class="map">' + routeMap(s, points, edit) + '</div></div>' +
    (edit ? '<div class="trace-actions">' + button('clearTrace','redraw',t) +
      button('confirm','confirm',t,'primary','',true) + '</div>' : '') +
    '<div class="manifest-details">' +
    (edit ? '<p class="trace-hint">' + esc(t('traceHint')) + '</p>' : '') +
    (s.vehicle.flight?.mode === 'delivery' ? guide(t) : '') +
    '<ol class="stops">' + s.route.stops.map(stop =>
      '<li>' + (edit ? btn('traceHouse', esc(stop.houseId), 'house-chip',
        'data-house="' + esc(stop.houseId) + '"') : '<b>' + esc(stop.houseId) + '</b>') +
      '<div>' + stop.orderIds.map(id => {
        const o = s.orders[id]
        return icons[o.gift] + ' ' + esc(t(o.gift)) + ' #' + (o.n+1) +
          ' · <span data-age="' + o.pickedUpAt + '"></span>'
      }).join('<br>') + '</div></li>'
    ).join('') + '</ol>' +
    '<h3>' +
    esc(t('waiting')) +
    '</h3>' +
    all
      .filter((o) => o.phase === 'awaitingPickup')
      .map(
        (o) =>
          '<p>#' +
          (o.n + 1) +
          '　' +
          readOrder(o.houseId, t) +
          ' · ' +
          icons[o.gift] +
          ' ' +
          esc(t(o.gift)) +
          '</p>',
      )
      .join('') + '</div>'
  )
}
export function pickup(t: Tr, s: RunState, chosen: string, which: string) {
  const waiting = Object.values(s.orders).filter(
      (o) => o.phase === 'awaitingPickup',
    ),
    o = waiting.find((x) => x.orderId === which) ?? waiting[0]
  if (!o) return ''
  const candidates = makePickupChoices(o)
  const selected = chosen || candidates[0].packageId
  const label = (id: string, gift: keyof typeof icons) =>
    readOrder(id, t) + ' · ' + icons[gift] + ' ' + esc(t(gift))
  return (
    '<div class="chips">' +
    waiting
      .map((j) =>
        btn(
          'pickOrder',
          '#' + (j.n + 1),
          j === o ? 'chosen' : '',
          'data-order="' + esc(j.orderId) + '"',
        ),
      )
      .join('') +
    '</div><p class="match-target"><b>#' +
    (o.n + 1) +
    '</b>　' +
    label(o.houseId, o.gift) +
    '</p><div class="boxes">' +
    candidates
      .map((p) =>
        btn(
          'box',
          '🎁　#' +
            (p.orderId === o.orderId ? o.n + 1 : o.n + 2) +
            '　' +
            label(p.houseId, p.gift),
          p.packageId === selected ? 'chosen' : '',
          'aria-pressed="' + (p.packageId === selected) + '" data-value="' +
            esc(p.packageId) +
            '" data-order="' +
            esc(o.orderId) +
            '"',
        ),
      )
      .join('') +
    '</div>' +
    button(
      'receive',
      'receive',
      t,
      'primary',
      'data-order="' + esc(o.orderId) + '" data-value="' + esc(selected) + '"',
    )
  )
}
export function settings(t: Tr, p: Prefs) {
  const options: Record<string, string> = {
    left: t('evade') + ' ←',
    right: t('evade') + ' →',
    up: t('evade') + ' ↑',
    down: t('evade') + ' ↓',
    pause: t('pause'),
    primary: [t('receive'), t('summon'), t('board')].join(' / '),
    list: t('cargo'),
    accept1: t('accept') + ' 1',
    accept2: t('accept') + ' 2',
    accept3: t('accept') + ' 3',
  }
  const checkbox = (v: string, label: string, on: boolean) =>
    '<label class="setting"><span>' +
    esc(label) +
    '</span><input type="checkbox" data-setting="' +
    v +
    '" ' +
    (on ? 'checked' : '') +
    '></label>'
  return (
    checkbox('sound', t('sound'), p.sound) +
    checkbox('low', t('quality') + ' · ' + t('low'), p.quality === 'low') +
    checkbox('steady', t('steady'), p.steady) +
    '<section class="key-settings"><h3>' +
    esc(t('keys')) +
    '</h3>' +
    Object.entries(p.keys)
      .filter(([name]) => Object.hasOwn(options, name))
      .map(([name, value]) =>
        btn(
          'bind',
          esc(options[name]) + ' · ' + esc(value),
          '',
          'data-key="' + esc(name) + '"',
        ),
      )
      .join(' ') +
    '</section>'
  )
}
