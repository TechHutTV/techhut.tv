import { readdirSync } from 'node:fs'
import { basename, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getGitLastModified } from '../src/lib/gitDates.js'

export function articleFiles(root = fileURLToPath(new URL('../src/content/', import.meta.url))) {
  const files = []
  const seen = new Map()
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.mdx') || entry.name === 'index.mdx') continue
    const slug = basename(entry.name, '.mdx')
    const filePath = join(entry.parentPath, entry.name)
    const path = relative(root, filePath).split(sep).join('/')
    if (seen.has(slug)) throw new Error(`Duplicate article slug "${slug}" in ${seen.get(slug)} and ${path}`)
    seen.set(slug, path)
    files.push({ slug, filePath, path, dateModified: getGitLastModified(filePath) })
  }
  return files.sort((a, b) => a.path.localeCompare(b.path, 'en'))
}
