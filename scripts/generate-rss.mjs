import { writeFileSync } from 'node:fs'
import { articles } from '../src/data/articles.js'
import { generateRss } from '../src/lib/rss.js'

writeFileSync(new URL('../public/rss.xml', import.meta.url), generateRss(articles))
console.log(`Generated RSS feed with ${articles.length} articles`)
