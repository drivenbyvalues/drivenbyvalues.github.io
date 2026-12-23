import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const SITE_URL = 'https://drivenbyvalues.github.io'
const SITE_NAME = 'Driven By Values'
const DEFAULT_DESCRIPTION =
  'Career journey, articles, interests, photography, and yearly reflections from Harish Raghavendra.'
const DEFAULT_IMAGE = '/assets/img/og-card.png'
const MAX_DESCRIPTION = 200

const distUrl = new URL('../dist/', import.meta.url)
const entrypoint = new URL('index.html', distUrl)
/**
 * The shell this script injects into.
 *
 * It rewrites dist/index.html in place, so a second run without an intervening
 * build would read its own output and inject a second og:url, canonical and
 * twitter block - and two canonicals is worse for a page than none. Anything
 * previously injected is stripped first, which makes the script idempotent.
 */
const INJECTED = /\n\s*<(?:meta (?:property="og:(?:url|site_name)"|name="twitter:(?:title|description|image)")|link rel="canonical")[^>]*>/g
const shell = (await readFile(entrypoint, 'utf8')).replace(INJECTED, '')
const pages = JSON.parse(
  await readFile(new URL('../src/generated/content.json', import.meta.url), 'utf8'),
)
// Routes rendered by React components rather than Markdown content. There is no
// front matter to read them from, so their metadata is declared here - without
// it they would advertise themselves with the site-wide card.
const appRoutes = [
  {
    route: '/earth/',
    metadata: {
      title: 'Earth, and everyone on it',
      summary: 'An interactive WebGL globe — the planet, and the people living on it.',
    },
  },
  {
    route: '/glass/',
    metadata: {
      title: 'Your name, in glass, crystal or diamond',
      summary:
        'A WebGL studio that renders your name in glass, crystal or diamond. Your photo ' +
        'never leaves the device.',
    },
  },
]

const escapeAttribute = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** Collapse markup and entities to the plain sentence a link preview shows. */
const toPlainText = (html) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    // Stripping inline markup leaves a gap before punctuation that followed a
    // closing tag: "<strong>no approved therapy</strong>," became "therapy ,".
    .replace(/\s+([,.;:!?%])/g, '$1')
    .trim()

const truncate = (text) => {
  if (text.length <= MAX_DESCRIPTION) return text
  const cut = text.slice(0, MAX_DESCRIPTION)
  const boundary = cut.lastIndexOf(' ')
  return `${cut.slice(0, boundary > 80 ? boundary : MAX_DESCRIPTION).trimEnd()}…`
}

/**
 * The description a page should advertise.
 *
 * Front matter wins when the author wrote one. Otherwise the first real
 * paragraph stands in — skipping blockquotes, because a page that opens on a
 * pull quote or a disclaimer would otherwise advertise itself with it. The
 * Phenomatch article opens on "Nothing described here is medical advice",
 * which is the correct first line of the page and a useless link preview.
 */
const describe = ({ metadata = {}, html = '' }) => {
  const declared = metadata.summary || metadata.subtitle
  if (declared) return truncate(toPlainText(declared))

  const withoutQuotes = html.replace(/<blockquote[\s\S]*?<\/blockquote>/gi, '')
  for (const match of withoutQuotes.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = toPlainText(match[1])
    if (text.length >= 40) return truncate(text)
  }
  return DEFAULT_DESCRIPTION
}

const absolute = (value) => (/^https?:\/\//.test(value) ? value : `${SITE_URL}${value}`)

/** Replace a tag in the shell, or report it so a renamed tag cannot pass silently. */
const replaceTag = (html, pattern, replacement, label) => {
  if (!pattern.test(html)) {
    throw new Error(
      `create-deep-link-fallback: no ${label} tag found in dist/index.html. ` +
        'The shell changed - update this script so routes keep their own metadata.',
    )
  }
  return html.replace(pattern, replacement)
}

/**
 * Suffix the site name, unless the page's own title already names the site or
 * its owner - "Interests & Hobbies | Harish Raghavendra | Driven By Values"
 * reads as a breadcrumb that lost an argument.
 */
const documentTitle = (pageTitle) => {
  if (pageTitle === undefined || pageTitle === null || pageTitle === '') return SITE_NAME
  // The year pages carry a numeric title (2019), so coerce before matching.
  const title = String(pageTitle)
  return title.includes('|') || title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`
}

const buildDocument = ({ route, metadata = {}, html = '' }) => {
  const title = documentTitle(metadata.title)
  const description = describe({ metadata, html })
  const url = absolute(route)
  // Articles are articles; everything else stays a website.
  const type = metadata.layout === 'article' ? 'article' : 'website'

  let out = shell
  out = replaceTag(out, /<title>[\s\S]*?<\/title>/, `<title>${escapeAttribute(title)}</title>`, 'title')
  out = replaceTag(
    out,
    /<meta name="description"[^>]*>/,
    `<meta name="description" content="${escapeAttribute(description)}" />`,
    'description',
  )
  out = replaceTag(
    out,
    /<meta property="og:type"[^>]*>/,
    `<meta property="og:type" content="${type}" />`,
    'og:type',
  )
  out = replaceTag(
    out,
    /<meta property="og:title"[^>]*>/,
    `<meta property="og:title" content="${escapeAttribute(metadata.title || SITE_NAME)}" />`,
    'og:title',
  )
  out = replaceTag(
    out,
    /<meta property="og:description"[^>]*>/,
    `<meta property="og:description" content="${escapeAttribute(description)}" />`,
    'og:description',
  )
  // Unfurlers resolve og:image against nothing, so it has to be absolute.
  out = replaceTag(
    out,
    /<meta property="og:image"[^>]*>/,
    [
      `<meta property="og:image" content="${absolute(metadata.image || DEFAULT_IMAGE)}" />`,
      `    <meta property="og:url" content="${escapeAttribute(url)}" />`,
      `    <meta property="og:site_name" content="${SITE_NAME}" />`,
      `    <meta name="twitter:title" content="${escapeAttribute(metadata.title || SITE_NAME)}" />`,
      `    <meta name="twitter:description" content="${escapeAttribute(description)}" />`,
      `    <meta name="twitter:image" content="${absolute(metadata.image || DEFAULT_IMAGE)}" />`,
      `    <link rel="canonical" href="${escapeAttribute(url)}" />`,
    ].join('\n'),
    'og:image',
  )
  return out
}

// 404.html keeps the generic title and description - giving it a page's would
// mislabel every miss as that page - but drops og:url and canonical, which
// would point each miss at the home page, and takes the absolute image.
const notFound = buildDocument({ route: '/', metadata: {}, html: '' })
  .replace(/\n\s*<meta property="og:url"[^>]*>/, '')
  .replace(/\n\s*<link rel="canonical"[^>]*>/, '')
await writeFile(new URL('404.html', distUrl), notFound, 'utf8')

// The site root advertises itself, with absolute image and url like the rest.
await writeFile(entrypoint, buildDocument({ route: '/', metadata: {}, html: '' }), 'utf8')

let written = 0
for (const page of [...pages, ...appRoutes]) {
  const routePath = page.route.replace(/^\/+|\/+$/g, '')
  if (!routePath) continue

  await mkdir(new URL(`${routePath}/`, distUrl), { recursive: true })
  await writeFile(
    new URL(path.posix.join(routePath, 'index.html'), distUrl),
    buildDocument(page),
    'utf8',
  )
  written += 1
}

console.log(`Created GitHub Pages entrypoints for ${written} routes, each with its own metadata`)
