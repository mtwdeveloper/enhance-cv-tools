import { describe, expect, it } from 'vitest'
import { analyzeCv, reevaluateReport } from '../analyzeCv'
import { OFFICIAL_SOURCES } from '../../data/sources'

const validSourceIds = new Set(OFFICIAL_SOURCES.map((source) => source.id))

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
`

    const report = analyzeCv({
      text: strongCv,
      sourceType: 'text',
      locale: 'es',
    })

    expect(report.overallScore).toBeGreaterThanOrEqual(85)
    expect(report.counts.critical).toBe(0)
    expect(report.metrics.detectedSections).toContain('Experiencia')
    expect(report.metrics.detectedSections).toContain('Formación')
    expect(report.metrics.detectedSections).toContain('Competencias')
    expect(report.metrics.quantifiedBulletCount).toBeGreaterThanOrEqual(3)

    for (const finding of report.findings) {
      expect(finding.sourceIds.length).toBeGreaterThan(0)
      for (const sourceId of finding.sourceIds) {
        expect(validSourceIds.has(sourceId)).toBe(true)
      }
    }
  })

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
`

    const report = analyzeCv({
      text: riskyCv,
      sourceType: 'text',
      locale: 'es',
    })

    const idFinding = report.findings.find((f) => f.id === 'privacy-id-document')
    expect(idFinding).toBeDefined()
    expect(idFinding?.severity).toBe('critical')
    expect(idFinding?.evidence?.[0]).not.toContain('12345678Z')
    expect(idFinding?.evidence?.[0]).toContain('78Z')

    expect(report.findings.some((f) => f.id === 'privacy-age-birthdate')).toBe(true)
    expect(report.findings.some((f) => f.id === 'privacy-marital-nationality')).toBe(true)
    expect(report.findings.some((f) => f.id === 'privacy-full-address')).toBe(true)
    expect(report.findings.some((f) => f.id === 'structure-inverted-dates')).toBe(true)
    expect(report.counts.critical).toBeGreaterThanOrEqual(2)
    expect(report.overallScore).toBeLessThan(60)
  })

  it('evita falsos positivos de edad en títulos entre comillas, experiencia o palabras terminadas en -edad', () => {
    const cvWithPublication = `
Marco Ejemplo
Ibiza, España | marco@ejemplo.com
Desarrollador con más de 10 años de experiencia y enfoque en calidad y propiedad intelectual.
12 años en el sector digital y una sociedad creativa.
Publicaciones: Autor de la publicación “Eivissa Jazz. 25 años”.
Experiencia profesional
• Lideré proyectos web mejorando el rendimiento un 30%.
Formación académica
Grado en Diseño Digital
Competencias
React, TypeScript, CSS
`
    const report = analyzeCv({
      text: cvWithPublication,
      sourceType: 'text',
      locale: 'es',
    })

    expect(report.findings.some((f) => f.id === 'privacy-age-birthdate')).toBe(false)
  })

  it('reevaluateReport conserva metadatos, ofertas y señales PDF al recalcular con reglas actuales', () => {
    const initial = analyzeCv({
      text: 'Marco Ejemplo\nmarco@ejemplo.com\nPublicaciones: Autor de la publicación “Eivissa Jazz. 25 años”.\nExperiencia profesional\nFormación académica\nCompetencias',
      sourceType: 'pdf',
      fileName: 'cv.pdf',
      pageCount: 2,
      multiColumnDetected: true,
      likelyScanned: false,
      locale: 'es',
    })

    const staleReport = {
      ...initial,
      label: 'Desarrollo Web',
      createdAt: '2026-12-01T10:00:00.000Z',
      jobMatches: [
        {
          id: 'match-1',
          jobTitle: 'Frontend Dev',
          jobDescription: 'React y TypeScript',
          escoMatched: ['React'],
          escoMissing: ['TypeScript'],
          escoScore: 50,
          computedAt: '2026-12-01T10:05:00.000Z',
        },
      ],
      findings: [
        ...initial.findings,
        {
          id: 'privacy-age-birthdate',
          dimension: 'privacy' as const,
          severity: 'recommended' as const,
          pointsLost: 20,
          title: 'Fecha de nacimiento o edad innecesaria',
          detail: 'Obsoleto',
          recommendation: 'Obsoleto',
          sourceIds: ['aepd-rgpd-cv'],
        },
      ],
      overallScore: 60,
    }

    const refreshed = reevaluateReport(staleReport)

    expect(refreshed.id).toBe(staleReport.id)
    expect(refreshed.label).toBe('Desarrollo Web')
    expect(refreshed.createdAt).toBe('2026-12-01T10:00:00.000Z')
    expect(refreshed.reevaluatedAt).toBeDefined()
    expect(refreshed.jobMatches).toHaveLength(1)
    expect(refreshed.multiColumnDetected).toBe(true)
    expect(refreshed.likelyScanned).toBe(false)
    expect(refreshed.metrics.pageCount).toBe(2)
    expect(refreshed.findings.some((f) => f.id === 'privacy-age-birthdate')).toBe(false)
    expect(refreshed.findings.some((f) => f.id === 'ats-multi-column')).toBe(true)
  })

  it('alerta de forma crítica si el PDF parece escaneado', () => {
    const report = analyzeCv({
      text: 'CV',
      sourceType: 'pdf',
      fileName: 'cv-escaneado.pdf',
      pageCount: 1,
      likelyScanned: true,
      locale: 'es',
    })

    const scanned = report.findings.find((f) => f.id === 'ats-scanned-pdf')
    expect(scanned).toBeDefined()
    expect(scanned?.severity).toBe('critical')
  })
})
