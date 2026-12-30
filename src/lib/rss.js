const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://techhut.tv').replace(/\/+$/, '')
const types = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' }

function enclosure({ cover, coverBytes }) {
  const type = types[cover?.split('.').pop().toLowerCase()]
  if (!type || !Number.isSafeInteger(coverBytes) || coverBytes <= 0) return ''
  const url = new URL(cover, SITE_URL).href
  return `\n      <enclosure url="${escapeXml(url)}" length="${coverBytes}" type="${type}" />`
}

function escapeXml(str) {
  if (!str) return ''
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function generateRss(articles) {
  const now = new Date().toUTCString()

  const sortedArticles = [...articles].sort((a, b) =>
    new Date(b.date) - new Date(a.date)
  )

  const rssItems = sortedArticles.map(article => {
    const link = escapeXml(new URL(article.href, SITE_URL).href)
    const pubDate = new Date(article.date).toUTCString()
    const categories = [...(article.categories || []), ...(article.tags || [])]
      .map(cat => `      <category>${escapeXml(cat)}</category>`)
      .join('\n')

    return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${escapeXml(article.description)}</description>
      <pubDate>${pubDate}</pubDate>
${categories}${enclosure(article)}
    </item>`
  }).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>TechHut</title>
    <link>${SITE_URL}</link>
    <description>Linux guides, software reviews, and tech content from TechHut</description>
    <language>en-us</language>
    <lastBuildDate>${now}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss" rel="self" type="application/rss+xml"/>
    <image>
      <url>${SITE_URL}/favicon.ico</url>
      <title>TechHut</title>
      <link>${SITE_URL}</link>
    </image>
${rssItems}
  </channel>
</rss>`
}
