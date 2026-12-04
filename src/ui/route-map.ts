import { BLOCKS, DEPOT, HOUSES, HOUSE_BY_ID, OBSTACLES, TOWN_LIMIT } from '../content/town'
import type { RoutePoint, RunState } from '../domain/types'

const blockArt = BLOCKS.map(b =>
  `<rect class="city-block" data-area="${b.id}" x="${b.x-46}" y="${b.z-47}" width="92" height="94" rx="6"/><text class="block-id" x="${b.x}" y="${b.z-53}">${b.id}</text>`
).join('')
const houses = HOUSES.map(h => `<rect class="city-roof" x="${h.x-3.5}" y="${h.z-3.5}" width="7" height="7" rx="1.5"/>`).join('')
const towers = OBSTACLES.map(o => `<rect class="city-tower" x="${o.x-6}" y="${o.z-6}" width="12" height="12"/>`).join('')
const towerLabels = (label: string) => OBSTACLES.map(o => `<text class="tower-label" x="${o.x}" y="${o.z+3.5}">${label}</text>`).join('')
// The sleigh body keeps 1.25 m from a tower wall, so a line this close to a tower hits it.
const TOWER_REACH = 7.25

// Parts of a drawn line that pass through a tower, clipped to its square.
export function towerCrossings(points: readonly RoutePoint[]) {
  const hits: [RoutePoint, RoutePoint][] = []
  for (let i = 1; i < points.length; i++) {
    const a = points[i-1], b = points[i]
    for (const o of OBSTACLES) {
      let t0 = 0, t1 = 1
      for (const [p, d, c] of [[a.x, b.x-a.x, o.x], [a.z, b.z-a.z, o.z]]) {
        if (Math.abs(d) < 1e-9) {
          if (Math.abs(p-c) > TOWER_REACH) t0 = 2
          continue
        }
        const u = (c-TOWER_REACH-p)/d, v = (c+TOWER_REACH-p)/d
        t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v))
      }
      if (t0 < t1) hits.push([{ x: a.x+(b.x-a.x)*t0, z: a.z+(b.z-a.z)*t0 }, { x: a.x+(b.x-a.x)*t1, z: a.z+(b.z-a.z)*t1 }])
    }
  }
  return hits
}
export function markTowerCrossings(board: SVGSVGElement, points: readonly RoutePoint[]) {
  const group = board.querySelector('.tower-hits')
  if (group) group.innerHTML = towerCrossings(points).map(([a, b]) =>
    `<line x1="${a.x}" y1="${a.z}" x2="${b.x}" y2="${b.z}"/>`).join('')
}

export const startTrace = (): RoutePoint[] => [{ x: DEPOT.x, z: DEPOT.z }]
const path = (points: readonly RoutePoint[]) => points.map(p => p.x + ',' + p.z).join(' ')
const distance = (a: RoutePoint, b: RoutePoint) => Math.hypot(a.x-b.x, a.z-b.z)

// Frame the depot and delivery addresses, with room for a finger near each edge.
function stopBounds(s: RunState) {
  const locations = [DEPOT, ...s.route.stops.map(stop => HOUSE_BY_ID.get(stop.houseId)!)]
  const xs = locations.map(p => p.x), zs = locations.map(p => p.z)
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...zs), bottom = Math.max(...zs)
  const span = Math.min(2 * TOWN_LIMIT, Math.max(120, right - left + 50, bottom - top + 50))
  const origin = (mid: number) => Math.max(-TOWN_LIMIT, Math.min(TOWN_LIMIT - span, mid - span / 2))
  return [origin((right + left) / 2), origin((bottom + top) / 2), span, span].join(' ')
}

export function routeMap(s: RunState, points: readonly RoutePoint[], edit: boolean, mini = false, townView = false, towerLabel = '') {
  const from = s.vehicle.position
  const stops = s.route.stops.map(stop => HOUSE_BY_ID.get(stop.houseId)!)
  const marks = stops.map((h, i) => {
    const visit = points.filter(p => p.houseId).findIndex(p => p.houseId === h.id) + 1
    // Neighbors on one street would print their numbers on top of each other. Move every other one below.
    const below = stops.slice(0, i).filter(o => Math.abs(o.x-h.x) < 30 && Math.abs(o.z-h.z) < 16).length % 2 === 1
    const label = mini ? '' : `<text x="${h.x}" y="${below ? h.z+22 : h.z-12}">${h.id}</text>`
    return `<g class="map-stop ${visit ? 'traced' : ''}" data-map-house="${h.id}"><circle cx="${h.x}" cy="${h.z}" r="8"/><text class="visit" x="${h.x}" y="${h.z+4}">${visit || '•'}</text>${label}</g>`
  }).join('')
  const pilotId = mini ? 'pilot-mini' : 'pilot-full'
  const view = edit && !townView ? stopBounds(s) : '-240 -240 480 480'
  return `<svg class="route-map ${mini ? 'mini' : ''}" viewBox="${view}" ${edit ? 'data-trace-board' : ''} aria-hidden="true">
    <defs><marker id="arrow-${mini ? 'mini' : 'full'}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path fill="#a13c26" d="M0 0L10 5L0 10z"/></marker>
      <marker id="${pilotId}" markerUnits="strokeWidth" markerWidth="28" markerHeight="28" viewBox="-14 -14 28 28" refX="0" refY="0">
        <path d="M0 -12L9 9 0 5 -9 9Z" fill="#a23423" stroke="white" stroke-width="2" stroke-linejoin="round"/>
      </marker></defs>
    ${blockArt}${houses}${towers}${mini || !towerLabel ? '' : towerLabels(towerLabel)}<polyline class="planned-line" points="${path(points)}"/><g class="tower-hits"></g>
    ${marks}<path class="map-depot" d="M-7 18l7-6 7 6v7h-14z"/>
    ${s.vehicle.flight?.mode === 'delivery' ? `<line class="guide-line" marker-end="url(#arrow-${mini ? 'mini' : 'full'})"/>` : ''}<path class="map-pilot" d="M0 1V0" stroke="transparent" stroke-width="1" vector-effect="non-scaling-stroke" marker-end="url(#${pilotId})" transform="translate(${from.x} ${from.z})"/></svg>`
}

