import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

function collectHtmlFiles(dir) {
  const results = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) {
      results.push(...collectHtmlFiles(full))
    } else if (entry.endsWith('.html')) {
      results.push(full)
    }
  }
  return results
}

const scriptHashes = new Set()
const styleHashes = new Set()

for (const file of collectHtmlFiles('dist')) {
  const html = readFileSync(file, 'utf8')
  for (const match of html.matchAll(
    /<script(?![^>]*\bsrc=)(?![^>]*\btype=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/g
  )) {
    const digest = createHash('sha256').update(match[1], 'utf8').digest('base64')
    scriptHashes.add(`'sha256-${digest}'`)
  }
  for (const match of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    const digest = createHash('sha256').update(match[1], 'utf8').digest('base64')
    styleHashes.add(`'sha256-${digest}'`)
  }
}

console.log('script-src:', ["'self'", ...scriptHashes].join(' '))
console.log('style-src:', ["'self'", ...styleHashes].join(' '))
