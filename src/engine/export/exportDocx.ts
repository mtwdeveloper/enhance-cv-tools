import { SITE_CONFIG } from '../../config/site';
import { getSourceById } from '../../data/sources';
import type { AuditDimension, AuditReport, RuleSeverity } from '../types';

const SEVERITY_LABELS: Record<RuleSeverity, string> = {
  critical: 'Prioridad crítica',
  recommended: 'Recomendación de mejora',
  good: 'Punto fuerte',
};

const DIMENSION_LABELS: Record<AuditDimension, string> = {
  privacy: 'Privacidad y RGPD',
  structure: 'Estructura y contacto',
  impact: 'Impacto y redacción',
  ats: 'Legibilidad técnica (ATS)',
};

const SEVERITY_HEX: Record<RuleSeverity, string> = {
  critical: 'A62626',
  recommended: '9A5B08',
  good: '156D39',
};

function formatDateEs(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function buildFileName(createdAt: string): string {
  const datePart = createdAt.slice(0, 10).replace(/[^0-9-]/g, '') || 'informe';
  return `${SITE_CONFIG.brandSlug}-informe-${datePart}.docx`;
}

function collectCitedSources(report: AuditReport) {
  const seen = new Set<string>();
  const list: Array<{ id: string; shortLabel: string; organization: string; title: string; url: string }> = [];
  for (const finding of report.findings) {
    for (const id of finding.sourceIds) {
      if (seen.has(id)) continue;
      seen.add(id);
      const source = getSourceById(id);
      if (source) list.push(source);
    }
  }
  return list;
}

function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Genera y descarga el informe completo en formato editable .docx
 * (compatible con LibreOffice, Microsoft Word y Google Docs) 100% en local.
 */
export async function exportReportToDocx(report: AuditReport): Promise<void> {
  const { Document, ExternalHyperlink, HeadingLevel, Packer, Paragraph, TextRun } = await import(
    'docx'
  );

  const children: InstanceType<typeof Paragraph>[] = [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [
        new TextRun({
          text: `${SITE_CONFIG.brandName} — Informe de análisis de CV`,
          color: '156D39',
          bold: true,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `Generado el ${formatDateEs(report.createdAt)} · Procesamiento 100% local en tu navegador`,
          color: '4E535E',
          size: 20,
        }),
      ],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun({ text: 'Resumen general', color: '181A1F' })],
    }),
    new Paragraph({
      spacing: { after: 120 },
      children: [
        new TextRun({ text: 'Puntuación global: ', bold: true }),
        new TextRun({ text: `${report.overallScore}/100`, bold: true, color: '156D39' }),
        new TextRun({
          text: `   |   Críticos: ${report.counts.critical}   |   Recomendados: ${report.counts.recommended}   |   Puntos fuertes: ${report.counts.good}`,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `Palabras: ${report.metrics.wordCount}   |   Viñetas: ${report.metrics.bulletCount}   |   Con métricas: ${report.metrics.quantifiedBulletCount}`,
          color: '4E535E',
        }),
      ],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun({ text: 'Puntuación por dimensión', color: '181A1F' })],
    }),
  ];

  for (const dim of report.dimensions) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({ text: `${dim.label}: ${dim.score}/100 — `, bold: true }),
          new TextRun({ text: dim.summary, color: '4E535E' }),
        ],
      })
    );
  }

  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 280 },
      children: [new TextRun({ text: 'Hallazgos y recomendaciones', color: '181A1F' })],
    })
  );

  for (const finding of report.findings) {
    const pointsLabel =
      finding.pointsLost && finding.pointsLost > 0 ? ` (-${finding.pointsLost} pts)` : '';
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 180, after: 60 },
        children: [
          new TextRun({
            text: `[${SEVERITY_LABELS[finding.severity]} · ${DIMENSION_LABELS[finding.dimension]}${pointsLabel}] `,
            bold: true,
            color: SEVERITY_HEX[finding.severity],
          }),
          new TextRun({ text: finding.title, bold: true, color: '181A1F' }),
        ],
      }),
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: finding.detail, color: '4E535E' })],
      }),
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({ text: 'Cómo mejorarlo: ', bold: true }),
          new TextRun({ text: finding.recommendation }),
        ],
      })
    );

    if (finding.evidence && finding.evidence.length > 0) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({
              text: `Referencias detectadas (enmascaradas): ${finding.evidence.join(', ')}`,
              italics: true,
              color: '6C727F',
            }),
          ],
        })
      );
    }

    const findingSources = finding.sourceIds
      .map((id) => getSourceById(id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));

    if (findingSources.length > 0) {
      const linkRuns: Array<InstanceType<typeof TextRun> | InstanceType<typeof ExternalHyperlink>> = [
        new TextRun({ text: 'Fuentes oficiales: ', color: '4E535E', size: 18 }),
      ];

      findingSources.forEach((source, index) => {
        if (index > 0) {
          linkRuns.push(new TextRun({ text: '  ·  ', color: '6C727F', size: 18 }));
        }
        linkRuns.push(
          new ExternalHyperlink({
            link: source.url,
            children: [
              new TextRun({
                text: source.shortLabel,
                color: '156D39',
                underline: {},
                size: 18,
              }),
            ],
          })
        );
      });

      children.push(
        new Paragraph({
          spacing: { after: 140 },
          children: linkRuns,
        })
      );
    }
  }

  // Anexo con todas las fuentes citadas y sus enlaces directos
  const citedSources = collectCitedSources(report);
  if (citedSources.length > 0) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 280, after: 120 },
        children: [new TextRun({ text: 'Fuentes oficiales citadas', color: '181A1F' })],
      })
    );

    for (const source of citedSources) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: `${source.shortLabel} — ${source.organization}`,
              bold: true,
              color: '181A1F',
              size: 20,
            }),
          ],
        }),
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new ExternalHyperlink({
              link: source.url,
              children: [
                new TextRun({
                  text: source.url,
                  color: '156D39',
                  underline: {},
                  size: 18,
                }),
              ],
            }),
          ],
        })
      );
    }
  }

  const doc = new Document({
    creator: SITE_CONFIG.brandName,
    title: `${SITE_CONFIG.brandName} — Informe de análisis de CV`,
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  triggerBlobDownload(blob, buildFileName(report.createdAt));
}
