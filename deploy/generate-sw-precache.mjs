/**
 * Genera dist/sw.js tras `astro build` con la lista exacta de rutas y assets estáticos
 * a precachear para que DoctorCV funcione 100% sin conexión (PWA).
 *
 * Uso: node deploy/generate-sw-precache.mjs
 */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const DIST_DIR = join(process.cwd(), 'dist')
const SW_OUTPUT = join(DIST_DIR, 'sw.js')

const IGNORE_NAMES = new Set([
  'sw.js',
  '.DS_Store',
  'robots.txt',
  'sitemap.xml',
  'llms.txt',
  'og-image.png',
])

function walkFiles(dir) {
  const results = []
  for (const entry of readdirSync(dir)) {
    if (IGNORE_NAMES.has(entry)) continue
    const fullPath = join(dir, entry)
    const stat = statSync(fullPath)
    if (stat.isDirectory()) {
      results.push(...walkFiles(fullPath))
    } else if (stat.isFile()) {
      results.push(fullPath)
    }
  }
  return results.sort()
}

function toPublicUrl(filePath) {
  const rel = relative(DIST_DIR, filePath).replace(/\\/g, '/')
  if (rel === 'index.html') return '/'
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`
  return `/${rel}`
}

const files = walkFiles(DIST_DIR)
const versionHash = createHash('sha256')
const precacheUrls = []

for (const filePath of files) {
  const url = toPublicUrl(filePath)
  precacheUrls.push(url)
  versionHash.update(url)
  versionHash.update(readFileSync(filePath))
}

const cacheName = `doctorcv-precache-${versionHash.digest('hex').slice(0, 12)}`
const precacheListJson = JSON.stringify(precacheUrls, null, 2)

const swSource = `/* DoctorCV Service Worker (generado automáticamente en build) */
const CACHE_NAME = ${JSON.stringify(cacheName)}
const PRECACHE_URLS = ${precacheListJson}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('doctorcv-precache-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Navegaciones HTML: red primero para recibir actualizaciones al instante; caché si no hay red
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname, copy))
          }
          return response
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME)
          const withTrailingSlash = url.pathname.endsWith('/') ? url.pathname : \`\${url.pathname}/\`
          const withoutTrailingSlash =
            url.pathname.length > 1 && url.pathname.endsWith('/')
              ? url.pathname.slice(0, -1)
              : url.pathname
          return (
            (await cache.match(withTrailingSlash)) ||
            (await cache.match(withoutTrailingSlash)) ||
            (await cache.match('/'))
          )
        })
    )
    return
  }

  // Assets estáticos (JS, CSS, workers, iconos, manifest): caché primero para uso 100% offline
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached
      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
        }
        return response
      })
    })
  )
})
`

writeFileSync(SW_OUTPUT, swSource, 'utf8')
console.log(`Generated dist/sw.js (${cacheName}) with ${precacheUrls.length} precached URLs.`)
