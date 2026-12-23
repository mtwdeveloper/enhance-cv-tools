import type { CvDictionary, CvDocument, RuleFinding } from '../types'
import { maskIdDocument, normalizeText } from './helpers'

const DNI_RE = /\b\d{8}[-\s]?[A-HJ-NP-TV-Z]\b/gi
const NIE_RE = /\b[XYZ][-\s]?\d{7}[-\s]?[A-HJ-NP-TV-Z]\b/gi
const BIRTH_DATE_VALUE_RE =
  /(?:fecha\s+de\s+nacimiento|f\.?\s*nac(?:imiento)?|nacido\s+el|nacida\s+el)\s*:?\s*\d{1,2}[/\-.]\d{1,2}[/\-.]\d{2,4}/i
const EXPLICIT_AGE_RE = /\bedad\s*:?\s*\d{2}(?:\s*años)?\b/i
const SELF_AGE_RE = /\btengo\s+\d{2}\s*años\b/i
const PLAIN_AGE_RE = /\b(\d{2})\s*años\b/gi
const EXPERIENCE_BEFORE_RE =
  /(?:mas\s+de|más\s+de|menos\s+de|ultimos|últimos|primeros|casi|unos|aprox\.?|\+|hace)\s*$/i
const EXPERIENCE_AFTER_RE =
  /^\s*(?:de\s+experiencia|de\s+trayectoria|de\s+carrera|en\s+el\s+sector|en\s+|trabajando|como\s+|dirigiendo|desarrollando|liderando|gestionando|colaborando|ejerciendo|dedicado|dedicada)/i

/**
 * Elimina texto entre comillas («...», “...”, "...") para evitar falsos positivos
 * en títulos de publicaciones, obras o proyectos (p. ej. "Eivissa Jazz. 25 años").
 */
function stripQuotedSegments(text: string): string {
  return text.replace(/«[^»]{1,120}»|“[^”]{1,120}”|"[^"\n]{1,120}"/g, ' ')
}

function findAgeEvidence(text: string): string[] {
  const unquoted = stripQuotedSegments(text)
  const matches: string[] = []

  const explicitMatch = unquoted.match(EXPLICIT_AGE_RE)
  if (explicitMatch) matches.push(explicitMatch[0].trim())

  const selfMatch = unquoted.match(SELF_AGE_RE)
  if (selfMatch) matches.push(selfMatch[0].trim())

  let plainMatch: RegExpExecArray | null
  PLAIN_AGE_RE.lastIndex = 0
  while ((plainMatch = PLAIN_AGE_RE.exec(unquoted)) !== null) {
    const start = plainMatch.index
    const end = start + plainMatch[0].length
    const before = unquoted.slice(Math.max(0, start - 20), start)
    const after = unquoted.slice(end, end + 30)
    if (!EXPERIENCE_BEFORE_RE.test(before) && !EXPERIENCE_AFTER_RE.test(after)) {
      matches.push(plainMatch[0].trim())
    }
  }

  return Array.from(new Set(matches)).slice(0, 2)
}

