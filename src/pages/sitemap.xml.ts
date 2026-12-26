import type { APIRoute } from 'astro'
import { SITE_CONFIG } from '../config/site'

interface SitemapEntry {
  path: string
  changefreq: 'weekly' | 'monthly'
  priority: string
}

const ROUTES: readonly SitemapEntry[] = [
  { path: SITE_CONFIG.routes.home, changefreq: 'weekly', priority: '1.0' },
  { path: SITE_CONFIG.routes.guides, changefreq: 'weekly', priority: '0.9' },
  { path: SITE_CONFIG.routes.guideCvAts, changefreq: 'monthly', priority: '0.9' },
  { path: SITE_CONFIG.routes.report, changefreq: 'weekly', priority: '0.8' },
  { path: SITE_CONFIG.routes.methodology, changefreq: 'monthly', priority: '0.9' },
  { path: SITE_CONFIG.routes.privacy, changefreq: 'monthly', priority: '0.6' },
  { path: SITE_CONFIG.routes.legalNotice, changefreq: 'monthly', priority: '0.3' },
  { path: SITE_CONFIG.routes.cookies, changefreq: 'monthly', priority: '0.3' },
]

export const GET: APIRoute = () => {
  const lastmod = new Date().toISOString().split('T')[0]
  const urls = ROUTES.map((route) => {
    const loc = new URL(route.path, SITE_CONFIG.url).href
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${route.changefreq}</changefreq>`,
      `    <priority>${route.priority}</priority>`,
      '  </url>',
    ].join('\n')
  }).join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  })
}
