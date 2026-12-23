import type { APIRoute } from 'astro'
import { SITE_CONFIG } from '../config/site'

export const GET: APIRoute = () => {
  const sitemapUrl = new URL('/sitemap.xml', SITE_CONFIG.url).href
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
