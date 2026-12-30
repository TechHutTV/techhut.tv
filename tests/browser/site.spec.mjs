import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { visit } from 'unist-util-visit'
import { parseArticle } from '../../src/lib/articleSource.server.js'
import { articleTags } from '../../src/lib/articleTags.js'
import { slugMap } from '../../src/data/slugMap.js'

const site = 'https://techhut.tv'
const sitemap = readFileSync('public/sitemap.xml', 'utf8')
const routes = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]).pathname)

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', route => {
    const request = route.request()
    const skip = !request.url().startsWith(baseURL + '/') ||
      ['image', 'media'].includes(request.resourceType()) || request.headers().purpose === 'prefetch'
    return skip ? route.abort() : route.continue()
  })
  await page.addInitScript(() => {
    if (window !== window.top || location.protocol !== 'http:') return
    localStorage.setItem('techhut.analytics.v1', 'out')
    window.copies = []
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async text => window.copies.push(text) },
    })
  })
})

test('all published links, fragments, local assets and tag listings resolve', async ({ page, request }) => {
  test.setTimeout(180_000)
  const ids = new Map()
  const targets = new Map()
  const tags = new Map(articleTags.map(tag => [tag.href, tag.title]))
  expect(routes.length).toBeGreaterThan(0)
  for (const path of routes) {
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status(), path).toBe(200)
    const data = await page.evaluate(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html')
      const refs = []
      for (const node of doc.querySelectorAll('a[href], img[src], video[src], source[src], meta[property="og:image"]')) {
        refs.push(node.getAttribute('href') ?? node.getAttribute('src') ?? node.content)
      }
      for (const video of doc.querySelectorAll('video[poster]')) refs.push(video.getAttribute('poster'))
      for (const node of doc.querySelectorAll('source[srcset], img[srcset]')) {
        for (const candidate of node.srcset.split(',')) refs.push(candidate.trim().split(/\s+/)[0])
      }
      return {
        ids: [...doc.querySelectorAll('[id]')].map(node => node.id),
        title: doc.querySelector('h1')?.textContent,
        hasCard: Boolean(doc.querySelector('main h3 a[href]')),
        refs,
      }
    }, await response.text())
    await response.dispose()
    ids.set(path, new Set(data.ids))
    if (tags.has(path)) {
      expect(data.title, path).toBe(tags.get(path))
      expect(data.hasCard, path).toBe(true)
    }
    if (path === '/content') {
      for (const href of tags.keys()) expect(data.refs).toContain(href)
    }
    for (const ref of data.refs) {
      expect(ref, path).toBeTruthy()
      let url = new URL(ref, site + path)
      if (url.origin === site && url.pathname === '/_next/image') url = new URL(url.searchParams.get('url'), site)
      if (['techhut.tv', 'www.techhut.tv'].includes(url.hostname)) {
        targets.set(url.pathname + url.hash, path)
      }
    }
  }

  for (const href of tags.keys()) expect(ids.has(href), href).toBe(true)
  for (const [target, from] of targets) {
    const url = new URL(site + target)
    const path = url.pathname.replace(/\/$/, '') || '/'
    const label = `${from} links to ${target}`
    if (!ids.has(path)) {
      const response = await request.head(path, { maxRedirects: 0 })
      expect(response.ok(), label).toBe(true)
      await response.dispose()
    } else if (url.hash) {
      expect(ids.get(path).has(decodeURIComponent(url.hash.slice(1))), label).toBe(true)
    }
  }
})

// Compare actual MDX code nodes with the server markup, hydrated DOM and Copy actions.
function examples(slug) {
  const tree = parseArticle(readFileSync('src/content/' + slugMap[slug].path, 'utf8'))
  const blocks = []
  visit(tree, 'code', node => { blocks.push(node.value ? node.value + '\n' : '') })
  return blocks
}

