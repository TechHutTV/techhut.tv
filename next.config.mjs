import { articleTags } from './src/lib/articleTags.js'
import nextMDX from '@next/mdx'
import {remarkPlugins} from './mdx/remark.mjs'
import {rehypePlugins} from './mdx/rehype.mjs'
import {recmaPlugins} from './mdx/recma.mjs'

const withMDX = nextMDX({
    options: {
        remarkPlugins,
        // rehypeSlug,
        rehypePlugins,
        recmaPlugins,
        providerImportSource: '@mdx-js/react',
    },
})


const assetPrefix = process.env.ASSET_PREFIX || undefined

/** @type {import('next').NextConfig} */
const nextConfig = {
    assetPrefix: assetPrefix,
    reactStrictMode: true,
    pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'mdx'],
    compress: true,
    images: {
        unoptimized: false,
        deviceSizes: [640, 750, 828, 1080, 1200, 1920],
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
        formats: ['image/avif', 'image/webp'],
    },
    experimental: {
        scrollRestoration: true,
        largePageDataBytes: 256 * 1024, // 256 KB threshold for long articles
    },
    // Security headers
    headers: async () => {
        return [
            {
                source: '/:path*',
                headers: [
                    {
                        key: 'X-DNS-Prefetch-Control',
                        value: 'on'
                    },
                    {
                        key: 'Strict-Transport-Security',
                        value: 'max-age=63072000; includeSubDomains; preload'
                    },
                    {
                        key: 'X-Frame-Options',
                        value: 'SAMEORIGIN'
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff'
                    },
                    {
                        key: 'X-XSS-Protection',
                        value: '1; mode=block'
                    },
                    {
                        key: 'Referrer-Policy',
                        value: 'strict-origin-when-cross-origin'
                    },
                    {
                        key: 'Permissions-Policy',
                        value: 'camera=(), microphone=(), geolocation=()'
                    },
                    {
                        key: 'Content-Security-Policy',
                        value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://matomo.hopkins.sh; style-src 'self' 'unsafe-inline'; img-src 'self' data: https: blob:; font-src 'self' data:; connect-src 'self' https://*.algolia.net https://*.algolianet.com https://matomo.hopkins.sh; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; media-src 'self' https:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self';"
                    },
                ],
            },
        ]
    },
    redirects: async () => {
        return [
            ...['/tags/news', '/tags/archive']
                .filter(source => !articleTags.some(tag => tag.href === source))
                .map(source => ({ source, destination: '/content', permanent: false })),
            {
                source: '/decks/index.html',
                destination: '/decks',
                permanent: true,
            },
            {
                source: '/rss.xml',
                destination: '/rss',
                permanent: true,
            },
            {
                source: '/index.xml',
                destination: '/rss',
                permanent: true,
            },
            {
                source: '/feed',
                destination: '/rss',
                permanent: true,
            },
        ]
    },
    rewrites: async () => {
        return [
            {
                source: '/',
                destination: '/introduction',
            },
            {
                source: '/api',
                destination: '/ipa/introduction',
            },
            {
                source: '/api/:path*',
                destination: '/ipa/:path*',
            },
            {
                source: '/decks/lfnw26',
                destination: '/decks/lfnw26/index.html',
            },
            {
                source: '/decks/agentarena26',
                destination: '/decks/agentarena26/index.html',
            },
            {
                source: '/decks/ncsulug26',
                destination: '/decks/ncsulug26/index.html',
            },
            {
                source: '/decks/ato26',
                destination: '/decks/ato26/index.html',
            },
        ]
    }
}

export default withMDX(nextConfig)