export function markVisits(board: SVGSVGElement, points: readonly RoutePoint[]) {
  const stops = points.flatMap(p => p.houseId ? [p.houseId] : [])
  for (const g of board.querySelectorAll<SVGGElement>('[data-map-house]')) {
    const i = stops.indexOf(g.dataset.mapHouse!)
    g.classList.toggle('traced', i !== -1)
    g.querySelector('.visit')!.textContent = i === -1 ? '•' : String(i + 1)
  }
}

// Snap only to outstanding deliveries. Also detect a target crossed between touch samples.
export function addTracePoint(points: RoutePoint[], point: RoutePoint, ids: readonly string[], radius = 8) {
  if (points.length >= 512 || ids.every(id => points.some(p => p.houseId === id))) return
  const start = points.at(-1)!
  const end = { x: Math.max(-TOWN_LIMIT, Math.min(TOWN_LIMIT, Math.round(point.x))),
    z: Math.max(-TOWN_LIMIT, Math.min(TOWN_LIMIT, Math.round(point.z))) }
  const dx = end.x-start.x, dz = end.z-start.z, len2 = dx*dx+dz*dz
  if (!len2) return
  const targets = ids.filter(id => !points.some(p => p.houseId === id)).map(id => HOUSE_BY_ID.get(id)!)
  const hits = targets.map(h => {
    // Keep generous touch zones from overlapping two neighboring delivery addresses.
    const nearest = Math.min(Infinity, ...targets.filter(other => other !== h).map(other => distance(other, h)))
    const reach = Math.min(radius, nearest / 2)
    const t = Math.max(0, Math.min(1, ((h.x-start.x)*dx+(h.z-start.z)*dz)/len2))
    return { h, t, reach, gap: Math.hypot(h.x-start.x-t*dx, h.z-start.z-t*dz) }
  }).filter(hit => hit.gap <= hit.reach).sort((a,b) => a.t-b.t)
  for (const { h } of hits) {
    if (points.length < 512) points.push({ x: h.x, z: h.z, houseId: h.id })
  }
  if (points.length < 512 && distance(points.at(-1)!, end) >= 7 &&
      !ids.every(id => points.some(p => p.houseId === id))) points.push(end)
}

export function boardPoint(board: SVGSVGElement, clientX: number, clientY: number) {
  const matrix = board.getScreenCTM()
  if (!matrix) return
  const p = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse())
  return { x: p.x, z: p.y }
}

export function updateFlightMap(s: RunState) {
  const f = s.vehicle.flight
  if (!f) return
  const pos = s.vehicle.position, forward = s.vehicle.forward
  const house = f.leg.targetHouseId ? HOUSE_BY_ID.get(f.leg.targetHouseId) : undefined
  const next = house && (s.route.trace[f.waypointIndex] ?? house)
  for (const map of document.querySelectorAll<SVGSVGElement>('.route-map')) {
    map.querySelector('.map-pilot')!.setAttribute('transform',
      `translate(${pos.x} ${pos.z}) rotate(${Math.atan2(forward.x,-forward.z)*180/Math.PI})`)
    const guide = map.querySelector<SVGLineElement>('.guide-line')
    if (next && guide) {
      if (house && map.classList.contains('mini')) {
        const xs = [pos.x, next.x, house.x], zs = [pos.z, next.z, house.z]
        // Leave room for the fixed-size pilot even on the 68px landscape map.
        const range = (axis: number[]) => Math.max(...axis) - Math.min(...axis)
        const span = Math.max(100, range(xs) / .72, range(zs) / .72)
        const origin = (axis: number[], pilot: number) => {
          const middle = (Math.min(...axis) + Math.max(...axis) - span) / 2
          return Math.max(pilot - .8 * span, Math.min(pilot - .2 * span, middle))
        }
        map.setAttribute('viewBox', [origin(xs, pos.x), origin(zs, pos.z), span, span].join(' '))
      }
      guide.setAttribute('x1',String(pos.x)); guide.setAttribute('y1',String(pos.z))
      guide.setAttribute('x2',String(next.x)); guide.setAttribute('y2',String(next.z))
    }
  }
  if (!next || !house) return
  const bearing = (point: RoutePoint) => {
    const dx = point.x-pos.x, dz = point.z-pos.z
    return 'rotate(' + Math.atan2(dx*(-forward.z)+dz*forward.x, dx*forward.x+dz*forward.z) + 'rad)'
  }
  for (const readout of document.querySelectorAll<HTMLElement>('[data-guide]')) {
    readout.querySelector<HTMLElement>('[data-route-bearing]')!.style.transform = bearing(next)
    readout.querySelector('output')!.textContent = Math.round(distance(pos, next)) + ' m'
    readout.querySelector('[data-altitude]')!.textContent = pos.y.toFixed(1) + ' m'
  }
}
