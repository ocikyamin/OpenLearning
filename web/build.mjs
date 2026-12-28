import assert from 'node:assert/strict'
import { copyFileSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'

const web = import.meta.dirname
const root = dirname(web)
const dist = join(web, 'dist')
const github = 'https://github.com/ocikyamin/OpenLearning/'
const image = /\.(png|jpe?g|webp|gif|avif)$/i
const document = /\.(pdf|docx|xlsx|pptx|odt|ods|txt)$/i
const markdown = /\.(md|markdown)$/i
const paths = new Map()
const dirs = new Set()
const encodePath = path => path.split('/').map(encodeURIComponent).join('/')

function scan(dir = '') {
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    if (entry.isSymbolicLink() || /^(\.git|web|node_modules)$/i.test(entry.name)) continue
    const path = posix.join(dir, entry.name)
    if (entry.isDirectory()) {
      dirs.add(path)
      scan(path)
    } else if (entry.isFile()) paths.set(path.toLowerCase(), path)
  }
}

function resolveLink(raw, from, isImage = false) {
  const local = raw.replace(/^https:\/\/(?:github\.com\/ocikyamin\/OpenLearning\/(?:blob|tree)|raw\.githubusercontent\.com\/ocikyamin\/OpenLearning)\/main\//i, '/')
  if (/^https?:\/\//i.test(local)) {
    if (isImage || !URL.canParse(local)) return null
    const url = new URL(local)
    url.protocol = 'https:'
    return url.href
  }
  if (/^(?:[\w+.-]+:|\/\/)/.test(local)) return null
  const [target, fragment] = local.split('#')
  let name, anchor
  try {
    name = decodeURIComponent(target.split('?')[0]).replaceAll('\\', '/')
    anchor = fragment ? '/' + encodeURIComponent(decodeURIComponent(fragment)) : ''
  } catch { return null }
  const relative = name ? posix.join(name.startsWith('/') ? '.' : posix.dirname(from), name).replace(/\/$/, '') : from
  const key = relative.toLowerCase()
  let path = paths.get(key) ?? paths.get(key + '/readme.md')
  // Some lessons moved but still reference their old assets folder.
  if (!path && key.includes('/assets/')) {
    const suffix = key.slice(key.lastIndexOf('/assets/'))
    const matches = [...paths.keys()].filter(p => p.endsWith(suffix))
    if (matches.length === 1) path = paths.get(matches[0])
  }
  if (!path) return !isImage && dirs.has(relative) ? github + 'tree/main/' + encodePath(relative) : null
  if (image.test(path)) return 'files/' + encodePath(path)
  if (isImage) return null
  if ((markdown.test(path) && !/^readme\.md$/i.test(path)) || /\.pdf$/i.test(path)) {
    return '#read/' + encodeURIComponent(path) + anchor
  }
  return (document.test(path) ? 'files/' : github + 'blob/main/') + encodePath(path)
}

const md = new MarkdownIt({
  html: false,
  linkify: true,
  highlight(code, language) {
    if (!language || !hljs.getLanguage(language)) return ''
    try { return hljs.highlight(code, { language, ignoreIllegals: true }).value }
    catch { return '' } // markdown-it escapes unhighlighted code
  },
})
const escape = md.utils.escapeHtml
function renderImage(src, alt, from) {
  const url = resolveLink(src, from, true)
  if (!url) return escape(alt)
  // Reserve space for the course screenshots so lazy loading doesn't shift the reading position.
  let size = ''
  if (/\.png$/i.test(url)) {
    const png = readFileSync(join(root, decodeURIComponent(url.slice(6))))
    if (png.length >= 24 && png.toString('ascii', 12, 16) === 'IHDR') {
      size = ` width="${png.readUInt32BE(16)}" height="${png.readUInt32BE(20)}"`
    }
  }
  return `<img src="${escape(url)}" alt="${escape(alt)}"${size} loading="${size ? 'lazy' : 'eager'}">`
}
md.renderer.rules.image = (tokens, i, options, env) => renderImage(tokens[i].attrGet('src'), tokens[i].content, env.path)
// Only rebuild quoted local images in prose. Never copy arbitrary HTML attributes or touch code examples.
md.renderer.rules.text = (tokens, i, options, env) => {
  const text = tokens[i].content
  let html = '', start = 0
  for (const match of text.matchAll(/<img\s+src="([^"<>]+)"([^<>]*)>/gi)) {
    const alt = match[2].match(/\balt="([^"]*)"/i)?.[1] ?? posix.basename(match[1])
    html += escape(text.slice(start, match.index)) + renderImage(match[1], alt, env.path)
    start = match.index + match[0].length
  }
  return html + escape(text.slice(start))
}