test('sitemap routes hydrate and reflow, article code stays literal and copies exactly', async ({ page }) => {
  test.setTimeout(600_000)
  const errors = []
  page.on('pageerror', error => errors.push([page.url(), error.message]))
  page.on('console', msg => {
    if (msg.type() === 'error' && /hydrat|server HTML|Minified React error|validateDOMNesting/i.test(msg.text())) {
      errors.push([page.url(), msg.text()])
    }
  })
  await page.setViewportSize({ width: 320, height: 840 })
  for (const path of routes) {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
    expect(response.status(), path).toBe(200)
    await page.waitForFunction(() => window.next?.router?.isReady)
    await page.evaluate(() => document.fonts.ready)
    const slug = path.slice(1)
    const html = Object.hasOwn(slugMap, slug) ? await response.text() : null
    const result = await page.evaluate(async html => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const width = document.documentElement.scrollWidth
      if (!html) return { width }
      const panels = doc => [...doc.querySelectorAll('main article pre')]
      const server = new DOMParser().parseFromString(html, 'text/html')
      for (const pre of panels(document)) pre.parentElement.querySelector('button').click()
      return {
        width,
        initial: panels(server).map(pre => pre.textContent),
        shown: panels(document).map(pre => pre.textContent),
        copies: window.copies,
      }
    }, html)
    expect(errors, path).toEqual([])
    expect(result.width, path).toBeLessThanOrEqual(320)
    if (html) {
      const expected = examples(slug)
      expect(result.initial, path).toEqual(expected)
      expect(result.shown, path).toEqual(expected)
      expect(result.copies, path).toEqual(expected)
    }
  }
})

test('keyboard navigation skips the closed sidebar and opens article cards', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/content')
  await page.waitForFunction(() => window.next?.router?.isReady)
  const toggle = page.locator('[aria-controls="desktop-sidebar"]').first()
  await toggle.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#desktop-sidebar')).toHaveAttribute('inert', '')
  const first = page.locator('main h3 a').first()
  for (let i = 0; i < 50; i++) {
    await page.keyboard.press('Tab')
    await expect(page.locator('#desktop-sidebar :focus')).toHaveCount(0)
    if (await first.evaluate(node => node === document.activeElement)) break
  }
  await expect(first).toBeFocused()
  const href = await first.getAttribute('href')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(href)
})

test('Back and shared directory URLs preserve typing, category and sort', async ({ page }) => {
  await page.goto('/apps')
  await page.waitForFunction(() => window.next?.router?.isReady)
  const search = page.getByLabel('Find an app')
  await search.pressSequentially('AdGuard')
  await expect(search).toBeFocused()
  await page.locator('#app-category').selectOption('Networking')
  await page.locator('#app-sort').selectOption('stars')
  await expect(page).toHaveURL(/sort=stars/)
  const shared = page.url()
  await page.locator('main a[href="/apps/adguard-home"]').click()
  await expect(page).toHaveURL('/apps/adguard-home')
  await page.goBack()
  for (const restore of ['back', 'shared']) {
    if (restore === 'shared') await page.goto(shared)
    await expect(search).toHaveValue('AdGuard')
    await expect(page.locator('#app-category')).toHaveValue('Networking')
    await expect(page.locator('#app-sort')).toHaveValue('stars')
  }
})

test('search exposes the selected result and announces the count', async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => window.next?.router?.isReady)
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog', { name: 'Search articles' })
  const input = dialog.getByRole('combobox', { name: 'Search articles' })
  await input.fill('server')
  await expect(dialog.getByRole('status')).toHaveText(/\d+ article results?/)
  await input.press('ArrowDown')
  const second = dialog.getByRole('option').nth(1)
  await expect(second).toHaveAttribute('aria-selected', 'true')
  await expect(input).toHaveAttribute('aria-activedescendant', await second.getAttribute('id'))
})

test('failed copies offer the original URL and code for manual copying', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/plausible-privacy-friendly-analytics?source=check#example')
  await page.waitForFunction(() => window.next?.router?.isReady)
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => { throw new Error('Clipboard disabled') }
  })
  const pre = page.locator('main article pre').first()
  for (const [button, value] of [
    [page.getByRole('button', { name: 'Copy link' }), page.url()],
    [pre.locator('..').getByRole('button'), await pre.textContent()],
  ]) {
    await button.press('Enter')
    const box = page.getByRole('textbox', { name: 'Text to copy' })
    await expect(box).toBeFocused()
    await expect(box).toHaveValue(value)
    await expect(page.getByText('Page URL copied to clipboard!')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(button).toBeFocused()
  }
})
