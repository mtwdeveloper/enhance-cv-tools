import type { CvDictionary, CvDocument, RuleFinding } from '../types';
import { maskIdDocument, normalizeText } from './helpers';

const DNI_RE = /\b\d{8}[-\s]?[A-HJ-NP-TV-Z]\b/gi;
const NIE_RE = /\b[XYZ][-\s]?\d{7}[-\s]?[A-HJ-NP-TV-Z]\b/gi;
const BIRTH_DATE_VALUE_RE =
  /(?:fecha\s+de\s+nacimiento|f\.?\s*nac(?:imiento)?|nacido\s+el|nacida\s+el)\s*:?\s*\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}/i;
const AGE_VALUE_RE = /\b(?:\d{2}\s*años|edad\s*:?\s*\d{2})\b/i;

export function runPrivacyRules(
  doc: CvDocument,
  dictionary: CvDictionary
): { score: number; findings: RuleFinding[] } {
  const findings: RuleFinding[] = [];
  const normalized = normalizeText(doc.text);
  let penalty = 0;

  // 1. DNI / NIE / NIF / Pasaporte (AEPD)
  const dniMatches = doc.text.match(DNI_RE) ?? [];
  const nieMatches = doc.text.match(NIE_RE) ?? [];
  const allIdMatches = [...dniMatches, ...nieMatches];
  const hasIdKeyword = dictionary.privacy.idKeywords.some((kw) =>
    new RegExp(`\\b${kw.replace(/\./g, '\\.')}\\b`, 'i').test(normalized)
  );

  if (allIdMatches.length > 0 || hasIdKeyword) {
    penalty += 35;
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
    });
  }

  // 2. Fecha de nacimiento o edad (AEPD + Instituto de las Mujeres)
  const hasBirthDate =
    BIRTH_DATE_VALUE_RE.test(doc.text) ||
    dictionary.privacy.birthDateKeywords.some((kw) => normalized.includes(normalizeText(kw)));
  const hasAge =
    AGE_VALUE_RE.test(doc.text) ||
    dictionary.privacy.ageKeywords.some((kw) => normalized.includes(normalizeText(kw)));

  if (hasBirthDate || hasAge) {
    penalty += 20;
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
      sourceIds: ['aepd-rgpd-cv', 'instituto-mujeres-cv-ciego'],
    });
  }

  // 3. Estado civil o nacionalidad explícita (Inst. Mujeres + Europass)
  const maritalFound = dictionary.privacy.maritalStatusTerms.filter((term) =>
    new RegExp(`\\b${normalizeText(term)}\\b`, 'i').test(normalized)
  );
  const hasNationality = dictionary.privacy.nationalityKeywords.some((kw) =>
    normalized.includes(normalizeText(kw))
  );

  if (maritalFound.length > 0 || hasNationality) {
    penalty += 15;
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
    });
  }

  // 4. Dirección postal exacta (AEPD)
  const hasPostalAddress =
    dictionary.privacy.addressKeywords.some((kw) => normalized.includes(normalizeText(kw))) ||
    /\b(?:cp|c\.p\.)\s*\d{5}\b/i.test(doc.text);

  if (hasPostalAddress) {
    penalty += 12;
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
    });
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
    });
  }

  return {
    score: Math.max(0, 100 - penalty),
    findings,
  };
}
