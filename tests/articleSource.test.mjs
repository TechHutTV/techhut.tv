import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { articleFiles } from '../scripts/article-files.mjs'
import { articleMetadata } from '../src/lib/articleSource.server.js'

const source = `export const title = "An example"
export const description = 'Getting started'
export const date = '2026-12-10'
export const authors = ['Brandon Hopkins']
export const categories = ['Guides']
export const tags = ['Docker', 'Linux']
export const cover = '/docs-static/img/cover.jpg'

\`\`\`js
export const imagePosition = "bottom"
export const title = "Sample code"
\`\`\``

test('article metadata comes only from top-level literal exports', () => {
  const data = articleMetadata(source, 'guide.mdx')
  assert.equal(data.title, 'An example')
  assert.equal(data.imagePosition, null)
  assert.deepEqual(data.tags, ['Docker', 'Linux'])
  for (const invalid of [
    source.replace('export const title = "An example"', ''),
    source.replace('"An example"', 'getTitle()'),
    source.replace('Brandon Hopkins', 'Unknown author'),
    source.replace('2026-12-10', 'invalid'),
    source.replace("['Docker', 'Linux']", '"Docker"'),
  ]) assert.throws(() => articleMetadata(invalid, 'guide.mdx'), /guide.mdx: missing or invalid export/)
})

test('reusing an article filename fails both generators with both file paths', t => {
  const root = mkdtempSync(join(tmpdir(), 'article-slugs-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const year of ['2025', '2026']) {
    mkdirSync(join(root, year))
    writeFileSync(join(root, year, 'guide.mdx'), source)
  }
  assert.throws(() => articleFiles(root), /Duplicate article slug "guide".*2025\/guide.mdx.*2026\/guide.mdx/)
})
