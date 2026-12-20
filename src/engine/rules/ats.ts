import type { CvDocument, RuleFinding } from '../types';
import { splitNonEmptyLines } from './helpers';

const UNUSUAL_SYMBOLS_RE = /[★☆✓✔✕✖✗✘◆◇▶►●■□▪▫➤➜→←↑↓♦♠♣♥♡✨🚀🔥💡🎯📌⭐]+/gu;
const BROKEN_URL_RE = /\b(?:https?:\/\/[^\s]*\s+[^\s]+|www\.[a-z0-9-]+\s*\.\s*[a-z]{2,})/gi;

export function runAtsRules(doc: CvDocument): { score: number; findings: RuleFinding[] } {
  const findings: RuleFinding[] = [];
  const lines = splitNonEmptyLines(doc.text);
  let penalty = 0;

  // 1. PDF escaneado / sin capa de texto
  if (doc.likelyScanned) {
    penalty += 75;
    findings.push({
      id: 'ats-scanned-pdf',
      dimension: 'ats',
      severity: 'critical',
      pointsLost: 75,
      title: 'El PDF parece escaneado o no contiene texto seleccionable',
      detail:
        'Apenas se ha podido extraer texto real. Muchos sistemas ATS y lectores de pantalla no pueden leer currículums exportados como imagen.',
      recommendation:
        'Exporta tu CV directamente desde tu editor (LibreOffice, Word, Google Docs o LaTeX) como PDF con texto seleccionable, o pega el texto para analizarlo.',
      sourceIds: ['europass-cv', 'eures-living-working'],
    });
    return { score: Math.max(0, 100 - penalty), findings };
  }

  // 2. Diseño en múltiples columnas
  if (doc.multiColumnDetected) {
    penalty += 15;
    findings.push({
      id: 'ats-multi-column',
      dimension: 'ats',
      severity: 'recommended',
      pointsLost: 15,
      title: 'Posible maquetación en varias columnas detectada',
      detail:
        'Hemos reconstruido el orden de lectura por coordenadas, pero algunos ATS antiguos pueden mezclar líneas de columnas distintas.',
      recommendation:
        'Revisa la vista previa «Así ve tu CV un sistema ATS» en este informe. Si alguna frase aparece mezclada, simplifica el diseño a una sola columna.',
      sourceIds: ['europass-cv', 'cipd-recruitment'],
    });
  }

  // 3. Párrafos demasiado densos
  const longLines = lines.filter((line) => line.length > 340);
  if (longLines.length > 0) {
    penalty += 10;
    findings.push({
      id: 'ats-dense-paragraphs',
      dimension: 'ats',
      severity: 'recommended',
      pointsLost: 10,
      title: `Se detectan ${longLines.length} bloques de texto muy largos`,
      detail:
        'Los párrafos extensos dificultan la lectura rápida de quien recluta y oscurecen tus logros principales.',
      recommendation: 'Divide los bloques largos en frases de 1–2 líneas o en viñetas concisas.',
      sourceIds: ['europass-cv', 'harvard-ocs'],
    });
  }

  // 4. Exceso de emojis o símbolos decorativos
  const symbolMatches = doc.text.match(UNUSUAL_SYMBOLS_RE) ?? [];
  if (symbolMatches.length >= 4) {
    penalty += 12;
    findings.push({
      id: 'ats-decorative-symbols',
      dimension: 'ats',
      severity: 'recommended',
      pointsLost: 12,
      title: 'Exceso de símbolos decorativos o emojis',
      detail:
        'Los iconos, estrellas o barras de progreso en texto pueden transformarse en caracteres extraños al ser procesados por un ATS.',
      recommendation:
        'Usa viñetas estándar (• o -) y describe tu nivel de idiomas o habilidades con texto claro (ej. «Inglés C1»).',
      sourceIds: ['eures-living-working', 'cipd-recruitment'],
    });
  }

  // 5. Enlaces rotos o con espacios accidentales
  const brokenUrls = doc.text.match(BROKEN_URL_RE) ?? [];
  if (brokenUrls.length > 0) {
    penalty += 8;
    findings.push({
      id: 'ats-broken-url',
      dimension: 'ats',
      severity: 'recommended',
      pointsLost: 8,
      title: 'Posible enlace mal formateado',
      detail: 'Se ha detectado una URL que podría contener espacios o cortes de línea.',
      recommendation: 'Verifica que tus enlaces sean clicables y no se partan entre dos líneas.',
      sourceIds: ['europass-cv'],
    });
  }

  if (findings.length === 0) {
    findings.push({
      id: 'ats-readable-ok',
      dimension: 'ats',
      severity: 'good',
      title: 'Buena legibilidad técnica para ATS',
      detail:
        'El texto se extrae de forma limpia, sin exceso de símbolos decorativos ni bloques excesivamente densos.',
      recommendation:
        'Mantén una estructura simple y comprueba el resultado al exportar futuras versiones.',
      sourceIds: ['europass-cv', 'cipd-recruitment'],
    });
  }

  return {
    score: Math.max(0, 100 - penalty),
    findings,
  };
}