export function runPrivacyRules(
  doc: CvDocument,
  dictionary: CvDictionary
): { score: number; findings: RuleFinding[] } {
  const findings: RuleFinding[] = []
  const normalized = normalizeText(doc.text)
  let penalty = 0

  // 1. DNI / NIE / NIF / Pasaporte (AEPD)
  const dniMatches = doc.text.match(DNI_RE) ?? []
  const nieMatches = doc.text.match(NIE_RE) ?? []
  const allIdMatches = [...dniMatches, ...nieMatches]
  const hasIdKeyword = dictionary.privacy.idKeywords.some((kw) =>
    new RegExp(`\\b${kw.replace(/\./g, '\\.')}\\b`, 'i').test(normalized)
  )

  if (allIdMatches.length > 0 || hasIdKeyword) {
    penalty += 35
    findings.push({
      id: 'privacy-id-document',
      dimension: 'privacy',
      severity: 'critical',
      pointsLost: 35,
      title: 'Incluyes un documento de identidad (DNI/NIE o similar)',
      detail:
        'Se han detectado indicios de un número de identificación personal en el currículum. En fases iniciales de selección no es necesario aportarlo.',
      recommendation:
        'Elimina el DNI/NIE, NIF o número de pasaporte de tu CV. Solo se solicita en la fase de contratación formal.',
      evidence:
        allIdMatches.length > 0
          ? allIdMatches.slice(0, 2).map((item) => maskIdDocument(item))
          : undefined,
      sourceIds: ['aepd-rgpd-cv', 'europass-cv'],
    })
  }

  // 2. Fecha de nacimiento o edad (AEPD + Instituto de las Mujeres)
  const birthDateMatch = doc.text.match(BIRTH_DATE_VALUE_RE)
  const birthDateKeyword = dictionary.privacy.birthDateKeywords.find((kw) =>
    normalized.includes(normalizeText(kw))
  )
  const ageEvidence = findAgeEvidence(doc.text)
  const ageKeyword = dictionary.privacy.ageKeywords.find((kw) =>
    new RegExp(`\\b${normalizeText(kw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(
      normalized
    )
  )

  const hasBirthDate = Boolean(birthDateMatch || birthDateKeyword)
  const hasAge = ageEvidence.length > 0 || Boolean(ageKeyword)

  if (hasBirthDate || hasAge) {
    const evidence: string[] = []
    if (birthDateMatch) evidence.push(birthDateMatch[0].trim())
    else if (birthDateKeyword) evidence.push(birthDateKeyword)
    for (const item of ageEvidence) evidence.push(item)
    if (ageEvidence.length === 0 && ageKeyword) evidence.push(ageKeyword)

    penalty += 20
    findings.push({
      id: 'privacy-age-birthdate',
      dimension: 'privacy',
      severity: 'recommended',
      pointsLost: 20,
      title: 'Fecha de nacimiento o edad innecesaria',
      detail:
        'Mostrar la edad o la fecha de nacimiento no aporta valor competencial y puede facilitar sesgos de edad en la preselección.',
      recommendation:
        'Retira la edad y la fecha de nacimiento salvo que una convocatoria pública o requisito legal lo exija expresamente.',
      evidence: evidence.slice(0, 3),
      sourceIds: ['aepd-rgpd-cv', 'instituto-mujeres-cv-ciego'],
    })
  }

  // 3. Estado civil o nacionalidad explícita (Inst. Mujeres + Europass)
  const maritalFound = dictionary.privacy.maritalStatusTerms.filter((term) =>
    new RegExp(`\\b${normalizeText(term)}\\b`, 'i').test(normalized)
  )
  const hasNationality = dictionary.privacy.nationalityKeywords.some((kw) =>
    normalized.includes(normalizeText(kw))
  )

  if (maritalFound.length > 0 || hasNationality) {
    penalty += 15
    findings.push({
      id: 'privacy-marital-nationality',
      dimension: 'privacy',
      severity: 'recommended',
      pointsLost: 15,
      title: 'Datos personales prescindibles (estado civil o nacionalidad)',
      detail:
        'Se detectaron términos relativos a estado civil o nacionalidad que no resultan necesarios para evaluar tu encaje profesional.',
      recommendation:
        'Elimina estos datos para reducir exposición personal y centrar la atención en tus competencias y experiencia.',
      sourceIds: ['aepd-rgpd-cv', 'instituto-mujeres-cv-ciego', 'europass-cv'],
    })
  }

  // 4. Dirección postal exacta (AEPD)
  const hasPostalAddress =
    dictionary.privacy.addressKeywords.some((kw) => normalized.includes(normalizeText(kw))) ||
    /\b(?:cp|c\.p\.)\s*\d{5}\b/i.test(doc.text)

  if (hasPostalAddress) {
    penalty += 12
    findings.push({
      id: 'privacy-full-address',
      dimension: 'privacy',
      severity: 'recommended',
      pointsLost: 12,
      title: 'Posible dirección postal completa',
      detail:
        'Incluir calle, número, piso o código postal expone tu ubicación exacta sin necesidad en un proceso de selección.',
      recommendation:
        'Sustituye la dirección completa únicamente por ciudad y provincia (o país si aplicas en remoto o en el extranjero).',
      sourceIds: ['aepd-rgpd-cv'],
    })
  }

  // Mensaje positivo si no hay alertas de privacidad
  if (findings.length === 0) {
    findings.push({
      id: 'privacy-clean',
      dimension: 'privacy',
      severity: 'good',
      title: 'Buena minimización de datos personales',
      detail:
        'No se detectan DNI/NIE, estado civil, fecha de nacimiento ni dirección postal exacta innecesaria.',
      recommendation:
        'Mantén este criterio de privacidad cuando adaptes el currículum a nuevas ofertas.',
      sourceIds: ['aepd-rgpd-cv', 'instituto-mujeres-cv-ciego'],
    })
  }

  return {
    score: Math.max(0, 100 - penalty),
    findings,
  }
}
