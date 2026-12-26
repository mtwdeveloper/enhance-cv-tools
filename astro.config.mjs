import { defineConfig } from 'astro/config'
import react from '@astrojs/react'

export default defineConfig({
  site: 'https://doctorcv.app',
  output: 'static',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'never',
  },
  integrations: [react()],
  i18n: {
    defaultLocale: 'es',
    locales: ['es'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  server: {
    host: '127.0.0.1',
  },
  vite: {
    optimizeDeps: {
      include: ['jspdf', 'docx', 'mammoth'],
      exclude: ['pdfjs-dist', '@huggingface/transformers'],
    },
    worker: {
      format: 'es',
    },
  },
})
