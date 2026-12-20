import type { CvDictionary, CvDocument, RuleFinding } from '../types';
import { countWords, extractBulletLines, normalizeText, splitNonEmptyLines } from './helpers';

const QUANTIFIED_METRIC_RE =
  /(?:\b\d+(?:[.,]\d+)?\s*(?:%|€|\$)(?=$|[\s.,;:!?)])|\b\d+(?:[.,]\d+)?\s*(?:k|m|millones?|usuarios?|clientes?|proyectos?|personas?|equipos?|horas?|dias?|días?|semanas?|meses?|ventas?|leads?|tickets?|repos?|cursos?|alumnos?)\b|(?:€|\$)\s*\d+)/i;

function startsWithActionVerb(bullet: string, dictionary: CvDictionary): boolean {
  const firstWord =
    normalizeText(bullet)
      .split(' ')[0]
      ?.replace(/[^a-zñ]/g, '') ?? '';
  if (firstWord.length < 4) return false;
  return dictionary.actionVerbPrefixes.some((prefix) =>
    firstWord.startsWith(normalizeText(prefix))
  );
}

export function runImpactRules(
  doc: CvDocument,
  dictionary: CvDictionary
): {
  score: number;
  findings: RuleFinding[];
  metrics: {
    wordCount: number;
    lineCount: number;
    bulletCount: number;
    actionVerbCount: number;
    quantifiedBulletCount: number;
    clicheCount: number;
    estimatedPages: number;
  };
} {
  const findings: RuleFinding[] = [];
  const lines = splitNonEmptyLines(doc.text);
  const bullets = extractBulletLines(lines);
  const wordCount = countWords(doc.text);
  const estimatedPages = doc.pageCount ?? Math.max(1, Math.round((wordCount / 450) * 10) / 10);
  const normalizedDoc = normalizeText(doc.text);
  let penalty = 0;

  // 1. Extensión del documento (Europass / SEPE / Harvard OCS)
  if (wordCount < 150) {
    penalty += 22;
    findings.push({
      id: 'impact-too-short',
      dimension: 'impact',
      severity: 'recommended',
      pointsLost: 22,
      title: `Contenido muy breve (${wordCount} palabras)`,
      detail:
        'Un currículum con tan pocas palabras suele quedarse corto al explicar responsabilidades, competencias y resultados.',
      recommendation:
        'Amplía tus experiencias más relevantes con 2–4 puntos concretos por puesto y destaca tus competencias clave.',
      sourceIds: ['europass-cv', 'harvard-ocs'],
    });
  } else if (wordCount > 1150 || (doc.pageCount !== undefined && doc.pageCount > 2)) {
    penalty += 15;
    findings.push({
      id: 'impact-too-long',
      dimension: 'impact',
      severity: 'recommended',
      pointsLost: 15,
      title: 'Extensión por encima de lo habitual',
      detail: `Se detectan ${wordCount} palabras${doc.pageCount ? ` en ${doc.pageCount} páginas` : ''}. Para la mayoría de perfiles se recomienda sintetizar en 1 o 2 páginas.`,
      recommendation:
        'Prioriza la experiencia relevante de los últimos 10 años y resume o agrupa puestos antiguos o muy breves.',
      sourceIds: ['europass-cv', 'sepe-orientacion', 'harvard-ocs'],
    });
  } else {
    findings.push({
      id: 'impact-length-ok',
      dimension: 'impact',
      severity: 'good',
      title: `Extensión equilibrada (${wordCount} palabras)`,
      detail:
        'El volumen de texto se mantiene dentro del rango habitual recomendado (1–2 páginas).',
      recommendation: 'Asegúrate de reservar el tercio superior para tu información más relevante.',
      sourceIds: ['europass-cv', 'sepe-orientacion'],
    });
  }

  // 2. Verbos de acción al inicio de viñetas (Harvard OCS / COIE)
  const actionVerbCount = bullets.filter((bullet) =>
    startsWithActionVerb(bullet, dictionary)
  ).length;
  if (bullets.length === 0) {
    penalty += 14;
    findings.push({
      id: 'impact-no-bullets',
      dimension: 'impact',
      severity: 'recommended',
      pointsLost: 14,
      title: 'No se detectan viñetas en las descripciones',
      detail:
        'El uso de viñetas breves facilita que quien selecciona identifique en segundos tus funciones y logros.',
      recommendation:
        'Estructura cada puesto con 3–5 viñetas claras iniciadas con un verbo de acción.',
      sourceIds: ['harvard-ocs', 'crue-coie'],
    });
  } else {
    const verbRatio = actionVerbCount / bullets.length;
    if (verbRatio < 0.45) {
      penalty += 16;
      findings.push({
        id: 'impact-low-action-verbs',
        dimension: 'impact',
        severity: 'recommended',
        pointsLost: 16,
        title: `Pocos verbos de acción al inicio (${actionVerbCount} de ${bullets.length} viñetas)`,
        detail:
          'Empezar viñetas con expresiones pasivas («Encargado de…», «Responsable de…») resta claridad sobre tu aportación directa.',
        recommendation:
          'Comienza cada punto con un verbo concreto: «Desarrollé», «Coordiné», «Reduje», «Implementé», «Analicé».',
        sourceIds: ['harvard-ocs', 'crue-coie'],
      });
    } else {
      findings.push({
        id: 'impact-action-verbs-ok',
        dimension: 'impact',
        severity: 'good',
        title: `Buen uso de verbos de acción (${actionVerbCount}/${bullets.length} viñetas)`,
        detail: 'La mayoría de tus viñetas arrancan describiendo acciones concretas.',
        recommendation:
          'Mantén consistencia en el tiempo verbal (pasado para puestos anteriores, presente para el actual).',
        sourceIds: ['harvard-ocs'],
      });
    }
  }

  // 3. Logros cuantificados (Harvard OCS / CIPD)
  const quantifiedBulletCount = bullets.filter((bullet) =>
    QUANTIFIED_METRIC_RE.test(bullet)
  ).length;
  const textHasAnyMetrics = QUANTIFIED_METRIC_RE.test(doc.text);

  if (quantifiedBulletCount === 0 && !textHasAnyMetrics) {
    penalty += 22;
    findings.push({
      id: 'impact-no-metrics',
      dimension: 'impact',
      severity: 'recommended',
      pointsLost: 22,
      title: 'Sin resultados cuantificados detectados',
      detail:
        'Aportar cifras reales (porcentajes, presupuesto, volumen de usuarios, tiempos ahorrados) hace tu impacto mucho más verificable.',
      recommendation:
        'Añade al menos 2–3 logros medibles siguiendo el esquema: acción + contexto + resultado cuantificable.',
      sourceIds: ['harvard-ocs', 'cipd-recruitment'],
    });
  } else if (bullets.length >= 4 && quantifiedBulletCount / bullets.length < 0.25) {
    penalty += 10;
    findings.push({
      id: 'impact-few-metrics',
      dimension: 'impact',
      severity: 'recommended',
      pointsLost: 10,
      title: `Pocas viñetas con métricas (${quantifiedBulletCount} de ${bullets.length})`,
      detail:
        'Has incluido algunos datos medibles, pero todavía hay margen para cuantificar mejor tu trayectoria.',
      recommendation:
        'Revisa tus puestos más recientes y añade alcance (n.º de personas, clientes, entregas) o mejoras porcentuales reales.',
      sourceIds: ['harvard-ocs', 'cipd-recruitment'],
    });
  } else {
    findings.push({
      id: 'impact-metrics-ok',
      dimension: 'impact',
      severity: 'good',
      title: 'Inclusión de resultados medibles',
      detail: `Se detectan ${quantifiedBulletCount > 0 ? `${quantifiedBulletCount} viñetas` : 'referencias'} con indicadores cuantificables.`,
      recommendation:
        'Asegúrate de que cada cifra sea veraz y que puedas explicarla con detalle en la entrevista.',
      sourceIds: ['harvard-ocs', 'cipd-recruitment'],
    });
  }

  // 4. Clichés vacíos sin evidencia (CRUE / Harvard OCS / CIPD)
  const foundCliches = dictionary.cliches.filter((phrase) => {
    const clean = normalizeText(phrase);
    return new RegExp(`(?:^|[^a-zñ])${clean.replace(/\s+/g, '\\s+')}(?:$|[^a-zñ])`, 'i').test(
      normalizedDoc
    );
  });

  if (foundCliches.length >= 3) {
    penalty += 14;
    findings.push({
      id: 'impact-many-cliches',
      dimension: 'impact',
      severity: 'recommended',
      pointsLost: 14,
      title: `Exceso de adjetivos genéricos (${foundCliches.length} detectados)`,
      detail:
        'Términos muy repetidos en currículums no diferencian tu candidatura si no van acompañados de un hecho demostrable.',
      recommendation:
        'Sustituye etiquetas genéricas por ejemplos concretos de situaciones, proyectos o resultados reales.',
      evidence: foundCliches.slice(0, 5),
      sourceIds: ['harvard-ocs', 'cipd-recruitment', 'crue-coie'],
    });
  } else if (foundCliches.length > 0) {
    penalty += 5;
    findings.push({
      id: 'impact-some-cliches',
      dimension: 'impact',
      severity: 'recommended',
      pointsLost: 5,
      title: `Detectados ${foundCliches.length} términos genéricos`,
      detail:
        'Algunos adjetivos habituales pierden fuerza cuando se usan sin respaldo en una experiencia concreta.',
      recommendation:
        'Valora sustituirlos por evidencia verificable (por ejemplo, cómo coordinaste un equipo o resolviste un problema).',
      evidence: foundCliches,
      sourceIds: ['harvard-ocs', 'crue-coie'],
    });
  }

  return {
    score: Math.max(0, 100 - penalty),
    findings,
    metrics: {
      wordCount,
      lineCount: lines.length,
      bulletCount: bullets.length,
      actionVerbCount,
      quantifiedBulletCount,
      clicheCount: foundCliches.length,
      estimatedPages,
    },
  };
}
