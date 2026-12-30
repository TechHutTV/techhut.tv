import assert from 'node:assert/strict'
import test from 'node:test'
import { generateRss } from '../src/lib/rss.js'
import { articles } from '../src/data/articles.js'
import { statSync } from 'node:fs'

test('the feed identifies /rss and uses the real size and type of each local cover', () => {
  const xml = generateRss(articles)
  assert.match(xml, /<atom:link href="[^"]+\/rss" rel="self"/)
  const enclosures = [...xml.matchAll(/<enclosure url="([^"]+)" length="(\d+)" type="([^"]+)" \/>/g)]
  assert.ok(enclosures.length > 0)
  assert.equal(enclosures.length, articles.filter(a => a.coverBytes).length)
  for (const [, url, length, type] of enclosures) {
    const path = new URL(url).pathname
    assert.equal(Number(length), statSync(new URL('../public' + path, import.meta.url)).size)
    assert.equal(type, 'image/' + path.split('.').pop().replace(/^jpg$/, 'jpeg'))
  }
})

test('missing cover metadata omits the enclosure and feed text is escaped', () => {
  const xml = generateRss([{ title: 'A & B', href: '/test', date: '2026-01-01', cover: '/test.jpg' }])
  assert.match(xml, /A &amp; B/)
  assert.doesNotMatch(xml, /<enclosure/)
})
