import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import vm from 'node:vm'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { transform } from 'next/dist/build/swc/index.js'
import * as sanitize from '../src/lib/sanitize.js'

const require = createRequire(import.meta.url)

// Exercise the real article route and code panels with an in-memory article.
async function loadJsx(filename, imports = {}) {
  const source = readFileSync(new URL('../src/' + filename, import.meta.url), 'utf8')
  const { code } = await transform(source, {
    filename,
    disableNextSsg: true, // Keep getStaticProps in the compiled module.
    jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } },
    module: { type: 'commonjs' },
  })
  const exports = {}
  vm.runInNewContext(code, { exports, process, require: id => imports[id] ?? require(id) })
  return exports
}

const { Code, Pre } = await loadJsx('components/Code.jsx', {
  '@/components/CopyText': await loadJsx('components/CopyText.jsx'),
  '@/components/Tag': await loadJsx('components/Tag.jsx'),
  '@/lib/sanitize': sanitize,
})

async function renderArticle(body) {
  const { default: ArticlePage, getStaticProps } = await loadJsx('pages/[slug].jsx', {
    '@/lib/articleSource.server': await import('../src/lib/articleSource.server.js'),
    '@/lib/articleImages.server': await import('../src/lib/articleImages.server.js'),
    '@/components/mdx': { code: Code, pre: Pre },
    '@/data/slugMap': { slugMap: { example: { path: 'example.mdx' } } },
    fs: { readFileSync: () => `export const title = "Test article"
export const description = "An example"
export const date = "2026-01-01"
export const authors = ["Brandon Hopkins"]
export const categories = ["Guides"]
export const tags = ["Linux"]
export const cover = "/cover.jpg"

${body}` },
  })
  const { props } = await getStaticProps({ params: { slug: 'example' } })
  return renderToStaticMarkup(React.createElement(ArticlePage, props))
}

test('article fences keep HTML, placeholders and shell delimiters as literal text', async () => {
  const example = [
    'cat <<EOF',
    '<script>example()</script>',
    '<VirtualHost *:80>',
    'kubectl logs <pod-name> && echo &amp;',
    'EOF',
  ].join('\n')
  const html = await renderArticle('```bash\n' + example + '\n```')
  const expected = renderToStaticMarkup(React.createElement('code', { className: 'language-bash' }, example + '\n'))
  assert.ok(html.includes(expected))
  assert.match(html, /<button\b[^>]*>.*?Copy/s)
  assert.doesNotMatch(html, /<script\b/i)
})

test('article examples preserve imports and exports inside fences', async () => {
  const html = await renderArticle('```js\nimport value from "sample"\nexport const label = "example"\n```')
  assert.match(html, /import value from &quot;sample&quot;\nexport const label = &quot;example&quot;/)
  assert.doesNotMatch(html, /Test article/)
})

test('local images have intrinsic dimensions without fetching remote images', async () => {
  const html = await renderArticle('![Rules](/docs-static/img/2026/12/adguard-home-proxmox-setup/custom-rules.png)\n\n![External](https://example.org/image.jpg)')
  assert.match(html, /width="1730" height="1250"/)
  assert.match(html, /src="https:\/\/example.org\/image.jpg"/)
})
