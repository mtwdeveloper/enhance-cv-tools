import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '../../config/site';
import { getSourceById } from '../../data/sources';
import { exportReportToDocx } from '../../engine/export/exportDocx';
import { exportReportToPdf } from '../../engine/export/exportPdf';
import {
  clearAllLocalReports,
  deleteLocalReport,
  loadLocalReport,
} from '../../engine/storage/localReport';
import type { AuditDimension, AuditReport, RuleSeverity } from '../../engine/types';
import './ReportView.scss';

type FilterMode = 'all' | RuleSeverity;
type DimensionFilter = 'all' | AuditDimension;

const SEVERITY_LABEL: Record<RuleSeverity, string> = {
  critical: 'Crítico',
  recommended: 'Recomendado',
  good: 'Buen trabajo',
};

const DIMENSION_LABEL: Record<AuditDimension, string> = {
  privacy: 'Privacidad y RGPD',
  structure: 'Estructura y contacto',
  impact: 'Impacto y redacción',
  ats: 'Legibilidad técnica (ATS)',
};

function scoreTone(score: number): 'ok' | 'warn' | 'critical' {
  if (score >= 80) return 'ok';
  if (score >= 55) return 'warn';
  return 'critical';
}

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

export default function ReportView() {
  const [report, setReport] = useState<AuditReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<FilterMode>('all');
  const [dimensionFilter, setDimensionFilter] = useState<DimensionFilter>('all');
  const [exportingFormat, setExportingFormat] = useState<'pdf' | 'docx' | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    loadLocalReport(id)
      .then((loaded) => {
        if (!active) return;
        setReport(loaded);
      })
      .catch(() => {
        if (!active) return;
        setReport(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleExportPdf(): Promise<void> {
    if (!report) return;
    setExportError(null);
    setExportingFormat('pdf');
    try {
      await exportReportToPdf(report);
    } catch {
      setExportError('No se pudo generar el PDF en local. Inténtalo de nuevo.');
    } finally {
      setExportingFormat(null);
    }
  }

  async function handleExportDocx(): Promise<void> {
    if (!report) return;
    setExportError(null);
    setExportingFormat('docx');
    try {
      await exportReportToDocx(report);
    } catch {
      setExportError('No se pudo generar el documento editable (.docx). Inténtalo de nuevo.');
    } finally {
      setExportingFormat(null);
    }
  }

  async function handleDeleteReport(): Promise<void> {
    if (!report) return;
    await deleteLocalReport(report.id);
    await clearAllLocalReports();
    setReport(null);
    setConfirmClear(false);
    if (window.history.replaceState) {
      window.history.replaceState(null, '', SITE_CONFIG.routes.report);
    }
  }

  if (isLoading) {
    return (
      <div className="report-empty" role="status" aria-live="polite">
        <p>Cargando informe local desde tu navegador...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="report-empty">
        <h2>Todavía no hay ningún informe cargado en esta sesión</h2>
        <p>
          Vuelve a la página de inicio para subir tu PDF o pegar el texto de tu currículum y generar
          un análisis local sin que tus datos salgan de tu ordenador.
        </p>
        <a href={SITE_CONFIG.routes.uploadSection} className="btn btn-primary">
          Ir a analizar mi CV
        </a>
      </div>
    );
  }

  const tone = scoreTone(report.overallScore);
  const findingsInDimension =
    dimensionFilter === 'all'
      ? report.findings
      : report.findings.filter((item) => item.dimension === dimensionFilter);
  const filteredFindings =
    filter === 'all'
      ? findingsInDimension
      : findingsInDimension.filter((item) => item.severity === filter);
  const dimensionCounts = {
    critical: findingsInDimension.filter((f) => f.severity === 'critical').length,
    recommended: findingsInDimension.filter((f) => f.severity === 'recommended').length,
    good: findingsInDimension.filter((f) => f.severity === 'good').length,
  };

  return (
    <div className="report-view">
      <section className="report-summary" aria-label="Resumen global del análisis">
        <div className={`report-score is-${tone}`}>
          <span className="report-score__num">{report.overallScore}</span>
          <span className="report-score__label">de 100</span>
        </div>

        <div className="report-summary__body">
          <p className="report-summary__meta">
            {report.fileName ? `Archivo: ${report.fileName}` : 'Origen: texto pegado'} ·{' '}
            {formatDateEs(report.createdAt)}
          </p>
          <div className="report-metrics">
            <span className="badge">{report.metrics.wordCount} palabras</span>
            <span className="badge">{report.metrics.bulletCount} viñetas</span>
            <span className="badge">{report.metrics.actionVerbCount} con verbo de acción</span>
            <span className="badge">{report.metrics.quantifiedBulletCount} con métricas</span>
            {report.metrics.pageCount && (
              <span className="badge">
                {report.metrics.pageCount} página{report.metrics.pageCount === 1 ? '' : 's'}
              </span>
            )}
          </div>
          <div className="report-toolbar">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void handleExportPdf()}
              disabled={exportingFormat !== null}
            >
              {exportingFormat === 'pdf' ? 'Generando PDF...' : 'Descargar PDF'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => void handleExportDocx()}
              disabled={exportingFormat !== null}
            >
              {exportingFormat === 'docx' ? 'Generando DOCX...' : 'Descargar DOCX editable'}
            </button>
            <a href={SITE_CONFIG.routes.uploadSection} className="btn">
              Nuevo análisis
            </a>
            <button type="button" className="btn" onClick={() => setConfirmClear(true)}>
              Borrar de mi navegador
            </button>
          </div>
        </div>
      </section>

      {confirmClear && (
        <div className="report-confirm" role="alert">
          <span>
            ¿Seguro que quieres borrar este informe de la memoria local del navegador? Esta acción
            no se puede deshacer.
          </span>
          <div className="report-confirm__actions">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => void handleDeleteReport()}
            >
              Sí, borrar ahora
            </button>
            <button type="button" className="btn" onClick={() => setConfirmClear(false)}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {exportError && (
        <div className="report-export-error" role="alert">
          {exportError}
        </div>
      )}

      <section className="dimensions-grid" aria-label="Puntuación por dimensión — pulsa para filtrar">
        {report.dimensions.map((dim) => {
          const dimTone = scoreTone(dim.score);
          const isSelected = dimensionFilter === dim.dimension;
          const issueCount = report.findings.filter(
            (f) => f.dimension === dim.dimension && f.severity !== 'good'
          ).length;
          return (
            <button
              key={dim.dimension}
              type="button"
              className={`dimension-card${isSelected ? ' is-selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() =>
                setDimensionFilter((current) =>
                  current === dim.dimension ? 'all' : dim.dimension
                )
              }
            >
              <div className="dimension-card__top">
                <h2 className="dimension-card__title">{dim.label}</h2>
                <span className={`dimension-card__score is-${dimTone}`}>{dim.score}/100</span>
              </div>
              <progress
                className={`dimension-bar is-${dimTone}`}
                value={dim.score}
                max={100}
                aria-hidden="true"
              />
              <p className="dimension-card__summary">{dim.summary}</p>
              <span className="dimension-card__hint">
                {issueCount === 0
                  ? 'Sin mejoras pendientes'
                  : `${issueCount} mejora${issueCount === 1 ? '' : 's'} pendiente${issueCount === 1 ? '' : 's'} · ${isSelected ? 'Mostrando solo esta área' : 'Pulsa para filtrar'}`}
              </span>
            </button>
          );
        })}
      </section>

      <section className="report-filter-bar" aria-label="Filtros de recomendaciones">
        <div className="report-filters" role="group" aria-label="Filtrar por prioridad">
          <button
            type="button"
            className={`filter-btn${filter === 'all' ? ' is-active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Todos ({findingsInDimension.length})
          </button>
          <button
            type="button"
            className={`filter-btn${filter === 'critical' ? ' is-active' : ''}`}
            onClick={() => setFilter('critical')}
          >
            Críticos ({dimensionCounts.critical})
          </button>
          <button
            type="button"
            className={`filter-btn${filter === 'recommended' ? ' is-active' : ''}`}
            onClick={() => setFilter('recommended')}
          >
            Recomendados ({dimensionCounts.recommended})
          </button>
          <button
            type="button"
            className={`filter-btn${filter === 'good' ? ' is-active' : ''}`}
            onClick={() => setFilter('good')}
          >
            Buen trabajo ({dimensionCounts.good})
          </button>
        </div>

        {dimensionFilter !== 'all' && (
          <div className="report-active-dimension">
            <span className="badge-accent">
              Área: {DIMENSION_LABEL[dimensionFilter]}
            </span>
            <button
              type="button"
              className="filter-reset-btn"
              onClick={() => setDimensionFilter('all')}
            >
              Ver todas las áreas
            </button>
          </div>
        )}
      </section>

      <div className="findings-list">
        {filteredFindings.length === 0 ? (
          <div className="report-empty">
            <p>No hay elementos con los filtros actuales.</p>
          </div>
        ) : (
          filteredFindings.map((finding) => (
            <article key={finding.id} className={`finding-card is-${finding.severity}`}>
              <div className="finding-card__header">
                <span className={`severity-pill is-${finding.severity}`}>
                  {SEVERITY_LABEL[finding.severity]}
                </span>
                <span className="dimension-pill">
                  {DIMENSION_LABEL[finding.dimension]}
                </span>
                {finding.pointsLost !== undefined && finding.pointsLost > 0 && (
                  <span className="points-pill">-{finding.pointsLost} pts</span>
                )}
              </div>
              <h3 className="finding-card__title">{finding.title}</h3>
              <p className="finding-card__detail">{finding.detail}</p>
              <p className="finding-card__rec">
                <strong>Cómo mejorarlo:</strong> {finding.recommendation}
              </p>
              {finding.evidence && finding.evidence.length > 0 && (
                <div className="finding-card__evidence" aria-label="Referencias detectadas">
                  {finding.evidence.map((ev) => (
                    <span key={ev} className="badge">
                      {ev}
                    </span>
                  ))}
                </div>
              )}
              <div className="finding-card__sources">
                {finding.sourceIds.map((sourceId) => {
                  const source = getSourceById(sourceId);
                  if (!source) return null;
                  return (
                    <a
                      key={source.id}
                      href={`${SITE_CONFIG.routes.methodology}#fuente-${source.id}`}
                      className="badge finding-card__source-link"
                    >
                      Fuente: {source.shortLabel}
                    </a>
                  );
                })}
              </div>
            </article>
          ))
        )}
      </div>

      <details className="ats-preview">
        <summary>Así ve tu CV un sistema ATS (texto plano extraído)</summary>
        <p className="ats-preview__note">
          Comprueba que el orden de las secciones, las fechas y los datos de contacto sean legibles.
          Si algo aparece mezclado, simplifica columnas o gráficos en tu documento original.
        </p>
        <pre className="ats-preview__text">
          <code>{report.extractedText}</code>
        </pre>
      </details>
    </div>
  );
}
