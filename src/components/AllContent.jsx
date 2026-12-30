import { articleTags } from '@/lib/articleTags'
import { ArticleCard } from '@/components/ArticleCard'
import { sortByDate } from '@/lib/dates'
import { articles } from '@/data/articles'

const CATEGORIES = ['All', 'Guides', 'Software', 'Benchmarking', 'Essay', 'Hardware']
const ARTICLES_PER_PAGE = 8

function byCategory(category) {
  return category === 'All' ? articles : articles.filter((article) => article.categories?.includes(category))
}

export function AllContent({ category = 'All', tag }) {
  const results = sortByDate(tag ? articles.filter((article) => article.tags?.includes(tag)) : byCategory(category))
  const pages = Math.ceil(results.length / ARTICLES_PER_PAGE)

  return (
    <div className="my-8 xl:max-w-none">
      {!tag && (
        <nav aria-label="Article categories" className="not-prose flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <a
              key={cat}
              href={cat === 'All' ? '/content' : '/categories/' + cat.toLowerCase()}
              aria-current={category === cat ? 'page' : undefined}
              className={`px-4 py-2 text-sm font-medium rounded-sm ${category === cat
                ? 'bg-primary-500 text-dark'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'}`}
            >
              {cat} <span className="ml-1 text-xs">({byCategory(cat).length})</span>
            </a>
          ))}
        </nav>
      )}
      {!tag && category === 'All' && (
        <details className="not-prose mb-6">
          <summary className="cursor-pointer text-sm font-medium">Browse by tag</summary>
          <nav aria-label="Article tags" className="mt-3 flex flex-wrap gap-3 text-sm">
            {articleTags.map(({ title, href }) => (
              <a key={href} href={href} className="underline underline-offset-4">{title}</a>
            ))}
          </nav>
        </details>
      )}
      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
        {results.length} {results.length === 1 ? 'article' : 'articles'}
        {tag && ` tagged “${tag}”`}
      </p>

      {/* Keep every link in the initial HTML and let the browser lazy-load the covers. */}
      {pages > 1 && (
        <nav aria-label="Jump to articles" className="not-prose mb-6 flex flex-wrap items-center gap-2 text-sm">
          Jump to
          {Array.from({ length: pages }, (_, i) => (
            <a key={i} href={`#articles-${i + 1}`} className="p-2 underline underline-offset-4">
              {i * ARTICLES_PER_PAGE + 1}–{Math.min((i + 1) * ARTICLES_PER_PAGE, results.length)}
            </a>
          ))}
        </nav>
      )}
      <div className="not-prose grid grid-cols-1 gap-8 sm:grid-cols-2">
        {results.map((article, i) => (
          <ArticleCard
            key={article.href}
            article={article}
            id={i % ARTICLES_PER_PAGE === 0 ? `articles-${i / ARTICLES_PER_PAGE + 1}` : undefined}
          />
        ))}
      </div>
    </div>
  )
}
