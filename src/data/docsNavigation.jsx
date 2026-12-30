import { articleTags } from '@/lib/articleTags'
import { Home, FolderOpen, Tag } from 'lucide-react'

export const docsNavigation = [
    {
        title: 'PAGES',
        icon: <Home className="h-3.5 w-3.5" />,
        defaultOpen: true,
        pages: [
            { title: 'Introduction', href: '/' },
            { title: 'App Directory', href: '/apps' },
            { title: 'All Content', href: '/content' },
            { title: 'Partners', href: '/partner' },
            { title: 'Team', href: '/team' },
        ],
    },
    {
        title: 'CATEGORIES',
        icon: <FolderOpen className="h-3.5 w-3.5" />,
        defaultOpen: true,
        pages: [
            { title: 'Guides', href: '/categories/guides' },
            { title: 'Software', href: '/categories/software' },
            { title: 'Benchmarking', href: '/categories/benchmarking' },
            { title: 'Essay', href: '/categories/essay' },
            { title: 'Hardware', href: '/categories/hardware' },
        ],
    },
    {
        title: 'TAGS',
        icon: <Tag className="h-3.5 w-3.5" />,
        defaultOpen: false,
        display: 'chips',
        pages: articleTags,
    },
]
