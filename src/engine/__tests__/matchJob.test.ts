import { describe, expect, it } from 'vitest';
import {
  calibrateSemanticScore,
  cosineSimilarity,
  matchJobWithEsco,
} from '../matching/matchJob';

describe('matchJob (Fase 2 — ESCO y similitud semántica)', () => {
  it('detecta coincidencias y competencias ausentes de la oferta según ESCO', () => {
    const cv = `
Desarrolladora frontend con experiencia en Astro, React, TypeScript, SCSS y Git.
Idiomas: Español nativo, Inglés C1.
`;
    const job = `
Buscamos perfil frontend con React, TypeScript, SCSS, Docker y Kubernetes.
Se valora nivel alto de inglés y experiencia en pruebas con Playwright.
`;

    const result = matchJobWithEsco(cv, job, 'es');

    expect(result.escoMatched).toContain('React');
    expect(result.escoMatched).toContain('TypeScript');
    expect(result.escoMatched).toContain('SCSS / Sass');
    expect(result.escoMatched).toContain('Inglés');
    expect(result.escoMissing).toContain('Docker / contenedores');
    expect(result.escoMissing).toContain('Kubernetes');
    expect(result.escoMissing).toContain('Testing automatizado');
    expect(result.escoScore).toBeGreaterThan(40);
    expect(result.escoScore).toBeLessThan(80);
  });

  it('distingue WordPress de WooCommerce sin dar falsos positivos', () => {
    const cv = 'Desarrollador web con experiencia en WordPress, PHP y SCSS.';
    const job = 'Se requiere experiencia en WordPress, WooCommerce y Laravel.';
    const result = matchJobWithEsco(cv, job, 'es');

    expect(result.escoMatched).toContain('WordPress');
    expect(result.escoMissing).toContain('WooCommerce');
    expect(result.escoMissing).toContain('Laravel');
  });

  it('calcula similitud coseno y la calibra de forma prudente a escala 0-100', () => {
    expect(cosineSimilarity([1, 0, 0], [1, 0, 0])).toBeCloseTo(1, 5);
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 5);
    expect(calibrateSemanticScore(0.97)).toBe(100);
    expect(calibrateSemanticScore(0.35)).toBe(0);
    expect(calibrateSemanticScore(0.83)).toBeLessThan(85);
    expect(calibrateSemanticScore(0.83)).toBeGreaterThan(70);
  });
});
