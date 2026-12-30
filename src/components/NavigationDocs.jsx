import { publicPath } from '@/lib/publicPath'
import { useRouter } from 'next/router'
import clsx from 'clsx'
import Link from 'next/link'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ChevronRight, Rss, Github, Info } from 'lucide-react'
import { docsNavigation } from '@/data/docsNavigation'

function NavLink({ href, active, children }) {
    const reduceMotion = useReducedMotion()
    return (
        <Link
            href={href}
            aria-current={active ? 'page' : undefined}
            className={clsx(
                'block py-1 pl-4 pr-2.5 text-sm transition-colors duration-micro rounded-md relative',
                'before:absolute before:left-0 before:top-0 before:bottom-0 before:w-px',
                active
                    ? 'text-zinc-900 dark:text-ink font-medium bg-zinc-900/5 dark:bg-white/5 before:bg-transparent'
                    : 'text-zinc-700 dark:text-zinc-400 hover:text-primary-700 dark:hover:text-primary-400 hover:bg-zinc-900/5 dark:hover:bg-white/5 before:bg-zinc-200 dark:before:bg-zinc-800'
            )}
        >
            {active && (
                <motion.span
                    layoutId="nav-active-rail"
                    className="absolute left-0 top-0 bottom-0 w-[2px] bg-primary-800 dark:bg-primary-500"
                    transition={reduceMotion ? { type: false } : { type: 'spring', stiffness: 500, damping: 40 }}
                />
            )}
            {children}
        </Link>
    )
}

function TagChip({ href, active, children }) {
    return (
        <Link
            href={href}
            aria-current={active ? 'page' : undefined}
            className={clsx(
                'px-2 py-0.5 text-xs rounded-sm border transition-colors',
                active
                    ? 'bg-primary-500/15 text-primary-800 dark:text-primary-400 border-primary-500/30'
                    : 'bg-zinc-100 dark:bg-zinc-800/40 text-zinc-700 dark:text-zinc-400 hover:bg-primary-500/10 hover:text-primary-700 dark:hover:text-primary-400 border-transparent'
            )}
        >
            {children}
        </Link>
    )
}

export function NavigationDocs({ className }) {
    return (
        <LayoutGroup>
            <nav className={clsx('space-y-1', className)}>
                <ul role="list" className="space-y-1">
                    {docsNavigation.map((group) => (
                        <NavigationGroup
                            key={group.title}
                            group={group}
                        />
                    ))}
                </ul>
            </nav>
        </LayoutGroup>
    )
}

export function SidebarFooter({ className }) {
    const linkClass = "flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
    return (
        <div className={clsx(
            "pt-3 mt-3 px-2 border-t border-zinc-900/5 dark:border-white/5",
            className
        )}>
            <ul className="flex items-center justify-between gap-2">
                <li>
                    <a href="/rss" className={linkClass} aria-label="RSS feed">
                        <Rss className="h-3 w-3" />
                        <span>RSS</span>
                    </a>
                </li>
                <li>
                    <a
                        href="https://github.com/TechHutTV/techhut.tv"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClass}
                        aria-label="GitHub repository"
                    >
                        <Github className="h-3 w-3" />
                        <span>GitHub</span>
                    </a>
                </li>
                <li>
                    <Link href="/team" className={linkClass} aria-label="About">
                        <Info className="h-3 w-3" />
                        <span>About</span>
                    </Link>
                </li>
            </ul>
        </div>
    )
}

const checkIfChildIsActive = (pages, pathname) => {
    if (!pages) return false
    return pages.some((page) => {
        if (pathname === page.href) return true
        if (pathname.startsWith(page.href + '/')) return true
        if (page.pages && page.pages.length > 0) {
            return checkIfChildIsActive(page.pages, pathname)
        }
        return false
    })
}

const STORAGE_PREFIX = 'sidebar-group-open:'

function NavigationGroup({ group, className }) {
    let router = useRouter()
    const currentPath = publicPath(router.asPath)
    const hasActiveChild = checkIfChildIsActive(group.pages, currentPath)
    const [isOpen, setIsOpen] = useState(group.defaultOpen || hasActiveChild)

    useEffect(() => {
        if (typeof window === 'undefined') return
        try {
            const stored = window.localStorage.getItem(STORAGE_PREFIX + group.title)
            if (stored !== null) setIsOpen(stored === 'true')
        } catch { /* Keep the default navigation state when storage is blocked. */ }
    }, [group.title])

    const toggleOpen = () => {
        setIsOpen((prev) => {
            const next = !prev
            if (typeof window !== 'undefined') {
                try {
                    window.localStorage.setItem(STORAGE_PREFIX + group.title, String(next))
                } catch { /* Navigation remains usable without persisting the choice. */ }
            }
            return next
        })
    }

    const isChips = group.display === 'chips'

    return (
        <li className={clsx('mb-2', className)}>
            <button
                aria-expanded={isOpen}
                onClick={toggleOpen}
                className="flex items-center justify-between w-full py-1.5 px-2 font-mono text-xs font-semibold uppercase tracking-wider transition-colors text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-300"
            >
                <div className="flex items-center gap-2">
                    {group.icon && (
                        <span className={clsx(
                            'flex-shrink-0',
                            hasActiveChild ? 'text-primary-800 dark:text-primary-500' : 'text-zinc-600 dark:text-zinc-400'
                        )}>
                            {group.icon}
                        </span>
                    )}
                    <span>{group.title}</span>
                    <span className="font-normal normal-case tracking-normal text-[10px] text-zinc-600 dark:text-zinc-400">
                        {group.pages.length}
                    </span>
                </div>
                <div className="flex items-center gap-1.5">
                    {!isOpen && hasActiveChild && (
                        <span className="h-1.5 w-1.5 rounded-full bg-primary-800 dark:bg-primary-500" />
                    )}
                    <ChevronRight
                        className={clsx(
                            'h-3.5 w-3.5 transition-transform duration-micro',
                            isOpen && 'transform rotate-90'
                        )}
                    />
                </div>
            </button>

            <AnimatePresence initial={false}>
                {isOpen && group.pages && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{
                            opacity: 1,
                            height: 'auto',
                            transition: { duration: 0.2 },
                        }}
                        exit={{
                            opacity: 0,
                            height: 0,
                            transition: { duration: 0.15 },
                        }}
                        className="overflow-hidden"
                    >
                        {isChips ? (
                            <div className="flex flex-wrap gap-1.5 mt-2 px-2 pb-1">
                                {group.pages.map((page) => {
                                    const isActive = currentPath === page.href
                                    return (
                                        <TagChip key={page.href} href={page.href} active={isActive}>
                                            {page.title}
                                        </TagChip>
                                    )
                                })}
                            </div>
                        ) : (
                            <ul role="list" className="mt-1 ml-2">
                                {group.pages.map((page) => {
                                    const isActive = currentPath === page.href
                                    return (
                                        <li key={page.href}>
                                            <NavLink href={page.href} active={isActive}>
                                                {page.title}
                                            </NavLink>
                                        </li>
                                    )
                                })}
                            </ul>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </li>
    )
}
