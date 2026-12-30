import { AllContent } from '@/components/AllContent'
import { articleTags } from '@/lib/articleTags'

export default function TagPage({ title }) {
  return <AllContent tag={title} />
}

export function getStaticPaths() {
  return {
    paths: articleTags.map(({ slug }) => ({ params: { tag: slug } })),
    fallback: false,
  }
}

export function getStaticProps({ params }) {
  const tag = articleTags.find(({ slug }) => slug === params.tag)
  if (!tag) return { notFound: true }
  return {
    props: {
      title: tag.title,
      description: `Browse all TechHut articles tagged with ${tag.title}.`,
      editUrl: 'https://github.com/TechHutTV/techhut.tv/tree/main/src/pages/tags/[tag].jsx',
    },
  }
}
