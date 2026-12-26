import { SITE_CONFIG } from '../../config/site'

export interface GuideCatalogItem {
  readonly slug: string
  readonly href: string
  readonly category: string
  readonly readingTime: string
  readonly title: string
  readonly summary: string
  readonly sourceIds: readonly string[]
}

export interface GuidesHubContent {
  readonly badge: string
  readonly heading: string
  readonly intro: string
  readonly readCtaLabel: string
  readonly items: readonly GuideCatalogItem[]
  readonly ctaTitle: string
  readonly ctaBody: string
  readonly ctaButton: string
}

export const guidesHubEs: GuidesHubContent = {
  badge: 'Biblioteca editorial basada en evidencia',
  heading: 'Guías prácticas para mejorar tu currículum',
  intro:
    'Guías claras y verificables para estructurar tu CV, superar filtros ATS y cuidar tu privacidad en España y la Unión Europea, apoyadas siempre en documentación oficial y académica.',
  readCtaLabel: 'Leer guía completa',
  items: [
    {
      slug: 'cv-ats',
      href: SITE_CONFIG.routes.guideCvAts,
      category: 'Legibilidad técnica · ATS',
      readingTime: '6 min de lectura',
      title: 'CV ATS: qué es, cómo hacer un currículum compatible y comprobar si pasa los filtros',
      summary:
        'Aprende cómo leen tu PDF o DOCX los sistemas ATS, qué revisar si usas Canva, qué dicen la AEPD y el Instituto de las Mujeres sobre la foto y el RGPD en España, y comprueba tu CV gratis en local.',
      sourceIds: [
        'harvard-ocs',
        'europass-cv',
        'esco-eu',
        'sepe-orientacion',
        'aepd-rgpd-cv',
        'instituto-mujeres-cv-ciego',
      ],
    },
  ],
  ctaTitle: '¿Prefieres comprobar tu currículum directamente?',
  ctaBody:
    'Sube tu PDF o DOCX al analizador de DoctorCV: evaluamos privacidad RGPD, estructura, impacto y legibilidad ATS en tu propio navegador, gratis y sin registro.',
  ctaButton: 'Analizar mi CV ahora',
}
