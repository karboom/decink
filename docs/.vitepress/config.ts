import { defineConfig } from 'vitepress'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { HeadConfig } from 'vitepress'
import { themeData } from './plugins/theme-data'

const docsRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Canonical origin. Every absolute URL in the site is derived from this. */
const HOST = 'https://decink.karboom.me'

/**
 * Repository URL, used for the nav link, `sameAs` (entity disambiguation) and
 * `codeRepository`. Override with DECINK_REPO if the repository lives elsewhere.
 */
const REPO = process.env.DECINK_REPO ?? 'https://github.com/karboom/decink'

const AVATAR = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='5' fill='%23171a1f'/%3E%3Cg fill='none' stroke='%23fff' stroke-width='1.7'%3E%3Crect x='5.5' y='5.5' width='5' height='5' rx='1.2'/%3E%3Crect x='13.5' y='5.5' width='5' height='5' rx='1.2'/%3E%3Crect x='5.5' y='13.5' width='5' height='5' rx='1.2'/%3E%3Crect x='13.5' y='13.5' width='5' height='5' rx='1.2'/%3E%3C/g%3E%3C/svg%3E`

const TAGLINE_EN = 'Turn design styles into executable, auditable design tokens.'
const TAGLINE_ZH = '把设计风格翻译成可执行、可审计的设计令牌。'

/** `/styles/swiss/index.md` → `/styles/swiss/`; `index.md` → `/`. */
function routeOf(relativePath: string): string {
  const stripped = relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  return `/${stripped.replace(/^\//, '')}`
}

function localizedRoutes(relativePath: string) {
  const isZh = relativePath === 'zh' || relativePath.startsWith('zh/')
  const en = isZh ? routeOf(relativePath.slice(3)) : routeOf(relativePath)
  const zh = isZh ? routeOf(relativePath) : en === '/' ? '/zh/' : `/zh${en}`
  return { isZh, en, zh }
}

export default defineConfig({
  title: 'decink',
  titleTemplate: ':title · decink',
  description: `${TAGLINE_EN} A framework-agnostic design-token layer between a prompt and Nuxt UI / Element Plus themes.`,
  lang: 'en-US',
  // Directory-style URLs: `docs/styles/swiss/index.md` → `/styles/swiss/` on OSS
  // with "sub-directory index" enabled. No rewrites needed, no `.html` in links.
  cleanUrls: false,
  lastUpdated: false,
  srcExclude: ['**/_data/**', '**/README.md'],
  // The studio is built and uploaded separately (deploy/upload_studio.sh), so its
  // links cannot be verified from this workspace.
  ignoreDeadLinks: [/^\/studio(\/|$)/],
  sitemap: { hostname: HOST },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: AVATAR }],
    ['meta', { name: 'theme-color', content: '#171a1f' }],
    ['meta', { name: 'author', content: 'decink' }],
  ],
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
    // Keeps the IR tables readable: they are the most-quoted part of the site.
    lineNumbers: false,
  },
  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
      title: 'decink',
      description: `${TAGLINE_EN} A framework-agnostic design-token layer between a prompt and Nuxt UI / Element Plus themes.`,
      themeConfig: {
        nav: [
          { text: 'Styles', link: '/styles/' },
          // Styled as a button in custom.css — this is the primary action.
          { text: 'Open studio', link: '/studio/' },
          // { text: 'Guide', link: '/guide/' },   ← the middle slot, when a guide exists
        ],
        sidebar: {
          '/styles/': [
            {
              text: 'Design styles',
              items: [
                { text: 'Overview', link: '/styles/' },
                { text: 'Swiss International Style', link: '/styles/swiss/' },
                { text: 'Glassmorphism', link: '/styles/glass/' },
              ],
            },
          ],
        },
      },
    },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'decink',
      description: `${TAGLINE_ZH} 在提示词与 Nuxt UI / Element Plus 主题之间的框架无关设计令牌层。`,
      themeConfig: {
        nav: [
          { text: '设计风格', link: '/zh/styles/' },
          { text: '打开 Studio', link: '/studio/' },
          // { text: '指南', link: '/zh/guide/' },   ← 中间位，等指南页有了再开
        ],
        sidebar: {
          '/zh/styles/': [
            {
              text: '设计风格',
              items: [
                { text: '总览', link: '/zh/styles/' },
                { text: '瑞士国际主义', link: '/zh/styles/swiss/' },
                { text: '玻璃拟态', link: '/zh/styles/glass/' },
              ],
            },
          ],
        },
      },
    },
  },
  themeConfig: {
    siteTitle: 'decink',
    outline: { level: [2, 3], label: 'On this page' },
    // Rendered in the right-hand cluster, after the appearance toggle, in both
    // themes — a nav item cannot be pushed to that edge.
    socialLinks: [{ icon: 'github', link: REPO }],
    footer: {
      message: 'Apache-2.0 · Product names, logos and brands belong to their respective owners.',
      copyright: '© decink',
    },
  },
  vite: {
    plugins: [themeData(docsRoot)],
  },
  transformHead({ pageData }): HeadConfig[] {
    const rel = pageData.relativePath
    const { isZh, en, zh } = localizedRoutes(rel)
    const url = HOST + routeOf(rel)
    const isHome = routeOf(rel) === '/' || routeOf(rel) === '/zh/'
    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: url }],
      ['link', { rel: 'alternate', hreflang: 'en', href: HOST + en }],
      ['link', { rel: 'alternate', hreflang: 'zh-CN', href: HOST + zh }],
      ['link', { rel: 'alternate', hreflang: 'x-default', href: HOST + en }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:site_name', content: 'decink' }],
      ['meta', { property: 'og:type', content: isHome ? 'website' : 'article' }],
      ['meta', { property: 'og:locale', content: isZh ? 'zh_CN' : 'en_US' }],
      ['meta', { property: 'og:locale:alternate', content: isZh ? 'en_US' : 'zh_CN' }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      // TODO(before launch): ship public/og/decink-{en,zh}.png, then re-enable.
      // ['meta', { property: 'og:image', content: `${HOST}/og/decink-${isZh ? 'zh' : 'en'}.png` }],
    ]

    // Structured data: the entity on the home page, one article per style page.
    const common = { '@context': 'https://schema.org', inLanguage: isZh ? 'zh-CN' : 'en-US' }
    let json: Record<string, unknown> | undefined
    if (isHome) {
      json = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': `${HOST}/#organization`,
            name: 'decink',
            url: HOST,
            logo: `${HOST}/favicon.svg`,
            description: TAGLINE_EN,
            ...(REPO ? { sameAs: [REPO] } : {}),
            knowsAbout: ['design tokens', 'UI theming', 'Nuxt UI', 'Element Plus', 'WCAG contrast'],
          },
          {
            '@type': 'WebSite',
            '@id': `${HOST}/#website`,
            url: HOST,
            name: 'decink',
            inLanguage: ['en-US', 'zh-CN'],
            publisher: { '@id': `${HOST}/#organization` },
          },
          {
            '@type': 'SoftwareApplication',
            name: 'decink',
            applicationCategory: 'DeveloperApplication',
            operatingSystem: 'Web',
            url: `${HOST}/studio/`,
            description:
              'An AI UI theme designer: natural language is turned into a framework-agnostic design-token document, then compiled deterministically into Nuxt UI and Element Plus themes.',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            ...(REPO ? { codeRepository: REPO } : {}),
            license: 'https://www.apache.org/licenses/LICENSE-2.0',
          },
        ],
      }
    } else if (/^(zh\/)?styles\//.test(rel)) {
      json = {
        ...common,
        '@type': 'TechArticle',
        headline: pageData.frontmatter.title ?? pageData.title,
        description: pageData.frontmatter.description ?? pageData.description,
        url,
        mainEntityOfPage: url,
        isPartOf: { '@id': `${HOST}/#website` },
        author: { '@id': `${HOST}/#organization` },
        publisher: { '@id': `${HOST}/#organization` },
        about: { '@type': 'Thing', name: 'UI design style' },
      }
    }

    if (json) head.push(['script', { type: 'application/ld+json' }, JSON.stringify(json)])
    return head
  },
})