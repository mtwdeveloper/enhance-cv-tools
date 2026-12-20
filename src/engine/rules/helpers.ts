/**
 * Utilidades puras de normalización y enmascaramiento de PII para el motor de reglas.
 */

export function stripAccents(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function normalizeText(value: string): string {
  return stripAccents(value).toLowerCase().replace(/\s+/g, ' ').trim();
}

export function splitNonEmptyLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line) => line.length > 0);
}

export function countWords(text: string): number {
  const tokens = text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  return tokens ? tokens.length : 0;
}

const BULLET_PREFIX_RE = /^(?:[•●▪◦‣–—\-\*]|(?:\d{1,2}[.)]))\s+(.*)$/;

export function extractBulletLines(lines: string[]): string[] {
  const bullets: string[] = [];
  for (const line of lines) {
    const match = line.match(BULLET_PREFIX_RE);
    if (match && match[1].trim().length >= 8) {
      bullets.push(match[1].trim());
    }
  }
  return bullets;
}

export function maskIdDocument(value: string): string {
  const compact = value.replace(/[^a-zA-Z0-9]/g, '');
  if (compact.length <= 3) return '***';
  return `${'*'.repeat(Math.max(4, compact.length - 3))}${compact.slice(-3).toUpperCase()}`;
}

export function maskEmail(email: string): string {
  const atIndex = email.indexOf('@');
  if (atIndex <= 0) return '***@***';
  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);
  const visibleLocal = local.length > 2 ? `${local.slice(0, 2)}***` : `${local[0]}***`;
  return `${visibleLocal}@${domain}`;
}

export function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}
