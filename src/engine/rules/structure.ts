import type { CvDictionary, CvDocument, RuleFinding } from '../types';
import { maskEmail, normalizeText, splitNonEmptyLines } from './helpers';

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE =
  /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3}[\s.-]?\d{2,3}[\s.-]?\d{2,4}/g;
const LINKEDIN_OR_PORTFOLIO_RE =
  /(?:linkedin\.com\/in\/|github\.com\/|gitlab\.com\/|behance\.net\/|dribbble\.com\/|portfolio|portafolio)/i;
const DATE_RANGE_RE = /\b(19\d{2}|20\d{2})\s*(?:[-–—]|a|al|hasta)\s*(19\d{2}|20\d{2})\b/g;

function detectSection(lines: string[], candidates: readonly string[]): boolean {
  const normalizedCandidates = candidates.map((c) => normalizeText(c));
  return lines.some((line) => {
    const clean = normalizeText(line)
      .replace(/[:\-–—•|]+$/g, '')
      .trim();
    if (clean.length === 0 || clean.length > 48) return false;
    return normalizedCandidates.some(
      (candidate) => clean === candidate || clean.startsWith(`${candidate} `)
    );
  });
}

function isLikelyUnprofessionalEmail(email: string): boolean {
  const local = email.split('@')[0]?.toLowerCase() ?? '';
  const informalPatterns = [
    /(?:^|[._-])(?:pro|gamer|lol|xd|sex|hot|cute|bebe|bb|princesa|chulo|lok[oa]|fiera)(?:$|[._-])/,
    /\d{5,}/,
  ];
  return informalPatterns.some((pattern) => pattern.test(local));
}

