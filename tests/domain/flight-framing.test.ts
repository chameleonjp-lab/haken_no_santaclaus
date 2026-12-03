import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { enemyHand } from '../../src/domain/ambush'
import { fly } from '../../src/domain/manual-flight'
import type { Attack } from '../../src/domain/types'
import { deliveryView, frameEnemyEntry } from '../../src/view/flight-framing'

test('急旋回中の最初の描画でも4方向の敵が画面内に入り、配達カメラは機首の真後ろにある', () => {
  for (const aspect of [320/900, 402/700, 700/402]) {
    const camera = new PerspectiveCamera(55, aspect, .12, 820)
    for (const speed of [9,12,18]) for (const lateral of [-1,0,1]) for (const delay of [0,.12,.25]) {
      const start = { x: 0, y: 12, z: 0 }, fromForward = { x: 0, y: 0, z: -1 }
      const flight = fly(start, fromForward, { lateral, vertical: 0 }, speed, delay)
      const position = new Vector3().copy(flight.position), forward = new Vector3().copy(flight.forward)
      const aim = new Vector3()
      deliveryView(position, forward, 0, camera.position, aim)
      const back = camera.position.clone().sub(position)
      assert.ok(Math.abs(back.dot(new Vector3(-forward.z, 0, forward.x))) < 1e-10)
      assert.ok(back.dot(forward) < 0 && back.y > 0)
      camera.lookAt(aim)
      camera.updateMatrixWorld()
      for (const direction of ['front', 'frontLeft', 'frontRight', 'above'] as const) {
        const attack: Attack = { n: 0, attackId: 'a', targetParcelId: 'p', targetOrderId: 'o',
          phase: 'telegraph', warnedAt: 0, strikeAt: 2.2, endsAt: 3, theftAttempted: false,
          direction, fromForward, impact: { ...start, z: -2.2 * speed } }
        const hand = new Vector3().copy(enemyHand(attack, delay))
        const offset = frameEnemyEntry(camera, hand, new Vector3())
        const screen = hand.add(offset).project(camera)
        assert.ok(Math.abs(screen.x) <= .601 && Math.abs(screen.y) <= .361 && Math.abs(screen.z) < 1)
      }
    }
  }
})
