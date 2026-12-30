import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { articleFiles } from './article-files.mjs'
import { articleMetadata } from '../src/lib/articleSource.server.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const OUTPUT_FILE = path.join(__dirname, '../src/data/articles.js')

function generateArticles() {
  const articles = []
  for (const { slug, filePath, dateModified } of articleFiles()) {
    const content = fs.readFileSync(filePath, 'utf-8')
    const { title, description, date, cover, categories, tags } = articleMetadata(content, filePath)
    articles.push({
      title,
      description,
      date,
      dateModified: dateModified || date, // Fall back to publish date if no git history
      href: `/${slug}`,
      cover,
      coverBytes: cover?.startsWith('/docs-static/')
        ? fs.statSync(path.join(__dirname, '../public', decodeURIComponent(cover))).size
        : null,
      categories,
      tags,
    })
  }

  // Sort by date (most recent first)
  articles.sort((a, b) => new Date(b.date) - new Date(a.date))

  const output = `// Auto-generated from MDX content files
// Run: node scripts/generate-articles.js

export const articles = ${JSON.stringify(articles, null, 2)}
`

  fs.writeFileSync(OUTPUT_FILE, output)
  console.log(`Generated ${articles.length} articles to ${OUTPUT_FILE}`)
}

generateArticles()
