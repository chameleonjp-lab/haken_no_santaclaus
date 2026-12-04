import type { Object3D, Scene } from 'three'
import { traceStops, openGame, act, expect, tap, test } from './fixture'

declare global {
  interface Window {
    __THREE_DEVTOOLS__: EventTarget
    flightPitchSample: () => { deer: number; rider: number[] }
    renderedSantaParts: () => string[]
    motionPoint: (name: string, actor?: string) => number[] | null
    visibleJoint: (name: string, actor?: string) => number[] | undefined
  }
}

test('選んだトナカイと派遣サンタを描き、受取と配達を荷台に反映する', async ({
  appPage: game,
}) => {
  await game.addInitScript(() => {
    const events = new EventTarget()
    window.__THREE_DEVTOOLS__ = events
    let rendered: Scene | undefined
    events.addEventListener('observe', (event) => {
      const object = (event as CustomEvent).detail
      if (object.isScene)
        object.onBeforeRender = () => {
          rendered = object
        }
    })
    window.visibleJoint = (name, actor) => {
      let rotation: number[] | undefined
      const root = actor ? rendered?.getObjectByName(actor) : rendered
      root?.traverseVisible((o) => {
        if (o.name === name) rotation = o.quaternion.toArray()
      })
      return rotation
    }
    window.motionPoint = (name, actor) => {
      const root = actor ? rendered?.getObjectByName(actor) : rendered
      const node = root?.getObjectByName(name)
      return node?.visible
        ? node.getWorldPosition(node.position.clone()).toArray()
        : null
    }
    window.renderedSantaParts = () => {
      const names: string[] = []
      rendered?.traverseVisible((o: Object3D) => names.push(o.name))
      return names
    }
  })
  const loads: string[] = []
  game.on('request', (request) => {
    if (request.url().endsWith('.glb'))
      loads.push(request.url().split('/').pop()!)
  })
  let loadMotion!: () => void
  const gate = new Promise<void>(resolve => { loadMotion = resolve })
  await game.route('**/human-motion-*.js', async route => { await gate; await route.continue() })
  await game.goto('./')
  const parts = () => game.evaluate(() => window.renderedSantaParts())
  await expect.poll(parts, {timeout: 20000}).toContain('Santa')
  expect(await parts()).toContain('DeliveryCourier')
  expect(await parts()).not.toContain('Krampus')
  expect(await parts()).not.toContain('DeliveryTown')
  const headPose = () => game.evaluate(() => window.visibleJoint('Head', 'Santa'))
  const rest = await headPose()
  loadMotion()
  await expect.poll(async () => { await game.clock.fastForward(180); return headPose() }, {timeout: 20000}).not.toEqual(rest)
  await tap(game, 'chooseRental')
  await expect(act(game, 'start')).toBeEnabled({timeout: 20000})
  await expect.poll(parts).toContain('DeliverySleigh')
  expect(await parts()).not.toContain('DeliveryTown')
  expect(await parts()).toEqual(
    expect.arrayContaining(['ReindeerBellMesh', 'DeliveryCourier']),
  )
  expect(loads).not.toContain('reindeer-teal-harness.glb')
  expect(loads).not.toContain('broad-antler-reindeer.glb')
  const portraits = act(game, 'rental').locator('img')
  await expect(portraits).toHaveCount(3)
  await expect
    .poll(() =>
      portraits.evaluateAll((images) =>
        images.every((img) => (img as HTMLImageElement).naturalWidth > 0),
      ),
    )
    .toBe(true)
  const rentals = [
    ['small', 'HarnessedReindeer', 'ForeShoulderL'],
    ['large', 'BroadAntlerReindeer', 'ForeShoulder_L'],
    ['medium', 'ReindeerBellMesh', 'ShoulderL'],
  ]
  const deerNames = rentals.map(([, name]) => name)
  for (const [kind, name, joint] of rentals) {
    await game
      .locator('[data-act="rental"][data-value="' + kind + '"]')
      .tap({ force: true })
    await expect(act(game, 'start')).toBeEnabled({ timeout: 20000 })
    await game.clock.fastForward(100)
    expect((await parts()).filter((part) => deerNames.includes(part))).toEqual([
      name,
    ])
    const angle = () => game.evaluate((n) => window.visibleJoint(n), joint)
    const before = await angle()
    expect(before).toHaveLength(4)
    await game.clock.fastForward(140)
    expect(await angle()).not.toEqual(before)
  }
  expect(loads.filter((n) => n === 'reindeer-bell.glb')).toHaveLength(1)
  await tap(game, 'start')
  await game.clock.fastForward(30)
  expect(await parts()).toEqual(
    expect.arrayContaining(['Santa', 'DeliveryCourier', 'DeliveryTown']),
  )
  expect(await parts()).toContain('DeliverySleigh')
  const riderLeg = () =>
    game.evaluate(() => window.visibleJoint('Thigh_L', 'DeliveryCourier'))
  const standing = await riderLeg()
  expect(standing).toHaveLength(4)
  await tap(game, 'accept')
  await tap(game, 'loadOrders')
  const head = () =>
    game.evaluate(() => window.visibleJoint('Head', 'DeliveryCourier'))
  const waiting = await head()
  await game.clock.fastForward(200)
  expect(await head()).not.toEqual(waiting)
  await game.clock.fastForward(200)
  const contact = await game.evaluate(() => ({
    palm: window.motionPoint('CourierPalm')!,
    parcel: window.motionPoint('HandoffParcel')!,
  }))
  expect(
    Math.hypot(
      contact.palm[0] - contact.parcel[0],
      contact.palm[1] - (contact.parcel[1] - (0.55 * 0.85) / 2),
      contact.palm[2] - contact.parcel[2],
    ),
  ).toBeLessThan(0.03)
  const grasp = () =>
    game.evaluate(() => window.visibleJoint('Index2_R', 'Santa'))
  const closed = await grasp()
  await game.clock.fastForward(200)
  expect(await grasp()).not.toEqual(closed)
  await traceStops(game)
  const rightArm = () => game.evaluate(() => window.visibleJoint('UpperArm_R', 'DeliveryCourier')!)
  const restArm = await rightArm()
  const angleBetween = (a: number[], b: number[]) =>
    2 * Math.acos(Math.min(1, Math.abs(a.reduce((dot, n, i) => dot + n * b[i], 0))))
  await tap(game, 'confirm')
  await game.clock.fastForward(560)
  expect(angleBetween(restArm, await rightArm())).toBeGreaterThan(.55)
  await game.clock.fastForward(1140)
  const boxes = async () =>
    (await parts()).filter((n) => /^Parcel_\d_\d$/.test(n))
  expect(await boxes()).toHaveLength(1)
  await game.clock.fastForward(2100)
  await game.clock.fastForward(200)
  await game.clock.fastForward(200)
  expect(await parts()).toEqual(
    expect.arrayContaining([
      'DeliveryCourier',
      'DeliverySleigh',
      'ReindeerBellMesh',
    ]),
  )
  expect(await riderLeg()).not.toEqual(standing)
  const ridingArm = await rightArm()
  for (let i = 0; i < 250 && !(await act(game, 'skipReturn').count()); i++) {
    if (await game.locator('body.flight-danger').count()) await game.keyboard.down('ArrowUp')
    else await game.keyboard.up('ArrowUp')
    await game.clock.fastForward(200)
  }
  await game.keyboard.up('ArrowUp')
  await expect(game.locator('.hud')).toContainText('1 / 8')
  expect(await boxes()).toHaveLength(0)
  await game.clock.fastForward(130)
  expect(angleBetween(ridingArm, await rightArm())).toBeGreaterThan(.35)
  for (let i = 0; i < 4; i++) await game.clock.fastForward(200)
  expect(angleBetween(ridingArm, await rightArm())).toBeLessThan(.18)
  // Let the empty sleigh fly back and finish landing without pressing a return control.
  for (let i = 0; i < 160 && !await game.locator('[data-panel=dispatch]').count(); i++)
    await game.clock.fastForward(200)
  await expect(game.locator('[data-panel=dispatch]')).toBeVisible()
  await expect(act(game, 'loadOrders')).toBeDisabled()
  await tap(game, 'close')
  await game.clock.fastForward(200)
  await expect(game.getByRole('dialog')).toHaveCount(0)
  await tap(game, 'pause')
  await tap(game, 'retire')
  await tap(game, 'retireNow')
  await game.clock.fastForward(100)
  expect(await parts()).not.toContain('DeliveryTown')
  expect(await parts()).toContain('Santa')
  await expect(game.locator('.santa-thanks')).toBeVisible()
})