export function runStructureRules(
  doc: CvDocument,
  dictionary: CvDictionary
): { score: number; findings: RuleFinding[]; detectedSections: string[] } {
  const findings: RuleFinding[] = [];
  const lines = splitNonEmptyLines(doc.text);
  let penalty = 0;

  const detectedSections: string[] = [];
  const hasProfile = detectSection(lines, dictionary.sections.profile);
  const hasExperience = detectSection(lines, dictionary.sections.experience);
  const hasEducation = detectSection(lines, dictionary.sections.education);
  const hasSkills = detectSection(lines, dictionary.sections.skills);
  const hasLanguages = detectSection(lines, dictionary.sections.languages);
  const hasProjects = detectSection(lines, dictionary.sections.projects);
  const hasCertifications = detectSection(lines, dictionary.sections.certifications);

  if (hasProfile) detectedSections.push('Perfil / Resumen');
  if (hasExperience) detectedSections.push('Experiencia');
  if (hasEducation) detectedSections.push('Formación');
  if (hasSkills) detectedSections.push('Competencias');
  if (hasLanguages) detectedSections.push('Idiomas');
  if (hasProjects) detectedSections.push('Proyectos');
  if (hasCertifications) detectedSections.push('Certificaciones');

  // 1. Secciones esenciales (Europass + SEPE)
  const missingCore: string[] = [];
  if (!hasExperience) missingCore.push('Experiencia');
  if (!hasEducation) missingCore.push('Formación');
  if (!hasSkills) missingCore.push('Competencias');

  if (missingCore.length > 0) {
    const sectionPenalty = missingCore.length * 14;
    penalty += sectionPenalty;
    findings.push({
      id: 'structure-missing-core-sections',
      dimension: 'structure',
      severity: missingCore.length >= 2 ? 'critical' : 'recommended',
      pointsLost: sectionPenalty,
      title: `Faltan encabezados estándar: ${missingCore.join(', ')}`,
      detail:
        'Las guías oficiales recomiendan títulos claros y reconocibles para facilitar la lectura rápida de quien recluta y de los sistemas ATS.',
      recommendation:
        'Usa encabezados directos como «Experiencia profesional», «Formación académica» y «Competencias» sin metáforas creativas.',
      sourceIds: ['europass-cv', 'sepe-orientacion'],
    });
  } else {
    findings.push({
      id: 'structure-core-sections-ok',
      dimension: 'structure',
      severity: 'good',
      title: 'Secciones principales bien identificadas',
      detail: `Se detectaron los bloques clave del currículum (${detectedSections.join(', ')}).`,
      recommendation: 'Conserva el orden cronológico inverso dentro de experiencia y formación.',
      sourceIds: ['europass-cv', 'sepe-orientacion'],
    });
  }

  // 2. Perfil / Resumen profesional
  if (!hasProfile) {
    penalty += 6;
    findings.push({
      id: 'structure-missing-profile',
      dimension: 'structure',
      severity: 'recommended',
      pointsLost: 6,
      title: 'No se detecta un breve resumen o perfil profesional',
      detail:
        'Un párrafo breve al inicio ayuda a situar tu especialización, experiencia principal y el tipo de puesto que buscas.',
      recommendation:
        'Añade un bloque «Perfil profesional» de 2–3 líneas adaptado a la oferta concreta.',
      sourceIds: ['europass-cv', 'crue-coie'],
    });
  }

  // 3. Idiomas
  if (!hasLanguages) {
    penalty += 4;
    findings.push({
      id: 'structure-missing-languages',
      dimension: 'structure',
      severity: 'recommended',
      pointsLost: 4,
      title: 'No se detecta apartado de idiomas',
      detail:
        'En el entorno laboral español y europeo suele resultar útil indicar los idiomas y su nivel según el marco común (MCER: A1–C2).',
      recommendation:
        'Incluye una sección «Idiomas» con tu lengua materna y nivel real acreditado o estimado en escala MCER.',
      sourceIds: ['europass-cv', 'eures-living-working'],
    });
  }

  // 4. Correo electrónico
  const emails = doc.text.match(EMAIL_RE) ?? [];
  if (emails.length === 0) {
    penalty += 20;
    findings.push({
      id: 'structure-missing-email',
      dimension: 'structure',
      severity: 'critical',
      pointsLost: 20,
      title: 'No se encuentra un correo electrónico de contacto',
      detail: 'Sin un email visible y correctamente escrito se dificulta el contacto rápido.',
      recommendation: 'Añade un correo electrónico profesional en la cabecera del currículum.',
      sourceIds: ['europass-cv', 'sepe-orientacion'],
    });
  } else if (emails.some((email) => isLikelyUnprofessionalEmail(email))) {
    penalty += 8;
    findings.push({
      id: 'structure-informal-email',
      dimension: 'structure',
      severity: 'recommended',
      pointsLost: 8,
      title: 'Revisa el formato de tu correo electrónico',
      detail:
        'La dirección detectada podría percibirse como informal en procesos de selección profesionales.',
      recommendation:
        'Utiliza preferiblemente una combinación sencilla de nombre y apellido (ej. nombre.apellido@proveedor.com).',
      evidence: emails.slice(0, 1).map((email) => maskEmail(email)),
      sourceIds: ['sepe-orientacion', 'crue-coie'],
    });
  } else {
    const primaryEmail = emails[0];
    findings.push({
      id: 'structure-email-ok',
      dimension: 'structure',
      severity: 'good',
      title: 'Correo electrónico de contacto presente',
      detail: 'Se ha localizado una dirección de email válida y con aspecto profesional.',
      recommendation: 'Comprueba que sea una cuenta que revises con frecuencia.',
      evidence: primaryEmail ? [maskEmail(primaryEmail)] : undefined,
      sourceIds: ['sepe-orientacion'],
    });
  }

  // 5. Teléfono
  const rawPhones = doc.text.match(PHONE_RE) ?? [];
  const validPhones = rawPhones.filter((candidate) => {
    const digits = candidate.replace(/\D/g, '');
    return digits.length >= 9 && digits.length <= 15;
  });

  if (validPhones.length === 0) {
    penalty += 12;
    findings.push({
      id: 'structure-missing-phone',
      dimension: 'structure',
      severity: 'recommended',
      pointsLost: 12,
      title: 'No se detecta teléfono de contacto',
      detail:
        'Muchas empresas en España contactan inicialmente por teléfono para concertar entrevistas.',
      recommendation:
        'Añade tu número de teléfono en la cabecera (con prefijo +34 si aplicas fuera de España).',
      sourceIds: ['europass-cv', 'eures-living-working'],
    });
  }

  // 6. LinkedIn / portfolio (recomendado)
  if (!LINKEDIN_OR_PORTFOLIO_RE.test(doc.text)) {
    penalty += 4;
    findings.push({
      id: 'structure-missing-profile-link',
      dimension: 'structure',
      severity: 'recommended',
      pointsLost: 4,
      title: 'Sin enlace a LinkedIn, GitHub o portfolio',
      detail:
        'Aportar un enlace profesional permite ampliar información relevante sin recargar la extensión del documento.',
      recommendation:
        'Si tienes un perfil actualizado o muestras de trabajo, añade la URL limpia en la cabecera.',
      sourceIds: ['europass-cv', 'crue-coie'],
    });
  }

  // 7. Coherencia básica de rangos de fechas
  const invertedRanges: string[] = [];
  for (const match of doc.text.matchAll(DATE_RANGE_RE)) {
    const startYear = Number(match[1]);
    const endYear = Number(match[2]);
    if (startYear > endYear) {
      invertedRanges.push(`${startYear}–${endYear}`);
    }
  }

  if (invertedRanges.length > 0) {
    penalty += 12;
    findings.push({
      id: 'structure-inverted-dates',
      dimension: 'structure',
      severity: 'critical',
      pointsLost: 12,
      title: 'Se detectan rangos de fechas invertidos',
      detail: 'Hay periodos donde el año de inicio es posterior al año de finalización.',
      recommendation:
        'Revisa tus fechas para mantener coherencia cronológica (ej. «2022 – 2025» o «03/2023 – Actualidad»).',
      evidence: invertedRanges.slice(0, 3),
      sourceIds: ['europass-cv', 'sepe-orientacion'],
    });
  }

  return {
    score: Math.max(0, 100 - penalty),
    findings,
    detectedSections,
  };
}
