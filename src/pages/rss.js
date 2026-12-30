import { articles } from '@/data/articles'
import { generateRss } from '@/lib/rss'

export async function getServerSideProps({ res }) {
  const rss = generateRss(articles)

  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  res.write(rss)
  res.end()

  return { props: {} }
}

export default function RssFeed() {
  return null
}
