import { serialize } from 'next-mdx-remote/serialize'
import { MDXRemote } from 'next-mdx-remote'
import fs from 'fs'
import path from 'path'
import { slugMap } from '@/data/slugMap'
import * as mdxComponents from '@/components/mdx'
import { sizeArticleImages } from '@/lib/articleImages.server'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import GithubSlugger from 'github-slugger'

// Article fences contain plain text. Only page MDX goes through Shiki.
const articleComponents = { ...mdxComponents, code: 'code' }

export default function ArticlePage({ source }) {
  return <MDXRemote {...source} components={articleComponents} />
}

// Parse exports from MDX content (same logic as generate-articles.js)
function parseExport(content, name) {
  // Match: export const name = "value" (double quotes - can contain apostrophes)
  const doubleQuoteMatch = content.match(new RegExp(`export\\s+const\\s+${name}\\s*=\\s*"([^"]*?)"`))
  if (doubleQuoteMatch) return doubleQuoteMatch[1]

  // Match: export const name = 'value' (single quotes - can contain double quotes)
  const singleQuoteMatch = content.match(new RegExp(`export\\s+const\\s+${name}\\s*=\\s*'([^']*?)'`))
  if (singleQuoteMatch) return singleQuoteMatch[1]

  // Match: export const name = ["item1", "item2"]
  const arrayMatch = content.match(new RegExp(`export\\s+const\\s+${name}\\s*=\\s*\\[([^\\]]*?)\\]`))
  if (arrayMatch) {
    const items = arrayMatch[1].match(/"([^"]*?)"|'([^']*?)'/g)
    return items ? items.map(item => item.slice(1, -1)) : []
  }

  return null
}

// Strip markdown formatting to get plain text (matches what rehype-slug sees)
function stripMarkdown(text) {
  return text
    // Remove links but keep text: [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove bold: **text** or __text__ -> text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    // Remove italic: *text* or _text_ -> text
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    // Remove inline code: `text` -> text
    .replace(/`([^`]+)`/g, '$1')
    // Remove strikethrough: ~~text~~ -> text
    .replace(/~~([^~]+)~~/g, '$1')
    // Remove escape characters
    .replace(/\\([\\`*_{}[\]()#+\-.!])/g, '$1')
    .trim()
}

// Extract headings from MDX content for table of contents
// Uses github-slugger to match rehype-slug's ID generation
function extractSections(content) {
  const slugger = new GithubSlugger()
  const sections = []

  // Remove fenced code blocks before extracting headings
  // This prevents matching ## comments inside bash/code blocks
  const contentWithoutCodeBlocks = content.replace(/```[\s\S]*?```/g, '')

  const headingRegex = /^(#{2,6})\s+(.+)$/gm
  let match

  while ((match = headingRegex.exec(contentWithoutCodeBlocks)) !== null) {
    const level = match[1].length
    const rawTitle = match[2].trim()
    // Strip markdown formatting to match what rehype-slug sees in rendered HTML
    const title = stripMarkdown(rawTitle)
    const id = slugger.slug(title)
    const tagName = `h${level}`

    sections.push({
      title,
      id,
      tagName,
    })
  }

  return sections
}

export async function getStaticPaths() {
  const paths = Object.keys(slugMap).map((slug) => ({
    params: { slug }
  }))

  return {
    paths,
    fallback: false
  }
}

export async function getStaticProps({ params }) {
  const { slug } = params
  const slugData = slugMap[slug]

  if (!slugData) {
    return { notFound: true }
  }

  // Read the raw MDX file
  const filePath = path.join(process.cwd(), 'src/content', slugData.path)
  const rawContent = fs.readFileSync(filePath, 'utf-8')

  // Extract exports
  const title = parseExport(rawContent, 'title')
  const description = parseExport(rawContent, 'description')
  const date = parseExport(rawContent, 'date')
  const authors = parseExport(rawContent, 'authors') || []
  const categories = parseExport(rawContent, 'categories') || []
  const tags = parseExport(rawContent, 'tags') || []
  const cover = parseExport(rawContent, 'cover')
  const imagePosition = parseExport(rawContent, 'imagePosition')

  const sections = extractSections(rawContent)

  // Let MDX remove top-level imports and exports so examples inside fences survive.
  const source = await serialize(rawContent, {
    mdxOptions: {
      remarkPlugins: [remarkGfm],
      rehypePlugins: [rehypeSlug, sizeArticleImages],
      development: process.env.NODE_ENV === 'development',
    },
  })

  return {
    props: {
      source,
      title,
      description,
      date,
      dateModified: slugData.dateModified || date,
      authors,
      categories,
      tags,
      cover: cover || null,
      imagePosition: imagePosition || null,
      sections,
      editUrl: `https://github.com/TechHutTV/techhut.tv/tree/main/src/content/${slugData.path}`,
      isContentPage: true,
    }
  }
}
