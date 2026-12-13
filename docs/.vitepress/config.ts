import { defineConfig } from 'vitepress'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { HeadConfig } from 'vitepress'
import { themeData } from './plugins/theme-data'

const docsRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Canonical origin. Every absolute URL in the site is derived from this. */
const HOST = 'https://decink.karboom.me'

/** Also read by `localeScript`, so the redirect cannot drift from the mount point. */
const BASE = '/'

/**
 * Repository URL, used for the nav link, `sameAs` (entity disambiguation) and
 * `codeRepository`. Override with DECINK_REPO if the repository lives elsewhere.
 */
const REPO = process.env.DECINK_REPO ?? 'https://github.com/karboom/decink'

const AVATAR = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='5' fill='%23171a1f'/%3E%3Cg fill='none' stroke='%23fff' stroke-width='1.7'%3E%3Crect x='5.5' y='5.5' width='5' height='5' rx='1.2'/%3E%3Crect x='13.5' y='5.5' width='5' height='5' rx='1.2'/%3E%3Crect x='5.5' y='13.5' width='5' height='5' rx='1.2'/%3E%3Crect x='13.5' y='13.5' width='5' height='5' rx='1.2'/%3E%3C/g%3E%3C/svg%3E`

// Leads with what the tool is and how it is used; the style catalogue is a
// feature of it, not its definition.
const TAGLINE_EN = 'An AI UI theme designer. Describe the interface style you want, and decink turns it into a theme for the framework you already use.'
const TAGLINE_ZH = 'AI UI 主题设计器。描述你想要的界面风格，decink 把它变成你正在使用的框架的主题。'

/** Shared by `titleTemplate` and `og:title` so the tab and the card cannot drift. */
const SITE_SUFFIX = ' · decink'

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

/**
 * Locale auto-detection, inlined in <head> so it runs before the first paint and
 * nobody sees the wrong language for a frame.
 *
 * Rules, in order:
 *  - only the site root (`/` or `/index.html`) may redirect; a deep link stays
 *    where it points, and the hreflang alternates added in `transformHead`
 *    already cover search traffic;
 *  - a visible choice beats detection: landing on any `/zh/` page records `zh`,
 *    any other content page records `en`, and `?lang=zh|en` overrides both;
 *  - with nothing recorded, `navigator.language` decides: `zh*` goes to `/zh/`,
 *    every other locale stays on the English root.
 */
function localeScript(): string {
  return `!(function(){try{
  var KEY='decink.lang', ROOT='${BASE}', ZH='${BASE}zh/'
  // Trailing index.html is the same page, and directory-style paths such as
  // /styles/ are never the entry page.
  var path=location.pathname.replace(/index\\.html?$/,'')
  var isZh=path.indexOf(ZH)===0
  var isRoot=!isZh&&path===ROOT
  var pin=new URLSearchParams(location.search).get('lang')
  var choice=(pin==='zh'||pin==='en')?pin:(isZh?'zh':(!isRoot?'en':null))
  try{
    if(choice)localStorage.setItem(KEY,choice)
    else choice=localStorage.getItem(KEY)
  }catch(e){/* private mode: fall through to detection */}
  if(!isRoot||choice==='en')return
  var langs=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language]).join(',').toLowerCase()
  if(choice==='zh'||!choice&&/(^|,)zh/.test(langs))location.replace(ZH+location.search+location.hash)
}catch(e){/* a redirect must never break the page */}})()`
}

export default defineConfig({
  base: BASE,
  title: 'decink',
  // A function is NOT supported here: VitePress 1.6 stringifies it into the tag.
  // Keep the literal in sync with SITE_SUFFIX, which og:title reuses.
  titleTemplate: `:title${SITE_SUFFIX}`,
  description: `${TAGLINE_EN} Changes are recorded in a framework-agnostic token document, then compiled into Nuxt UI, Element Plus, PrimeVue, TDesign, shadcn and Ant Design Vue themes.`,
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
    // Must be first-class in <head>: it moves the visitor before any content renders.
    ['script', {}, localeScript()],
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
      description: `${TAGLINE_EN} Changes are recorded in a framework-agnostic token document, then compiled into Nuxt UI, Element Plus, PrimeVue, TDesign, shadcn and Ant Design Vue themes.`,
      themeConfig: {
        outline: { level: [2, 3], label: 'On this page' },
        footer: {
          message: 'Apache-2.0 · Product names, logos and brands belong to their respective owners.',
          copyright: '© decink',
        },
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
      description: `${TAGLINE_ZH} 改动写进一份框架无关的令牌文档，再编译成 Nuxt UI、Element Plus、PrimeVue、TDesign、shadcn 和 Ant Design Vue 主题。`,
      themeConfig: {
        outline: { level: [2, 3], label: '本页目录' },
        footer: {
          message: 'Apache-2.0 · 产品名称、徽标与品牌归各自所有者所有。',
          copyright: '© decink',
        },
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
    // The 2x2 token mark, same artwork as the favicon. Two files instead of one
    // because the tile is near-black: on the dark navbar it would lose its edge,
    // so the dark variant adds a hairline outline.
    logo: {
      light: { src: '/logo.svg', alt: 'decink' },
      dark: { src: '/logo-dark.svg', alt: 'decink' },
    },
    // Rendered in the right-hand cluster, after the appearance toggle, in both
    // themes — a nav item cannot be pushed to that edge.
    socialLinks: [{ icon: 'github', link: REPO }],
  },
  vite: {
    plugins: [themeData(docsRoot)],
  },
  transformHead({ pageData }): HeadConfig[] {
    const rel = pageData.relativePath
    const { isZh, en, zh } = localizedRoutes(rel)
    const url = HOST + routeOf(rel)
    const isHome = routeOf(rel) === '/' || routeOf(rel) === '/zh/'
    // `pageData.title` is the untamplated page title and `pageData.description` is
    // empty for pages without frontmatter, so both get a fallback here.
    const pageTitle = pageData.title || 'decink'
    const ogTitle = pageTitle.endsWith(SITE_SUFFIX) ? pageTitle : `${pageTitle}${SITE_SUFFIX}`
    const ogDescription = pageData.description || (isZh ? TAGLINE_ZH : TAGLINE_EN)
    const ogImage = `${HOST}/og/decink-${isZh ? 'zh' : 'en'}.png`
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
      // VitePress renders <title> and <meta name="description"> but no Open Graph
      // pair, and a shared link with only og:url falls back to the bare URL.
      ['meta', { property: 'og:title', content: ogTitle }],
      ['meta', { property: 'og:description', content: ogDescription }],
      // Static PNGs from `deploy/og/card.html` (see `deploy/make_og.sh`): crawlers
      // do not run the page, so a client-rendered card would never be seen.
      ['meta', { property: 'og:image', content: ogImage }],
      ['meta', { property: 'og:image:width', content: '1200' }],
      ['meta', { property: 'og:image:height', content: '630' }],
      ['meta', { property: 'og:image:alt', content: isZh ? 'decink · AI UI 主题设计器' : 'decink · AI UI theme designer' }],
      ['meta', { name: 'twitter:image', content: ogImage }],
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
              'An AI UI theme designer. A description in natural language becomes a framework-agnostic token document, which then compiles into themes for eight Vue and React UI frameworks: Nuxt UI, Element Plus, PrimeVue, TDesign, shadcn and Ant Design.',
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