const headingIds = new Map()
function article(path, source) {
  const env = { path }
  const tokens = md.parse(source, env)
  const ids = new Set(), headings = [], prose = [], links = []
  let title
  for (const [i, block] of tokens.entries()) {
    if (block.type !== 'inline') continue
    for (const token of block.children) if (token.type === 'link_open') links.push(token)
    const text = block.children.map(t => {
      if (t.type.endsWith('break')) return ' '
      return t.type === 'text' ? t.content.replace(/<[^>]+>/g, '') : t.content
    }).join('').trim()
    const open = tokens[i - 1]
    if (open?.type !== 'heading_open') {
      if (text) prose.push(text)
      continue
    }
    if (!title && open.tag === 'h1') title = text
    headings.push(text)
    const base = text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').replace(/\s/g, '-') || 'section'
    let id = base
    for (let n = 1; ids.has(id); n++) id = `${base}-${n}`
    ids.add(id)
    open.attrSet('id', id)
  }
  headingIds.set(path, ids)
  const text = [...headings, prose.join(' ').slice(0, 3000)].join(' ').replace(/\s+/g, ' ').trim()
  return { tokens, links, env, text, title: title || headings.find(Boolean) }
}

function render({ tokens, links, env }) {
  const { path } = env
  for (const token of links) {
    let href = resolveLink(token.attrGet('href'), path)
    if (href?.startsWith('#read/')) {
      const [, target, anchor] = href.split('/')
      const known = headingIds.get(decodeURIComponent(target))
      if (anchor && known && !known.has(decodeURIComponent(anchor))) {
        const slug = decodeURIComponent(anchor)
        const matches = [...known].filter(id => slug.startsWith(id + '-') || id.startsWith(slug + '-'))
        href = matches.length === 1 ? `#read/${target}/${encodeURIComponent(matches[0])}` : null
      }
    }
    if (!href) token.attrs = null
    else {
      token.attrSet('href', href)
      if (href.startsWith('https:')) token.attrSet('rel', 'noreferrer noopener')
    }
  }
  return md.renderer.render(tokens, md.options, env)
}

scan()
const probe = article('test.md', '# Intro\n# Intro\n[go](#intro) ![remote](https://example.org/a.png) <script>alert(1)</script>\n```html\n<script>\n```')
const probeHtml = render(probe)
assert.match(probeHtml, /id="intro-1"/)
assert.doesNotMatch(probeHtml, /<script|<img/i)
assert.equal(resolveLink('javascript:alert(1)', 'test.md'), null)

rmSync(dist, { recursive: true, force: true })
mkdirSync(dist)
for (const file of ['index.html', 'app.js', 'style.css', 'reader.css', 'exercises.js', 'art.svg']) {
  const src = join(web, file)
  if (lstatSync(src, { throwIfNoEntry: false })?.isFile()) copyFileSync(src, join(dist, file))
}
for (const file of ['lenis.min.js', 'lenis.css']) copyFileSync(join(web, 'node_modules/lenis/dist', file), join(dist, file))
copyFileSync(join(web, 'node_modules/highlight.js/styles/github-dark.css'), join(dist, 'highlight.css'))

const catalog = [], articles = []
const order = new Intl.Collator('id', { numeric: true })
for (const path of [...paths.values()].sort(order.compare)) {
  if (/^readme\.md$/i.test(path)) continue
  const src = join(root, path)
  const fallback = posix.parse(path).name
  if (markdown.test(path)) {
    let source = readFileSync(src, 'utf8')
    if (!source.trim()) { paths.delete(path.toLowerCase()); continue }
    // Repair formatting in the published notes without rewriting the originals.
    if (path === 'DSS/README.md') source = source.replace(/<!--[\s\S]*?-->/g, '')
    if (path.endsWith('/11 - CRUD API Kotlin + PHP/index.md')) source = source.replace(/^}```/m, '}\n```')
    if (fallback.startsWith('Aktivitas_12_Android_Setup_Daftar_Laporan')) {
      source = source.replace(/(^> .*A12_01_home.*\r?\n(?:>.*\r?\n)+)([\s\S]*?^```\s*$)/m, '$2\n\n$1')
    }
    if (path.startsWith('Mobile Programming/Aktivias Belar 7-9/Aktivitas_09_')) {
      const moved = [...paths.values()].find(p => p.endsWith('/Aktivitas_11_Backend_REST_API_CRUD_Laporan_PHP_MySQL_SiLapor.md'))
      if (moved) source = source.replace('(Aktivitas_10_Backend_REST_API_CRUD_Laporan_PHP_MySQL_SiLapor.md)', `(/${encodePath(moved)})`)
    }
    const page = article(path, source)
    articles.push(page)
    const title = path === 'DSS/README.md' ? 'Referensi DSS' : !page.title || /^(daftar isi|pendahuluan)$/i.test(page.title) ? fallback : page.title
    catalog.push({ path, title, text: page.text, kind: 'md' })
  } else if (document.test(path) || image.test(path)) {
    const dest = join(dist, 'files', path)
    mkdirSync(dirname(dest), { recursive: true })
    copyFileSync(src, dest)
    if (!image.test(path)) catalog.push({ path, title: fallback, text: fallback, kind: /\.pdf$/i.test(path) ? 'pdf' : 'file' })
  }
}
// Resolve cross-document anchors only after all headings are indexed.
for (const page of articles) {
  const dest = join(dist, 'content', page.env.path + '.html')
  mkdirSync(dirname(dest), { recursive: true })
  writeFileSync(dest, render(page))
}
writeFileSync(join(dist, 'catalog.json'), JSON.stringify(catalog))
console.log(`Built ${catalog.length} catalog entries`)
