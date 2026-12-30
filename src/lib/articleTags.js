import { articles } from '../data/articles.js'

export function collectTags(records) {
  const tags = [...new Set(records.flatMap(article => article.tags || []))]
  const seen = new Set()
  return tags.sort((a, b) => a.localeCompare(b, 'en')).map(title => {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (!slug || seen.has(slug)) throw new Error(`Invalid or duplicate tag slug for "${title}"`)
    seen.add(slug)
    return { title, slug, href: `/tags/${slug}` }
  })
}

export const articleTags = collectTags(articles)
