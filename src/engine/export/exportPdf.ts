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

function buildFileName(extension: 'pdf' | 'docx', createdAt: string): string {
  const datePart = createdAt.slice(0, 10).replace(/[^0-9-]/g, '') || 'informe';
  return `${SITE_CONFIG.brandSlug}-informe-${datePart}.${extension}`;
}

function collectCitedSources(report: AuditReport) {
  const seen = new Set<string>();
  const list: Array<{
    id: string;
    shortLabel: string;
    organization: string;
    title: string;
    url: string;
  }> = [];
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

/**
 * Genera y descarga el informe completo en PDF 100% en el navegador.
 * Se importa dinámicamente para no penalizar el peso inicial de la web.
 */
export async function exportReportToPdf(report: AuditReport): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const marginX = 18;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - marginX * 2;
  let cursorY = 20;

  const ensureSpace = (needed: number) => {
    if (cursorY + needed > pageHeight - 18) {
      doc.addPage();
      cursorY = 20;
    }
  };

  const writeWrapped = (
    text: string,
    fontSize: number,
    options?: {
      bold?: boolean;
      color?: [number, number, number];
      gapAfter?: number;
      xOffset?: number;
    }
  ) => {
    const x = marginX + (options?.xOffset ?? 0);
    const maxWidth = contentWidth - (options?.xOffset ?? 0);
    doc.setFont('helvetica', options?.bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    const [r, g, b] = options?.color ?? [24, 26, 31];
    doc.setTextColor(r, g, b);
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    const lineHeight = fontSize * 0.45;
    ensureSpace(lines.length * lineHeight + 2);
    doc.text(lines, x, cursorY);
    cursorY += lines.length * lineHeight + (options?.gapAfter ?? 2);
  };

  // Encabezado verde corporativo
  doc.setFillColor(21, 109, 57);
  doc.rect(marginX, cursorY - 6, 4, 18, 'F');
  writeWrapped(`${SITE_CONFIG.brandName} — Informe de análisis de CV`, 17, {
    bold: true,
    xOffset: 7,
    color: [24, 26, 31],
    gapAfter: 1.5,
  });
  writeWrapped(
    `Generado el ${formatDateEs(report.createdAt)} · Procesamiento 100% local en tu navegador`,
    9.5,
    { xOffset: 7, color: [78, 83, 94], gapAfter: 6 }
  );

  // Resumen global
  doc.setFillColor(239, 250, 242);
  doc.setDrawColor(127, 209, 157);
  doc.roundedRect(marginX, cursorY, contentWidth, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(21, 109, 57);
  doc.text(`${report.overallScore}/100`, marginX + 6, cursorY + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(24, 26, 31);
  doc.text(
    `Críticos: ${report.counts.critical}   ·   Recomendados: ${report.counts.recommended}   ·   Puntos fuertes: ${report.counts.good}`,
    marginX + 42,
    cursorY + 9.5
  );
  doc.setTextColor(78, 83, 94);
  doc.text(
    `Palabras: ${report.metrics.wordCount}   ·   Viñetas: ${report.metrics.bulletCount}   ·   Con métricas: ${report.metrics.quantifiedBulletCount}`,
    marginX + 42,
    cursorY + 16
  );
  cursorY += 32;

  // Dimensiones
  writeWrapped('Puntuación por dimensión', 12, { bold: true, gapAfter: 3 });
  for (const dim of report.dimensions) {
    ensureSpace(8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(24, 26, 31);
    doc.text(`${dim.label}: ${dim.score}/100`, marginX, cursorY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(78, 83, 94);
    doc.text(dim.summary, marginX + 62, cursorY);
    cursorY += 6.5;
  }

  cursorY += 4;
  writeWrapped('Hallazgos y recomendaciones', 12, { bold: true, gapAfter: 4 });

  for (const finding of report.findings) {
    ensureSpace(26);
    const barColor: [number, number, number] =
      finding.severity === 'critical'
        ? [166, 38, 38]
        : finding.severity === 'recommended'
          ? [154, 91, 8]
          : [21, 109, 57];

    doc.setFillColor(...barColor);
    doc.rect(marginX, cursorY - 3, 2.2, 5, 'F');

    const pointsLabel =
      finding.pointsLost && finding.pointsLost > 0 ? ` (-${finding.pointsLost} pts)` : '';
    writeWrapped(
      `${SEVERITY_LABELS[finding.severity]} · ${DIMENSION_LABELS[finding.dimension]}${pointsLabel} — ${finding.title}`,
      10.5,
      {
        bold: true,
        xOffset: 4.5,
        color: [24, 26, 31],
        gapAfter: 1,
      }
    );
    writeWrapped(finding.detail, 9.5, {
      xOffset: 4.5,
      color: [78, 83, 94],
      gapAfter: 1,
    });
    writeWrapped(`Qué hacer: ${finding.recommendation}`, 9.5, {
      xOffset: 4.5,
      color: [24, 26, 31],
      gapAfter: 1,
    });
    if (finding.evidence && finding.evidence.length > 0) {
      writeWrapped(`Referencias detectadas (enmascaradas): ${finding.evidence.join(', ')}`, 8.5, {
        xOffset: 4.5,
        color: [108, 114, 127],
        gapAfter: 1,
      });
    }
    // Fuentes como enlaces clicables en PDF
    const findingSources = finding.sourceIds
      .map((id) => getSourceById(id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));

    if (findingSources.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      ensureSpace(6);
      let linkX = marginX + 4.5;
      doc.setTextColor(78, 83, 94);
      const prefix = 'Fuentes: ';
      doc.text(prefix, linkX, cursorY);
      linkX += doc.getTextWidth(prefix);

      findingSources.forEach((source, index) => {
        const label = source.shortLabel;
        const sep = index < findingSources.length - 1 ? '  ·  ' : '';
        const labelWidth = doc.getTextWidth(label);
        const sepWidth = sep ? doc.getTextWidth(sep) : 0;

        if (linkX + labelWidth > marginX + contentWidth) {
          cursorY += 4.2;
          ensureSpace(5);
          linkX = marginX + 4.5;
        }

        doc.setTextColor(21, 109, 57);
        doc.textWithLink(label, linkX, cursorY, { url: source.url });
        linkX += labelWidth;

        if (sep) {
          doc.setTextColor(108, 114, 127);
          doc.text(sep, linkX, cursorY);
          linkX += sepWidth;
        }
      });
      cursorY += 7;
    } else {
      cursorY += 3;
    }
  }

  // Compatibilidad con ofertas de empleo comparadas
  const matches =
    report.jobMatches && report.jobMatches.length > 0
      ? report.jobMatches
      : report.jobMatch
        ? [report.jobMatch]
        : [];

  if (matches.length > 0) {
    ensureSpace(24);
    writeWrapped('Compatibilidad con ofertas de empleo', 12, { bold: true, gapAfter: 3 });
    matches.forEach((match, index) => {
      ensureSpace(20);
      const heading = match.jobTitle || `Oferta #${matches.length - index}`;
      writeWrapped(heading, 10.5, { bold: true, color: [24, 26, 31], gapAfter: 1 });
      writeWrapped(
        `Coincidencia ESCO: ${match.escoScore}% (${match.escoMatched.length} de ${
          match.escoMatched.length + match.escoMissing.length
        } competencias detectadas)`,
        9.5,
        { bold: true, color: [21, 109, 57], gapAfter: 1 }
      );
      if (match.semanticScore !== undefined) {
        const cosinePart =
          match.semanticRawCosine !== undefined
            ? `, coseno ${match.semanticRawCosine.toFixed(2)}`
            : '';
        writeWrapped(
          `Afinidad temática (IA local): ${match.semanticScore}% (${match.semanticModel ?? 'modelo local'}${cosinePart})`,
          9.5,
          { color: [24, 26, 31], gapAfter: 1 }
        );
      }
      if (match.escoMatched.length > 0) {
        writeWrapped(`Coincidencias: ${match.escoMatched.join(', ')}`, 9, {
          color: [24, 26, 31],
          gapAfter: 1,
        });
      }
      if (match.escoMissing.length > 0) {
        writeWrapped(`Ausentes en tu CV: ${match.escoMissing.join(', ')}`, 9, {
          color: [154, 91, 8],
          gapAfter: 3,
        });
      } else {
        cursorY += 2;
      }
    });
  }

  // Anexo con todas las fuentes citadas y sus URLs completas
  const citedSources = collectCitedSources(report);
  if (citedSources.length > 0) {
    cursorY += 2;
    writeWrapped('Fuentes oficiales citadas', 12, { bold: true, gapAfter: 3 });
    for (const source of citedSources) {
      ensureSpace(12);
      writeWrapped(`${source.shortLabel} — ${source.organization}`, 9.5, {
        bold: true,
        color: [24, 26, 31],
        gapAfter: 0.8,
      });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(21, 109, 57);
      const urlLines = doc.splitTextToSize(source.url, contentWidth) as string[];
      ensureSpace(urlLines.length * 3.8 + 2);
      doc.textWithLink(urlLines[0] ?? source.url, marginX, cursorY, { url: source.url });
      if (urlLines.length > 1) {
        for (let i = 1; i < urlLines.length; i += 1) {
          cursorY += 3.8;
          doc.textWithLink(urlLines[i], marginX, cursorY, { url: source.url });
        }
      }
      cursorY += 5;
    }
  }

  doc.save(buildFileName('pdf', report.createdAt));
}