test('最低高度でもトナカイは下降を示し、乗り手は水平飛行の姿勢へ戻る', async ({ appPage: game }) => {
  await game.addInitScript(() => {
    window.__THREE_DEVTOOLS__ = new EventTarget()
    window.__THREE_DEVTOOLS__.addEventListener('observe', event => {
      const scene = (event as CustomEvent<Scene>).detail
      if (!scene.isScene) return
      window.flightPitchSample = () => {
        const rig = scene.getObjectByName('Rein_L')!.parent!.parent!
        const deer = rig.children.find(child => child.visible && child.getObjectByName('ReindeerBellMesh'))!
        // The medium rental faces -X in its original model.
        const forward = deer.position.clone().set(-1, 0, 0).applyQuaternion(deer.quaternion)
        const rider = scene.getObjectByName('DeliveryCourier')!.getObjectByName('Chest')!
        return { deer: forward.y, rider: rider.quaternion.toArray() }
      }
    })
  })
  await openGame(game)
  await tap(game, 'start')
  await act(game, 'accept').nth(2).tap()
  await tap(game, 'loadOrders')
  await traceStops(game)
  await tap(game, 'confirm')
  await game.clock.fastForward(3800)
  await game.clock.fastForward(200)
  await game.clock.fastForward(100)
  await expect(game.locator('.flight-nav')).toBeVisible()
  const sample = () => game.evaluate(() => window.flightPitchSample())
  const neutral = await sample()
  const riderDifference = (rotation: number[]) => Math.hypot(...rotation.map((v, i) => v - neutral.rider[i]))

  await game.mouse.move(200, 310)
  await game.mouse.down()
  await game.mouse.move(200, 365)
  for (let i = 0; i < 4; i++) await game.clock.fastForward(100)
  const descending = await sample()
  expect(descending.deer).toBeLessThan(-0.2)
  expect(riderDifference(descending.rider)).toBeGreaterThan(0.02)
  for (let i = 0; i < 14; i++) await game.clock.fastForward(100)
  await expect(game.locator('.flight-nav [data-altitude]')).toHaveText('9.5 m')
  const atLimit = await sample()
  expect(atLimit.deer).toBeLessThan(-0.2)
  expect(riderDifference(atLimit.rider)).toBeLessThan(0.006)
  await game.mouse.up()
  for (let i = 0; i < 6; i++) await game.clock.fastForward(100)
  expect(Math.abs((await sample()).deer - neutral.deer)).toBeLessThan(0.012)
})

