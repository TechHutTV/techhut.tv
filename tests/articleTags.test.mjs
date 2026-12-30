import assert from 'node:assert/strict'
import test from 'node:test'
import { articles } from '../src/data/articles.js'
import { articleTags, collectTags } from '../src/lib/articleTags.js'

test('every used tag has a unique route with real articles', () => {
  assert.deepEqual(new Set(articleTags.map(t => t.title)), new Set(articles.flatMap(a => a.tags)))
  assert.equal(new Set(articleTags.map(t => t.href)).size, articleTags.length)
  assert.equal(collectTags([{ tags: ['Pop!_OS'] }])[0].href, '/tags/pop-os')
  assert.throws(() => collectTags([{ tags: ['Foo Bar', 'Foo-Bar'] }]), /duplicate tag slug/)
})
