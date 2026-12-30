import Image from 'next/image'
import { GridPattern } from '@/components/GridPattern'
import { formatDate } from '@/lib/dates'

function TileHighlight() {
  return (
    <div className="pointer-events-none">
      <div className="absolute inset-0 rounded-md transition duration-300 [mask-image:linear-gradient(white,transparent)] group-hover:opacity-50">
        <GridPattern
          width={72}
          height={56}
          x="50%"
          className="absolute inset-x-0 inset-y-[-30%] h-[160%] w-full skew-y-[-18deg] fill-black/[0.02] stroke-black/5 dark:fill-white/1 dark:stroke-white/2.5"
        />
      </div>
      <div
        className="absolute inset-0 rounded-md bg-zinc-900 dark:bg-white opacity-0 transition duration-base group-hover:opacity-5 dark:group-hover:opacity-5"
      />
    </div>
  )
}

export function ArticleCard({ article, id }) {
  return (
    <a
      id={id}
      href={article.href}
      aria-label={article.title}
      className="group relative scroll-mt-28 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-700 dark:focus-visible:outline-primary-400 flex flex-col rounded-md bg-zinc-50 transition-shadow hover:shadow-md hover:shadow-zinc-900/5 dark:bg-dark-lighter dark:hover:shadow-none overflow-hidden"
    >
      <TileHighlight />
      <div className="absolute inset-0 rounded-md pointer-events-none z-10 border border-zinc-300 group-hover:border-zinc-400 dark:border-line-strong dark:group-hover:border-zinc-600" />

      {article.cover && (
        <div className="relative w-full aspect-video bg-zinc-100 dark:bg-zinc-800">
          <Image
            src={article.cover}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
      )}

      <div className="relative flex-1 rounded-md px-4 pb-4 pt-4">
        {article.date && (
          <time className="block font-mono text-2xs uppercase tracking-wider text-zinc-500 dark:text-ink-faint mb-2" dateTime={article.date}>
            {formatDate(article.date, 'medium')}
          </time>
        )}
        <h3 className="text-sm font-semibold leading-7 text-zinc-900 dark:text-ink">
          {article.title}
        </h3>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
          {article.description}
        </p>
      </div>
    </a>
  )
}
