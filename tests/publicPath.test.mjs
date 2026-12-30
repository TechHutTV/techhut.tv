import test from 'node:test'
import assert from 'node:assert/strict'
import { publicPath } from '../src/lib/publicPath.js'

test('page identity retains the public slug and excludes query strings and fragments', () => {
  assert.equal(publicPath('/?source=feed'), '/')
  assert.equal(publicPath('/guide/?ref=test#step'), '/guide')
  assert.equal(publicPath('/guide#step?x'), '/guide')
  assert.equal(publicPath('/apps/docker'), '/apps/docker')
  assert.equal(publicPath('/a%23b?x=/other/'), '/a%23b')
})
