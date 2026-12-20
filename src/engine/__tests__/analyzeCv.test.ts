import { describe, expect, it } from 'vitest';
import { analyzeCv } from '../analyzeCv';
import { OFFICIAL_SOURCES } from '../../data/sources';

const validSourceIds = new Set(OFFICIAL_SOURCES.map((source) => source.id));

describe('analyzeCv (Capa 1 determinista)', () => {
  it('valora positivamente un CV sólido, sin datos sensibles y con logros cuantificados', () => {
    const strongCv = `
Ana Martínez López
Madrid, España | ana.martinez@ejemplo.com | +34 600 123 456
linkedin.com/in/anamartinez

Perfil profesional
Desarrolladora de software orientada a calidad, accesibilidad y rendimiento web.

Experiencia profesional
Ingeniera Frontend — Empresa Ejemplo (2022 – Actualidad)
• Desarrollé la arquitectura de diseño reduciendo el tiempo de carga en un 38%.
• Coordiné un equipo de 4 personas en la migración a TypeScript.
• Automaticé pruebas de integración ahorrando 12 horas semanales al equipo.

Formación académica
Grado en Ingeniería Informática — Universidad Politécnica (2018 – 2022)

Competencias
TypeScript, React, Astro, SCSS, accesibilidad web, testing automatizado.

Idiomas
Español (nativo), Inglés (C1).
`;

    const report = analyzeCv({
      text: strongCv,
      sourceType: 'text',
      locale: 'es',
    });

    expect(report.overallScore).toBeGreaterThanOrEqual(85);
    expect(report.counts.critical).toBe(0);
    expect(report.metrics.detectedSections).toContain('Experiencia');
    expect(report.metrics.detectedSections).toContain('Formación');
    expect(report.metrics.detectedSections).toContain('Competencias');
    expect(report.metrics.quantifiedBulletCount).toBeGreaterThanOrEqual(3);

    for (const finding of report.findings) {
      expect(finding.sourceIds.length).toBeGreaterThan(0);
      for (const sourceId of finding.sourceIds) {
        expect(validSourceIds.has(sourceId)).toBe(true);
      }
    }
  });

  it('detecta datos sensibles (AEPD) y los enmascara sin exponer el DNI completo', () => {
    const riskyCv = `
Carlos Pérez
DNI: 12345678Z
Fecha de nacimiento: 14/05/1990
Estado civil: Soltero
Calle Mayor 12, 3º B, CP 28013
carlos_pro_999999@correo.es

Soy una persona proactiva, dinámica, con don de gentes y trabajo en equipo.
2024 – 2021 Proyecto anterior.
`;

    const report = analyzeCv({
      text: riskyCv,
      sourceType: 'text',
      locale: 'es',
    });

    const idFinding = report.findings.find((f) => f.id === 'privacy-id-document');
    expect(idFinding).toBeDefined();
    expect(idFinding?.severity).toBe('critical');
    expect(idFinding?.evidence?.[0]).not.toContain('12345678Z');
    expect(idFinding?.evidence?.[0]).toContain('78Z');

    expect(report.findings.some((f) => f.id === 'privacy-age-birthdate')).toBe(true);
    expect(report.findings.some((f) => f.id === 'privacy-marital-nationality')).toBe(true);
    expect(report.findings.some((f) => f.id === 'privacy-full-address')).toBe(true);
    expect(report.findings.some((f) => f.id === 'structure-inverted-dates')).toBe(true);
    expect(report.counts.critical).toBeGreaterThanOrEqual(2);
    expect(report.overallScore).toBeLessThan(60);
  });

  it('alerta de forma crítica si el PDF parece escaneado', () => {
    const report = analyzeCv({
      text: 'CV',
      sourceType: 'pdf',
      fileName: 'cv-escaneado.pdf',
      pageCount: 1,
      likelyScanned: true,
      locale: 'es',
    });

    const scanned = report.findings.find((f) => f.id === 'ats-scanned-pdf');
    expect(scanned).toBeDefined();
    expect(scanned?.severity).toBe('critical');
  });
});
