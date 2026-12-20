import type { SupportedLocale } from '../../config/site';
import { getEscoSkills, type EscoSkill } from '../../data/esco';
import { normalizeText } from '../rules/helpers';
import type { JobMatchResult } from '../types';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function skillMatchesText(normalizedText: string, skill: EscoSkill): boolean {
  return skill.aliases.some((alias) => {
    const normAlias = normalizeText(alias);
    if (!normAlias) return false;
    const escaped = escapeRegExp(normAlias).replace(/\s+/g, '\\s+');
    const pattern = new RegExp(`(?:^|[^a-z0-9ñ])${escaped}(?:$|[^a-z0-9ñ])`, 'i');
    return pattern.test(normalizedText);
  });
}

function generateMatchId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `offer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Matching determinista de competencias ESCO entre oferta de empleo y CV.
 * Se ejecuta en 0 ms y no requiere descargar ningún modelo de IA.
 */
export function matchJobWithEsco(
  cvText: string,
  jobDescription: string,
  locale: SupportedLocale,
  options?: { id?: string; jobTitle?: string }
): JobMatchResult {
  const skills = getEscoSkills(locale);
  const normalizedCv = normalizeText(cvText);
  const normalizedJob = normalizeText(jobDescription);

  const escoMatched: string[] = [];
  const escoMissing: string[] = [];

  for (const skill of skills) {
    if (!skillMatchesText(normalizedJob, skill)) continue;
    if (skillMatchesText(normalizedCv, skill)) {
      escoMatched.push(skill.label);
    } else {
      escoMissing.push(skill.label);
    }
  }

  const totalInJob = escoMatched.length + escoMissing.length;
  const escoScore =
    totalInJob === 0 ? 0 : Math.round((escoMatched.length / totalInJob) * 100);

  const cleanTitle = options?.jobTitle?.trim();

  return {
    id: options?.id ?? generateMatchId(),
    jobTitle: cleanTitle && cleanTitle.length > 0 ? cleanTitle.slice(0, 100) : undefined,
    jobDescription: jobDescription.trim(),
    escoMatched,
    escoMissing,
    escoScore,
    computedAt: new Date().toISOString(),
  };
}

/**
 * Similitud coseno entre dos vectores de embedding (de la misma longitud).
 */
export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  const length = Math.min(a.length, b.length);
  if (length === 0) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < length; i += 1) {
    const va = a[i];
    const vb = b[i];
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * Calibra el coseno bruto de paraphrase-multilingual-MiniLM-L12-v2 a una escala 0-100 prudente.
 * Los textos del mismo sector suelen dar cosenos de 0.70–0.88 aunque falten requisitos concretos,
 * por lo que evitar un techo demasiado bajo impide falsos «100%».
 */
export function calibrateSemanticScore(rawCosine: number): number {
  const min = 0.35;
  const max = 0.97;
  const normalized = (rawCosine - min) / (max - min);
  return Math.max(0, Math.min(100, Math.round(normalized * 100)));
}
