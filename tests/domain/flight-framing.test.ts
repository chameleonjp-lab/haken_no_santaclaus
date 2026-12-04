import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { enemyHand } from '../../src/domain/ambush'
import type { Attack } from '../../src/domain/types'
import { deliveryView } from '../../src/view/flight-framing'

test('どの機首方向でも出現フレームに4方向の敵が画面内に入り、配達カメラは機首の真後ろにある', () => {
  for (const aspect of [320/900, 402/700, 700/402]) {
    const camera = new PerspectiveCamera(55, aspect, .12, 820)
    for (const speed of [9,12,18]) for (const heading of [-1,0,1]) {
      const start = { x: 12, y: 17, z: 4 }, fromForward = { x: Math.sin(heading), y: 0, z: -Math.cos(heading) }
      const position = new Vector3().copy(start), forward = new Vector3().copy(fromForward)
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
          direction, fromForward, impact: position.clone().addScaledVector(forward, 2.2 * speed) }
        const hand = new Vector3().copy(enemyHand(attack, attack.warnedAt))
        assert.ok(hand.distanceTo(position) < 49, "spawn within 49 metres at every rental speed")
        const screen = hand.project(camera)
        assert.ok(Math.abs(screen.x) <= .601 && Math.abs(screen.y) <= .361 && Math.abs(screen.z) < 1)
      }
    }
  }
})
