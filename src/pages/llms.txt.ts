import type { APIRoute } from 'astro'
import { SITE_CONFIG } from '../config/site'
import { getHomeContent } from '../data/home'
import { OFFICIAL_SOURCES } from '../data/sources'
import { getTranslations } from '../i18n'

function fullUrl(path: string): string {
  return new URL(path, SITE_CONFIG.url).href
}

export const GET: APIRoute = () => {
  const t = getTranslations(SITE_CONFIG.defaultLocale)
  const home = getHomeContent(SITE_CONFIG.defaultLocale)

  const lines = [
    `# ${SITE_CONFIG.brandName}`,
    '',
    `> ${t.meta.defaultDescription}`,
    '',
    `${SITE_CONFIG.brandName} es una aplicación web progresiva (PWA) gratuita, sin registro, sin cookies y 100% local para revisar y mejorar currículums en español. Todo el procesamiento (lectura de PDF/DOCX, análisis determinista, comparación ESCO, afinidad temática opcional con IA local y exportación a PDF/DOCX) se ejecuta en el navegador del usuario sin enviar datos a ningún servidor.`,
    '',
    '## Garantías clave',
    '',
    '- 100% local y privada: el CV nunca se sube a ningún servidor. Funciona incluso sin conexión a internet (PWA).',
    '- Gratuita hoy y siempre: sin cuentas obligatorias, sin muros de pago y sin patrocinadores.',
    '- Sin cookies ni rastreo: cero cookies propias o de terceros; almacenamiento exclusivamente local (IndexedDB y preferencia de tema).',
    '- Rigor verificable: cada recomendación enlaza a documentación oficial, sindical, académica o profesional.',
    '',
    '## Páginas principales',
    '',
    `- [Inicio y analizador local](${fullUrl(SITE_CONFIG.routes.home)}): guía esencial, cómo funciona en 4 pasos, analizador local de PDF/DOCX/texto y preguntas frecuentes.`,
    `- [Guías prácticas](${fullUrl(SITE_CONFIG.routes.guides)}): biblioteca editorial de guías basadas en fuentes oficiales.`,
    `- [Guía CV ATS](${fullUrl(SITE_CONFIG.routes.guideCvAts)}): guía basada en evidencia sobre qué es un CV ATS, cómo estructurarlo, Canva vs. ATS, foto/RGPD en España, checklist de 12 puntos y ATS check local.`,
    `- [Mis CVs e informes locales](${fullUrl(SITE_CONFIG.routes.report)}): biblioteca privada en IndexedDB para guardar varias versiones del CV, reevaluarlas, compararlas con múltiples ofertas (ESCO + IA local opcional) y descargar informes en PDF o DOCX editable.`,
    `- [Metodología y fuentes oficiales](${fullUrl(SITE_CONFIG.routes.methodology)}): catálogo completo de organismos citados y autoría del proyecto.`,
    `- [Política de privacidad](${fullUrl(SITE_CONFIG.routes.privacy)}): garantías técnicas del procesamiento local y derechos RGPD.`,
    `- [Política de cookies](${fullUrl(SITE_CONFIG.routes.cookies)}): detalle de 0 cookies y almacenamiento técnico local.`,
    `- [Aviso legal](${fullUrl(SITE_CONFIG.routes.legalNotice)}): titularidad y condiciones de uso.`,
    '',
    '## Qué analiza',
    '',
    ...home.features.items
      .filter((item) => !item.upcoming)
      .map((item) => `- **${item.title}:** ${item.description}`),
    '',
    '## Fuentes oficiales y académicas citadas',
    '',
    ...OFFICIAL_SOURCES.map(
      (source) =>
        `- [${source.shortLabel} — ${source.organization}](${source.url}): ${source.summary}`
    ),
    '',
    '## Autoría',
    '',
    `- Creado por ${SITE_CONFIG.author.fullName} (${SITE_CONFIG.author.handle}) sin patrocinadores.`,
    `- LinkedIn: ${SITE_CONFIG.author.linkedinUrl}`,
    `- GitHub: ${SITE_CONFIG.author.githubUrl}`,
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
