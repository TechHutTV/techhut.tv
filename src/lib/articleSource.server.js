import { createProcessor } from '@mdx-js/mdx'
import remarkGfm from 'remark-gfm'
import { authors } from '../data/authors.js'

const parser = createProcessor({ remarkPlugins: [remarkGfm] })
const strings = ['title', 'description', 'date', 'cover']
const lists = ['authors', 'categories', 'tags']

export function parseArticle(source) {
  return parser.parse(source)
}

// Only top-level MDX exports count. Never evaluate article JavaScript.
export function articleMetadata(source, file) {
  const fields = new Map()
  const invalid = name => new Error(`${file}: missing or invalid export "${name}"`)
  for (const node of parseArticle(source).children) {
    if (node.type !== 'mdxjsEsm') continue
    for (const statement of node.data.estree.body) {
      if (statement.type !== 'ExportNamedDeclaration') continue
      for (const { id, init } of statement.declaration?.declarations || []) {
        if (fields.has(id.name)) throw invalid(id.name)
        fields.set(id.name, init)
      }
    }
  }

  function text(node, name) {
    if (node?.type !== 'Literal' || typeof node.value !== 'string' || !node.value.trim()) {
      throw invalid(name)
    }
    return node.value
  }

  const data = {}
  for (const name of strings) data[name] = text(fields.get(name), name)
  for (const name of lists) {
    const array = fields.get(name)
    if (array?.type !== 'ArrayExpression') throw invalid(name)
    data[name] = array.elements.map(item => text(item, name))
  }
  if (!data.authors.length || data.authors.some(name => !Object.hasOwn(authors, name))) throw invalid('authors')
  if (Number.isNaN(Date.parse(data.date))) throw invalid('date')
  data.imagePosition = fields.has('imagePosition') ? text(fields.get('imagePosition'), 'imagePosition') : null
  return data
}
