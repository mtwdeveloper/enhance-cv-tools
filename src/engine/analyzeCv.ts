import { getCvDictionary } from '../data/dictionaries'
import type { AuditReport, CvDocument, DimensionScore, RuleFinding } from './types'
import { runPrivacyRules } from './rules/privacy'
import { runStructureRules } from './rules/structure'
import { runImpactRules } from './rules/impact'
import { runAtsRules } from './rules/ats'
import { clampScore } from './rules/helpers'

function generateReportId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  const bytes = new Uint8Array(16)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

function summarizeDimensionScore(score: number): string {
  if (score >= 85) return 'Sólido y alineado con las recomendaciones oficiales.'
  if (score >= 65) return 'Buena base, con margen claro de mejora.'
  return 'Conviene priorizar correcciones en este bloque.'
}

const SEVERITY_ORDER: Record<RuleFinding['severity'], number> = {
  critical: 0,
  recommended: 1,
  good: 2,
}

/**
 * Orquestador determinista de la Capa 1 (0 ms, 100% local y sin dependencias del DOM).
 */
export function analyzeCv(doc: CvDocument): AuditReport {
  const dictionary = getCvDictionary(doc.locale)

  const privacy = runPrivacyRules(doc, dictionary)
  const structure = runStructureRules(doc, dictionary)
  const impact = runImpactRules(doc, dictionary)
  const ats = runAtsRules(doc)

  const dimensions: DimensionScore[] = [
    {
      dimension: 'privacy',
      label: 'Privacidad y RGPD',
      score: privacy.score,
      weight: 0.2,
      summary: summarizeDimensionScore(privacy.score),
    },
    {
      dimension: 'structure',
      label: 'Estructura y contacto',
      score: structure.score,
      weight: 0.3,
      summary: summarizeDimensionScore(structure.score),
    },
    {
      dimension: 'impact',
      label: 'Impacto y redacción',
      score: impact.score,
      weight: 0.3,
      summary: summarizeDimensionScore(impact.score),
    },
    {
      dimension: 'ats',
      label: 'Legibilidad técnica (ATS)',
      score: ats.score,
      weight: 0.2,
      summary: summarizeDimensionScore(ats.score),
    },
  ]

  const weighted = dimensions.reduce((sum, item) => sum + item.score * item.weight, 0)
  const overallScore = clampScore(weighted)

  const findings = [
    ...privacy.findings,
    ...structure.findings,
    ...impact.findings,
    ...ats.findings,
  ].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])

  const counts = {
    critical: findings.filter((f) => f.severity === 'critical').length,
    recommended: findings.filter((f) => f.severity === 'recommended').length,
    good: findings.filter((f) => f.severity === 'good').length,
  }

  return {
    id: generateReportId(),
    createdAt: new Date().toISOString(),
    locale: doc.locale,
    sourceType: doc.sourceType,
    fileName: doc.fileName,
    overallScore,
    dimensions,
    findings,
    counts,
    metrics: {
      ...impact.metrics,
      pageCount: doc.pageCount,
      detectedSections: structure.detectedSections,
    },
    extractedText: doc.text,
    multiColumnDetected: doc.multiColumnDetected,
    likelyScanned: doc.likelyScanned,
  }
}

/**
 * Reevalúa un informe guardado con las reglas y diccionarios actuales,
 * conservando su identificador, etiqueta, fecha original y comparaciones de ofertas.
 */
export function reevaluateReport(existing: AuditReport): AuditReport {
  const refreshed = analyzeCv({
    text: existing.extractedText,
    sourceType: existing.sourceType,
    fileName: existing.fileName,
    pageCount: existing.metrics.pageCount,
    multiColumnDetected: existing.multiColumnDetected,
    likelyScanned: existing.likelyScanned,
    locale: existing.locale,
  })

  return {
    ...refreshed,
    id: existing.id,
    label: existing.label,
    createdAt: existing.createdAt,
    reevaluatedAt: new Date().toISOString(),
    jobMatches: existing.jobMatches,
    jobMatch: existing.jobMatch,
  }
}
