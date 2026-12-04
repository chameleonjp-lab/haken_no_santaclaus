import type { Page } from '@playwright/test'
import { expect } from './fixture'

export async function openPost(page: Page, activation: 'tap' | 'click' = 'tap') {
  // Stand in for a browser which suppresses script-opened windows. The tap itself must navigate.
  await page.evaluate(() => { window.open = () => null })
  await page.context().route('https://x.com/intent/tweet?**',
    route => route.fulfill({ contentType: 'text/html', body: 'compose' }), { times: 1 })
  const button = page.getByTestId('share')
  await expect(button).toBeVisible()
  await expect(button).toBeEnabled()
  await expect(button).toBeInViewport({ ratio: 1 })
  expect(await button.evaluate(el => el.checkVisibility({ checkOpacity: true }))).toBe(true)
  const opened = page.context().waitForEvent('page')
  if (activation === 'click') await button.click()
  else await button.tap()
  const popup = await opened
  await popup.waitForURL('https://x.com/intent/tweet?**')
  expect(await popup.evaluate(() => window.opener === null)).toBe(true)
  const url = new URL(popup.url())
  await popup.close()
  return url
}

export async function expectXPost(page: Page, label: string, text: string, activation: 'tap' | 'click' = 'tap') {
  const button = page.getByRole('button', { name: label, exact: true })
  await expect(button).toHaveCount(1)
  await expect(button).toHaveAttribute('data-testid', 'share')
  await expect(button).toHaveText(label)
  await expect(button).toBeInViewport({ ratio: 1 })
  // Only the glyph fill changes between these two crops. An unreadable label leaves identical pixels.
  const painted = await button.screenshot()
  const withoutLabel = await button.screenshot({
    style: '[data-testid="share"], [data-testid="share"] * { -webkit-text-fill-color: transparent !important; text-shadow: none !important; }',
  })
  expect(painted.equals(withoutLabel), 'X共有ボタンの文字が画面に描かれている').toBe(false)
  const post = await openPost(page, activation)
  expect(post.origin + post.pathname).toBe('https://x.com/intent/tweet')
  expect([...post.searchParams.keys()].sort()).toEqual(['hashtags', 'text', 'url'])
  expect(post.searchParams.get('text')?.replace(/\r\n/g, '\n')).toBe(text)
  expect(post.searchParams.get('url')).toBe('https://chameleonjp-lab.github.io/haken_no_santaclaus/')
  expect(post.searchParams.get('hashtags')).toBe('派遣のサンタクロース')
}
