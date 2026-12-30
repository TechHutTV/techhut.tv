import { ArticleCard } from '@/components/ArticleCard'
import { Heading } from '@/components/Heading'
import { sortByDate } from '@/lib/dates'
import { articles } from '@/data/articles'

/**
 * Recent Content component that displays the latest articles from the content directory
 *
 * @param {string} title - The heading title for the section
 * @param {string} [id] - Optional id for the heading anchor
 * @param {string} [description] - Optional description text to display below the title
 * @param {number} [limit=8] - Number of articles to display (defaults to 8)
 * @param {string} [category] - Optional category filter
 */
export function RecentContent({ title = "Recent Articles", id, description, limit = 8, category }) {
  // Filter by category if provided
  let filteredArticles = category
    ? articles.filter(article => article.categories?.includes(category))
    : articles

  // Sort by date (most recent first) and limit
  const recentArticles = sortByDate(filteredArticles, 'date', 'desc').slice(0, limit)

  const hasHeader = title || description

  return (
    <div className="my-16 xl:max-w-none">
      {title && (
        <Heading level={2} id={id} anchor={!!id}>
          {title}
        </Heading>
      )}
      {description && (
        <div className={`text-sm text-zinc-600 dark:text-zinc-400 ${title ? 'mt-4' : ''}`}>
          {description}
        </div>
      )}
      <div className={`not-prose grid grid-cols-1 gap-8 sm:grid-cols-2 ${hasHeader ? 'mt-4 border-t border-zinc-900/5 pt-10 dark:border-line' : ''}`}>
        {recentArticles.map((article) => (
          <ArticleCard key={article.href} article={article} />
        ))}
      </div>
    </div>
  )
}