test('トナカイを続けて選んだときは最新の選択を使い、読込失敗後は再試行できる', async ({
  game,
}) => {
  const small = game.locator('[data-act="rental"][data-value="small"]')
  let failSmall!: () => void
  const held = new Promise<void>((resolve) => {
    failSmall = resolve
  })
  await game.route('**/reindeer-teal-harness.glb', async (route) => {
    await held
    await route.abort()
  })
  const pending = game.waitForRequest('**/reindeer-teal-harness.glb')
  await small.tap()
  await pending
  await expect(act(game, 'start')).toBeDisabled()
  await game.locator('[data-act="rental"][data-value="large"]').tap()
  await expect(act(game, 'start')).toBeEnabled({ timeout: 20000 })
  const failed = game.waitForEvent('requestfailed', (r) =>
    r.url().endsWith('reindeer-teal-harness.glb'),
  )
  failSmall()
  await failed
  await expect(act(game, 'retry')).toHaveCount(0)
  await small.tap()
  await expect(act(game, 'retry')).toBeVisible()
  await game.unroute('**/reindeer-teal-harness.glb')
  let resumeLoad!: () => void
  const loading = new Promise<void>((resolve) => { resumeLoad = resolve })
  await game.route('**/reindeer-teal-harness.glb', async (route) => {
    await loading
    await route.fallback()
  })
  await tap(game, 'retry')
  const name = game.locator('#name')
  await name.fill('ゆき')
  await name.evaluate((input: HTMLInputElement) => input.setSelectionRange(1, 1))
  resumeLoad()
  await expect(act(game, 'start')).toBeEnabled({ timeout: 20000 })
  await expect(name).toBeFocused()
  await game.keyboard.insertText('の')
  await expect(name).toHaveValue('ゆのき')
  await tap(game, 'start')
  await expect(game.locator('.cargo')).toContainText('/ 2')
})

test('描画が中断した間はレンタルを選び直しても勤務を始めず、復元後に選んだ種類で再開する', async ({
  game,
}) => {
  await game.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#scene')!
    const gl = canvas.getContext('webgl2')!
    const loss = gl.getExtension('WEBGL_lose_context')!
    window.addEventListener('restore-santa-test', () => loss.restoreContext(), {
      once: true,
    })
    return new Promise<void>((resolve) => {
      canvas.addEventListener('webglcontextlost', () => resolve(), {
        once: true,
      })
      loss.loseContext()
    })
  })
  await game.clock.fastForward(100)
  await expect(act(game, 'start')).toBeDisabled()
  await game
    .locator('[data-act="rental"][data-value="medium"]')
    .tap({ force: true })
  // Even the already-loaded deer must not make an unusable renderer ready.
  await game.clock.fastForward(120)
  await expect(act(game, 'start')).toBeDisabled()
  await game
    .locator('[data-act="rental"][data-value="small"]')
    .tap({ force: true })
  await game.evaluate(() =>
    window.dispatchEvent(new Event('restore-santa-test')),
  )
  await expect(act(game, 'start')).toBeEnabled({ timeout: 20000 })
  await tap(game, 'start')
  await expect(game.locator('.cargo')).toContainText('/ 2')
})

test('ホームのモーション通信が続けて失敗しても同じ画面から再試行できる', async ({ appPage: page }) => {
  const urls: string[] = []
  await page.route(url => /\/human-motion-[^/]+\.js$/.test(url.pathname), async route => {
    urls.push(route.request().url())
    if (urls.length <= 2) await route.abort()
    else await route.continue()
  })
  await page.goto('./')
  for (let attempt = 0; attempt < 2; attempt++) {
    await expect(act(page, 'retry')).toBeVisible({ timeout: 20000 })
    await tap(page, 'retry')
  }
  await tap(page, 'chooseRental')
  await expect(act(page, 'start')).toBeEnabled({ timeout: 20000 })
  await tap(page, 'start')
  await expect(page.locator('[data-panel="dispatch"]')).toBeVisible()
  expect(new Set(urls).size).toBe(3)
})
