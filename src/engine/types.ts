import type { SupportedLocale } from '../config/site';

export type RuleSeverity = 'critical' | 'recommended' | 'good';

export type AuditDimension = 'privacy' | 'structure' | 'impact' | 'ats';

export type InputSourceType = 'pdf' | 'text';

export interface CvDocument {
  /** Texto plano normalizado listo para analizar */
  text: string;
  /** Origen del contenido */
  sourceType: InputSourceType;
  /** Nombre sanitizado del archivo (sin ruta) si viene de PDF */
  fileName?: string;
  /** Número de páginas detectadas en el PDF */
  pageCount?: number;
  /** Indica si se ha detectado posible diseño de varias columnas */
  multiColumnDetected?: boolean;
  /** Indica si el PDF parece escaneado (sin apenas capa de texto) */
  likelyScanned?: boolean;
  /** Idioma del análisis */
  locale: SupportedLocale;
}

export interface RuleFinding {
  id: string;
  dimension: AuditDimension;
  severity: RuleSeverity;
  /** Puntos descontados en su dimensión (cuando aplica) */
  pointsLost?: number;
  title: string;
  detail: string;
  recommendation: string;
  /** Referencias opcionales y enmascaradas (nunca PII en bruto) */
  evidence?: readonly string[];
  /** IDs del catálogo oficial src/data/sources.ts */
  sourceIds: readonly string[];
}

export interface DimensionScore {
  dimension: AuditDimension;
  label: string;
  score: number;
  weight: number;
  summary: string;
}

export interface AuditMetrics {
  wordCount: number;
  lineCount: number;
  bulletCount: number;
  actionVerbCount: number;
  quantifiedBulletCount: number;
  clicheCount: number;
  estimatedPages: number;
  pageCount?: number;
  detectedSections: readonly string[];
}

export interface AuditReport {
  id: string;
  createdAt: string;
  locale: SupportedLocale;
  sourceType: InputSourceType;
  fileName?: string;
  overallScore: number;
  dimensions: readonly DimensionScore[];
  findings: readonly RuleFinding[];
  counts: {
    critical: number;
    recommended: number;
    good: number;
  };
  metrics: AuditMetrics;
  /** Texto plano exacto extraído para "Así ve tu CV un sistema ATS" */
  extractedText: string;
}

export interface CvDictionary {
  sections: {
    profile: readonly string[];
    experience: readonly string[];
    education: readonly string[];
    skills: readonly string[];
    languages: readonly string[];
    projects: readonly string[];
    certifications: readonly string[];
  };
  actionVerbPrefixes: readonly string[];
  cliches: readonly string[];
  privacy: {
    maritalStatusTerms: readonly string[];
    birthDateKeywords: readonly string[];
    ageKeywords: readonly string[];
    addressKeywords: readonly string[];
    idKeywords: readonly string[];
    nationalityKeywords: readonly string[];
  };
  months: readonly string[];
  presentTerms: readonly string[];
}
