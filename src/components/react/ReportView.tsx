import { useEffect, useId, useRef, useState } from 'react'
import { SITE_CONFIG } from '../../config/site'
import { getSourceById } from '../../data/sources'
import { reevaluateReport } from '../../engine/analyzeCv'
import { exportReportToDocx } from '../../engine/export/exportDocx'
import { exportReportToPdf } from '../../engine/export/exportPdf'
import { matchJobWithEsco } from '../../engine/matching/matchJob'
import {
  clearAllLocalReports,
  deleteLocalReport,
  getReportMatches,
  listLocalReports,
  saveLocalReport,
} from '../../engine/storage/localReport'
import type {
  AuditDimension,
  AuditReport,
  InputSourceType,
  JobMatchResult,
  RuleSeverity,
} from '../../engine/types'
import CvUploader from './CvUploader'
import './ReportView.scss'

type FilterMode = 'all' | RuleSeverity
type DimensionFilter = 'all' | AuditDimension

const SEVERITY_LABEL: Record<RuleSeverity, string> = {
  critical: 'Crítico',
  recommended: 'Recomendado',
  good: 'Buen trabajo',
}

const DIMENSION_LABEL: Record<AuditDimension, string> = {
  privacy: 'Privacidad y RGPD',
  structure: 'Estructura y contacto',
  impact: 'Impacto y redacción',
  ats: 'Legibilidad técnica (ATS)',
}

const SOURCE_TYPE_LABEL: Record<InputSourceType, string> = {
  pdf: 'PDF',
  docx: 'DOCX',
  text: 'Texto',
}

function scoreTone(score: number): 'ok' | 'warn' | 'critical' {
  if (score >= 80) return 'ok'
  if (score >= 55) return 'warn'
  return 'critical'
}

function formatDateEs(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

function reportDisplayName(report: AuditReport): string {
  if (report.label && report.label.trim().length > 0) return report.label.trim()
  if (report.fileName && report.fileName.trim().length > 0) return report.fileName.trim()
  return `CV (${SOURCE_TYPE_LABEL[report.sourceType]})`
}

export default function ReportView() {
  const [reports, setReports] = useState<AuditReport[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showNewUploader, setShowNewUploader] = useState(false)

  const [filter, setFilter] = useState<FilterMode>('all')
  const [dimensionFilter, setDimensionFilter] = useState<DimensionFilter>('all')

  const [exportingKey, setExportingKey] = useState<string | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)
  const [reevaluateNotice, setReevaluateNotice] = useState<string | null>(null)

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [confirmClearAll, setConfirmClearAll] = useState(false)

  const [editingLabelId, setEditingLabelId] = useState<string | null>(null)
  const [labelDraft, setLabelDraft] = useState('')

  const [jobTitleDraft, setJobTitleDraft] = useState('')
  const [jobDraft, setJobDraft] = useState('')

  const [activeAiMatchId, setActiveAiMatchId] = useState<string | null>(null)
  const [aiStatus, setAiStatus] = useState<'idle' | 'loading' | 'running' | 'error'>('idle')
  const [aiProgress, setAiProgress] = useState(0)
  const [aiMessage, setAiMessage] = useState<string | null>(null)

  const workerRef = useRef<Worker | null>(null)
  const uploaderPanelId = useId()
  const dimensionsHeadingId = useId()
  const findingsHeadingId = useId()
  const jobTitleId = useId()
  const jobTextareaId = useId()

  useEffect(() => {
    let active = true
    const params = new URLSearchParams(window.location.search)
    const requestedId = params.get('id')

    listLocalReports()
      .then((all) => {
        if (!active) return
        setReports(all)
        if (all.length === 0) {
          setActiveId(null)
          return
        }
        const byParam = requestedId ? all.find((item) => item.id === requestedId) : undefined
        let fallbackId = all[0].id
        if (!byParam) {
          try {
            const last = localStorage.getItem('doctorcv-last-report-id')
            if (last && all.some((item) => item.id === last)) {
              fallbackId = last
            }
          } catch {
            // Ignorar si localStorage está bloqueado
          }
        }
        setActiveId(byParam ? byParam.id : fallbackId)
      })
      .catch(() => {
        if (!active) return
        setReports([])
        setActiveId(null)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
      workerRef.current?.terminate()
      workerRef.current = null
    }
  }, [])

  const report = reports.find((item) => item.id === activeId) ?? null

  function selectReport(id: string): void {
    workerRef.current?.terminate()
    workerRef.current = null
    setActiveAiMatchId(null)
    setAiStatus('idle')
    setAiMessage(null)
    setActiveId(id)
    setFilter('all')
    setDimensionFilter('all')
    setConfirmDeleteId(null)
    try {
      localStorage.setItem('doctorcv-last-report-id', id)
    } catch {
      // Ignorar si localStorage no está disponible
    }
    if (window.history.replaceState) {
      window.history.replaceState(
        null,
        '',
        `${SITE_CONFIG.routes.report}?id=${encodeURIComponent(id)}`
      )
    }
  }

  async function persistReportUpdate(updated: AuditReport): Promise<void> {
    setReports((current) => {
      const exists = current.some((item) => item.id === updated.id)
      return exists
        ? current.map((item) => (item.id === updated.id ? updated : item))
        : [updated, ...current]
    })
    await saveLocalReport(updated)
  }

  function handleReportCreated(newReport: AuditReport): void {
    setReports((current) => [newReport, ...current.filter((item) => item.id !== newReport.id)])
    setShowNewUploader(false)
    selectReport(newReport.id)
  }

  async function handleExportPdf(target: AuditReport): Promise<void> {
    setExportError(null)
    setExportingKey(`pdf-${target.id}`)
    try {
      await exportReportToPdf(target)
    } catch {
      setExportError('No se pudo generar el PDF en local. Inténtalo de nuevo.')
    } finally {
      setExportingKey(null)
    }
  }

  async function handleExportDocx(target: AuditReport): Promise<void> {
    setExportError(null)
    setExportingKey(`docx-${target.id}`)
    try {
      await exportReportToDocx(target)
    } catch {
      setExportError('No se pudo generar el documento editable (.docx). Inténtalo de nuevo.')
    } finally {
      setExportingKey(null)
    }
  }

  async function handleReevaluateReport(target: AuditReport): Promise<void> {
    setExportError(null)
    const updated = reevaluateReport(target)
    await persistReportUpdate(updated)
    const name = reportDisplayName(target)
    if (updated.overallScore !== target.overallScore) {
      setReevaluateNotice(
        `Informe de «${name}» reevaluado con las reglas actuales (${target.overallScore} → ${updated.overallScore}/100).`
      )
    } else {
      setReevaluateNotice(
        `Informe de «${name}» reevaluado con las reglas actuales (sin cambios en la puntuación: ${updated.overallScore}/100).`
      )
    }
  }

  async function handleDeleteReport(id: string): Promise<void> {
    await deleteLocalReport(id)
    setConfirmDeleteId(null)
    setReports((current) => {
      const next = current.filter((item) => item.id !== id)
      if (activeId === id) {
        const nextActive = next[0]?.id ?? null
        setActiveId(nextActive)
        if (window.history.replaceState) {
          const nextUrl = nextActive
            ? `${SITE_CONFIG.routes.report}?id=${encodeURIComponent(nextActive)}`
            : SITE_CONFIG.routes.report
          window.history.replaceState(null, '', nextUrl)
        }
      }
      return next
    })
  }

  async function handleClearAllReports(): Promise<void> {
    await clearAllLocalReports()
    setReports([])
    setActiveId(null)
    setConfirmClearAll(false)
    if (window.history.replaceState) {
      window.history.replaceState(null, '', SITE_CONFIG.routes.report)
    }
  }

  function startEditingLabel(target: AuditReport): void {
    setEditingLabelId(target.id)
    setLabelDraft(reportDisplayName(target))
  }

  async function saveEditingLabel(target: AuditReport): Promise<void> {
    const clean = labelDraft.trim()
    setEditingLabelId(null)
    if (!clean) return
    await persistReportUpdate({ ...target, label: clean.slice(0, 80) })
  }

  async function handleAddJobMatch(): Promise<void> {
    if (!report) return
    const trimmed = jobDraft.trim()
    if (trimmed.length < 20) return

    const newMatch = matchJobWithEsco(report.extractedText, trimmed, report.locale, {
      jobTitle: jobTitleDraft,
    })
    const currentMatches = getReportMatches(report)
    const updated: AuditReport = {
      ...report,
      jobMatches: [newMatch, ...currentMatches],
      jobMatch: undefined,
    }

    setJobTitleDraft('')
    setJobDraft('')
    await persistReportUpdate(updated)
  }

  async function handleRecalculateMatch(match: JobMatchResult): Promise<void> {
    if (!report) return
    const recomputed = matchJobWithEsco(report.extractedText, match.jobDescription, report.locale, {
      id: match.id,
      jobTitle: match.jobTitle,
    })
    const nextMatches = getReportMatches(report).map((item) =>
      item.id === match.id ? recomputed : item
    )
    await persistReportUpdate({ ...report, jobMatches: nextMatches, jobMatch: undefined })
  }

  async function handleDeleteMatch(matchId: string): Promise<void> {
    if (!report) return
    if (activeAiMatchId === matchId) {
      workerRef.current?.terminate()
      workerRef.current = null
      setActiveAiMatchId(null)
      setAiStatus('idle')
      setAiMessage(null)
    }
    const nextMatches = getReportMatches(report).filter((item) => item.id !== matchId)
    await persistReportUpdate({ ...report, jobMatches: nextMatches, jobMatch: undefined })
  }

  function handleRunSemanticAi(match: JobMatchResult): void {
    if (!report) return
    const reportId = report.id
    workerRef.current?.terminate()
    setActiveAiMatchId(match.id)
    setAiStatus('loading')
    setAiProgress(0)
    setAiMessage('Preparando modelo multilingüe local...')

    try {
      const worker = new Worker(new URL('../../engine/ai/embeddingWorker.ts', import.meta.url), {
        type: 'module',
      })
      workerRef.current = worker

      worker.onmessage = (
        event: MessageEvent<
          | { type: 'progress'; status: string; progress: number; file?: string }
          | { type: 'ready'; model: string }
          | { type: 'result'; model: string; rawCosine: number; semanticScore: number }
          | { type: 'error'; message: string }
        >
      ) => {
        const msg = event.data
        if (msg.type === 'progress') {
          setAiStatus('loading')
          setAiProgress(msg.progress)
          setAiMessage(
            msg.progress > 0
              ? `Descargando modelo local (${msg.progress}%)... solo la primera vez.`
              : 'Descargando modelo multilingüe local...'
          )
        } else if (msg.type === 'ready') {
          setAiStatus('running')
          setAiProgress(100)
          setAiMessage('Calculando afinidad temática en tu navegador...')
        } else if (msg.type === 'result') {
          setReports((current) => {
            const next = current.map((item) => {
              if (item.id !== reportId) return item
              const updatedMatches = getReportMatches(item).map((m) =>
                m.id === match.id
                  ? {
                      ...m,
                      semanticScore: msg.semanticScore,
                      semanticRawCosine: msg.rawCosine,
                      semanticModel: msg.model,
                      computedAt: new Date().toISOString(),
                    }
                  : m
              )
              const updatedItem: AuditReport = {
                ...item,
                jobMatches: updatedMatches,
                jobMatch: undefined,
              }
              void saveLocalReport(updatedItem)
              return updatedItem
            })
            return next
          })
          setAiStatus('idle')
          setAiMessage(null)
          setActiveAiMatchId(null)
          worker.terminate()
          workerRef.current = null
        } else if (msg.type === 'error') {
          setAiStatus('error')
          setAiMessage(msg.message)
          worker.terminate()
          workerRef.current = null
        }
      }

      worker.onerror = () => {
        setAiStatus('error')
        setAiMessage(
          'No se pudo iniciar el Web Worker de IA local. El matching ESCO sigue funcionando al 100%.'
        )
        worker.terminate()
        workerRef.current = null
      }

      worker.postMessage({
        type: 'compare',
        cvText: report.extractedText,
        jobText: match.jobDescription,
      })
    } catch {
      setAiStatus('error')
      setAiMessage('Este navegador no admite Web Workers para ejecutar embeddings locales.')
    }
  }

  if (isLoading) {
    return (
      <div className="report-empty" role="status" aria-live="polite">
        <p>Cargando tus CVs guardados localmente...</p>
      </div>
    )
  }

  const jobMatches = report ? getReportMatches(report) : []
  const findingsInDimension = report
    ? dimensionFilter === 'all'
      ? report.findings
      : report.findings.filter((item) => item.dimension === dimensionFilter)
    : []
  const filteredFindings =
    filter === 'all'
      ? findingsInDimension
      : findingsInDimension.filter((item) => item.severity === filter)
  const dimensionCounts = {
    critical: findingsInDimension.filter((f) => f.severity === 'critical').length,
    recommended: findingsInDimension.filter((f) => f.severity === 'recommended').length,
    good: findingsInDimension.filter((f) => f.severity === 'good').length,
  }

  return (
    <div className="report-view">
      <section className="cv-library" aria-label="Biblioteca local de CVs">
        <div className="cv-library__header">
          <div>
            <h2>Mis CVs guardados en este navegador ({reports.length})</h2>
            <p className="cv-library__note">
              Tus análisis se guardan solo en tu equipo y no caducan automáticamente. Puedes guardar
              varias versiones (ej. Desarrollo, Diseño editorial, Posproducción), comparar cada una
              con múltiples ofertas y borrarlas cuando quieras.
            </p>
          </div>
          <div className="cv-library__actions">
            {reports.length > 0 && (
              <button
                type="button"
                className="btn btn-primary"
                aria-expanded={showNewUploader}
                aria-controls={uploaderPanelId}
                onClick={() => setShowNewUploader((open) => !open)}
              >
                {showNewUploader ? 'Ocultar subida' : 'Nuevo análisis'}
              </button>
            )}
            {reports.length >= 2 && (
              <button type="button" className="btn" onClick={() => setConfirmClearAll(true)}>
                Borrar todos
              </button>
            )}
          </div>
        </div>

        {confirmClearAll && (
          <div className="report-confirm" role="alert">
            <span>
              ¿Seguro que quieres eliminar todos tus CVs y comparaciones de ofertas guardados en
              este navegador? Esta acción no se puede deshacer.
            </span>
            <div className="report-confirm__actions">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => void handleClearAllReports()}
              >
                Sí, borrar todos
              </button>
              <button type="button" className="btn" onClick={() => setConfirmClearAll(false)}>
                Cancelar
              </button>
            </div>
          </div>
        )}

        {(showNewUploader || reports.length === 0) && (
          <div id={uploaderPanelId} className="cv-library__uploader">
            {reports.length > 0 && (
              <button
                type="button"
                className="cv-library__uploader-close"
                aria-label="Cerrar cuadro de nuevo análisis"
                title="Cerrar"
                onClick={() => setShowNewUploader(false)}
              >
                ×
              </button>
            )}
            <CvUploader embedded onReportCreated={handleReportCreated} />
          </div>
        )}

        {reports.length > 0 && (
          <ul className="cv-library__list">
            {reports.map((item) => {
              const isSelected = item.id === activeId
              const matchCount = getReportMatches(item).length
              const itemTone = scoreTone(item.overallScore)
              return (
                <li key={item.id} className={`cv-library__item${isSelected ? ' is-selected' : ''}`}>
                  <div className="cv-library__item-main">
                    {editingLabelId === item.id ? (
                      <form
                        className="cv-library__rename-form"
                        onSubmit={(event) => {
                          event.preventDefault()
                          void saveEditingLabel(item)
                        }}
                      >
                        <input
                          type="text"
                          className="cv-library__rename-input"
                          value={labelDraft}
                          maxLength={80}
                          autoFocus
                          aria-label="Nuevo nombre del CV"
                          onChange={(event) => setLabelDraft(event.target.value)}
                        />
                        <button type="submit" className="btn btn-primary btn-sm">
                          Guardar
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setEditingLabelId(null)}
                        >
                          Cancelar
                        </button>
                      </form>
                    ) : (
                      <div className="cv-library__item-title-row">
                        <button
                          type="button"
                          className="cv-library__item-title"
                          aria-current={isSelected ? 'true' : undefined}
                          onClick={() => selectReport(item.id)}
                        >
                          {reportDisplayName(item)}
                        </button>
                        {isSelected && <span className="badge-accent">Activo</span>}
                        <span
                          className={`severity-pill${itemTone === 'ok' ? '' : itemTone === 'warn' ? ' is-recommended' : ' is-critical'}`}
                        >
                          {item.overallScore}/100
                        </span>
                      </div>
                    )}
                    <p className="cv-library__item-meta">
                      {SOURCE_TYPE_LABEL[item.sourceType]} · {formatDateEs(item.createdAt)} ·{' '}
                      {matchCount} oferta{matchCount === 1 ? '' : 's'} comparada
                      {matchCount === 1 ? '' : 's'}
                    </p>
                  </div>

                  <div className="cv-library__item-actions">
                    {!isSelected && (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm"
                          aria-label={`Ver informe de ${reportDisplayName(item)}`}
                          onClick={() => selectReport(item.id)}
                        >
                          Ver
                        </button>
                        <a
                          href={`${SITE_CONFIG.routes.report}?id=${encodeURIComponent(item.id)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm"
                          aria-label={`Abrir ${reportDisplayName(item)} en una nueva pestaña`}
                          title="Abrir en una nueva pestaña"
                        >
                          ↗
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm btn-icon"
                      aria-label={`Reevaluar ${reportDisplayName(item)} con las reglas actuales`}
                      title="Reevaluar con las reglas actuales"
                      onClick={() => void handleReevaluateReport(item)}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                        <path d="M21 3v6h-6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      aria-label={`Renombrar ${reportDisplayName(item)}`}
                      onClick={() => startEditingLabel(item)}
                    >
                      Renombrar
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      aria-label={`Descargar informe de ${reportDisplayName(item)} en PDF`}
                      onClick={() => void handleExportPdf(item)}
                      disabled={exportingKey !== null}
                    >
                      {exportingKey === `pdf-${item.id}` ? '...' : 'PDF'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      aria-label={`Descargar informe de ${reportDisplayName(item)} en DOCX`}
                      onClick={() => void handleExportDocx(item)}
                      disabled={exportingKey !== null}
                    >
                      {exportingKey === `docx-${item.id}` ? '...' : 'DOCX'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      aria-label={`Eliminar ${reportDisplayName(item)}`}
                      onClick={() => setConfirmDeleteId(item.id)}
                    >
                      Eliminar
                    </button>
                  </div>

                  {confirmDeleteId === item.id && (
                    <div className="report-confirm cv-library__confirm" role="alert">
                      <span>¿Borrar «{reportDisplayName(item)}» y sus comparaciones?</span>
                      <div className="report-confirm__actions">
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => void handleDeleteReport(item.id)}
                        >
                          Sí, eliminar
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {reevaluateNotice && (
        <div className="report-notice" role="status" aria-live="polite">
          {reevaluateNotice}
        </div>
      )}

      {exportError && (
        <div className="report-export-error" role="alert">
          {exportError}
        </div>
      )}

      {report && (
        <>
          <section className="report-summary" aria-label="Resumen global del análisis">
            <div className={`report-score is-${scoreTone(report.overallScore)}`}>
              <span className="report-score__num">{report.overallScore}</span>
              <span className="report-score__label">de 100</span>
            </div>

            <div className="report-summary__body">
              <p className="report-summary__meta">
                <strong>{reportDisplayName(report)}</strong> ·{' '}
                {SOURCE_TYPE_LABEL[report.sourceType]} · {formatDateEs(report.createdAt)}
                {report.reevaluatedAt && ` · Reevaluado el ${formatDateEs(report.reevaluatedAt)}`}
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
                  onClick={() => void handleExportPdf(report)}
                  disabled={exportingKey !== null}
                >
                  {exportingKey === `pdf-${report.id}` ? 'Generando PDF...' : 'Descargar PDF'}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => void handleExportDocx(report)}
                  disabled={exportingKey !== null}
                >
                  {exportingKey === `docx-${report.id}`
                    ? 'Generando DOCX...'
                    : 'Descargar DOCX editable'}
                </button>
              </div>
            </div>
          </section>

          <section className="dimensions-section" aria-labelledby={dimensionsHeadingId}>
            <h2 id={dimensionsHeadingId} className="sr-only">
              Puntuación por dimensión (pulsa una tarjeta para filtrar recomendaciones)
            </h2>
            <div className="dimensions-grid">
              {report.dimensions.map((dim) => {
                const dimTone = scoreTone(dim.score)
                const isSelected = dimensionFilter === dim.dimension
                const issueCount = report.findings.filter(
                  (f) => f.dimension === dim.dimension && f.severity !== 'good'
                ).length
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
                      <span className="dimension-card__title">{dim.label}</span>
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
                )
              })}
            </div>
          </section>

          <section className="report-filter-bar" aria-label="Filtros de recomendaciones">
            <div className="report-filters" role="group" aria-label="Filtrar por prioridad">
              <button
                type="button"
                aria-pressed={filter === 'all'}
                className={`filter-btn${filter === 'all' ? ' is-active' : ''}`}
                onClick={() => setFilter('all')}
              >
                Todos ({findingsInDimension.length})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'critical'}
                className={`filter-btn${filter === 'critical' ? ' is-active' : ''}`}
                onClick={() => setFilter('critical')}
              >
                Críticos ({dimensionCounts.critical})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'recommended'}
                className={`filter-btn${filter === 'recommended' ? ' is-active' : ''}`}
                onClick={() => setFilter('recommended')}
              >
                Recomendados ({dimensionCounts.recommended})
              </button>
              <button
                type="button"
                aria-pressed={filter === 'good'}
                className={`filter-btn${filter === 'good' ? ' is-active' : ''}`}
                onClick={() => setFilter('good')}
              >
                Buen trabajo ({dimensionCounts.good})
              </button>
            </div>

            <p className="sr-only" aria-live="polite">
              Mostrando {filteredFindings.length} elemento
              {filteredFindings.length === 1 ? '' : 's'}
              {dimensionFilter !== 'all' ? ` en ${DIMENSION_LABEL[dimensionFilter]}` : ''}.
            </p>

            {dimensionFilter !== 'all' && (
              <div className="report-active-dimension">
                <span className="badge-accent">Área: {DIMENSION_LABEL[dimensionFilter]}</span>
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

          <section aria-labelledby={findingsHeadingId}>
            <h2 id={findingsHeadingId} className="sr-only">
              Recomendaciones de mejora
            </h2>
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
                      <span className="dimension-pill">{DIMENSION_LABEL[finding.dimension]}</span>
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
                        const source = getSourceById(sourceId)
                        if (!source) return null
                        return (
                          <a
                            key={source.id}
                            href={`${SITE_CONFIG.routes.methodology}#fuente-${source.id}`}
                            className="badge finding-card__source-link"
                          >
                            Fuente: {source.shortLabel}
                          </a>
                        )
                      })}
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>

          <details className="ats-preview">
            <summary>Así ve tu CV un sistema ATS (texto plano extraído)</summary>
            <p className="ats-preview__note">
              Comprueba que el orden de las secciones, las fechas y los datos de contacto sean
              legibles. Si algo aparece mezclado, simplifica columnas o gráficos en tu documento
              original.
            </p>
            <pre className="ats-preview__text">
              <code>{report.extractedText}</code>
            </pre>
          </details>

          <section className="job-match-card" aria-label="Compatibilidad con ofertas de empleo">
            <div className="job-match-card__header">
              <div>
                <h2>Compatibilidad con ofertas de empleo ({jobMatches.length})</h2>
                <p className="job-match-card__subtitle">
                  Compara este CV con tantas ofertas como necesites usando la taxonomía europea ESCO
                  (instantáneo) y, si lo deseas, afinidad temática con IA local en tu navegador.
                </p>
              </div>
              <a
                href={`${SITE_CONFIG.routes.methodology}#fuente-esco-eu`}
                className="badge finding-card__source-link"
              >
                Fuente: ESCO (UE)
              </a>
            </div>

            {jobMatches.length > 0 && (
              <div className="job-matches-stack">
                {jobMatches.map((match, index) => {
                  const isAiBusyHere =
                    activeAiMatchId === match.id &&
                    (aiStatus === 'loading' || aiStatus === 'running')
                  const isAiErrorHere = activeAiMatchId === match.id && aiStatus === 'error'
                  const title = match.jobTitle || `Oferta #${jobMatches.length - index}`

                  return (
                    <article key={match.id} className="job-match-entry">
                      <div className="job-match-entry__top">
                        <div>
                          <h3>{title}</h3>
                          <p className="job-match-entry__meta">
                            Analizada el {formatDateEs(match.computedAt)}
                          </p>
                        </div>
                        <div className="job-match-entry__actions">
                          <button
                            type="button"
                            className="btn btn-sm"
                            aria-label={`Recalcular compatibilidad con ${title}`}
                            onClick={() => void handleRecalculateMatch(match)}
                          >
                            Recalcular
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            aria-label={`Eliminar comparación con ${title}`}
                            onClick={() => void handleDeleteMatch(match.id)}
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>

                      <div className="job-match-scores">
                        <div className="dimension-card">
                          <div className="dimension-card__top">
                            <span className="dimension-card__title">
                              Coincidencia ESCO (skills)
                            </span>
                            <span
                              className={`dimension-card__score is-${scoreTone(match.escoScore)}`}
                            >
                              {match.escoScore}%
                            </span>
                          </div>
                          <progress
                            className={`dimension-bar is-${scoreTone(match.escoScore)}`}
                            value={match.escoScore}
                            max={100}
                            aria-hidden="true"
                          />
                          <p className="dimension-card__summary">
                            {match.escoMatched.length} de{' '}
                            {match.escoMatched.length + match.escoMissing.length} competencias ESCO
                            detectadas en la oferta están en tu CV.
                          </p>
                        </div>

                        <div className="dimension-card">
                          <div className="dimension-card__top">
                            <span className="dimension-card__title">
                              Afinidad temática (IA local)
                            </span>
                            <span
                              className={`dimension-card__score${
                                match.semanticScore !== undefined
                                  ? ` is-${scoreTone(match.semanticScore)}`
                                  : ''
                              }`}
                            >
                              {match.semanticScore !== undefined
                                ? `${match.semanticScore}%`
                                : 'Opcional'}
                            </span>
                          </div>
                          {match.semanticScore !== undefined ? (
                            <>
                              <progress
                                className={`dimension-bar is-${scoreTone(match.semanticScore)}`}
                                value={match.semanticScore}
                                max={100}
                                aria-hidden="true"
                              />
                              <p className="dimension-card__summary">
                                Mide afinidad global de perfil (coseno{' '}
                                {match.semanticRawCosine?.toFixed(2) ?? '—'}), no sustituye revisar
                                los requisitos concretos ausentes arriba.
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="dimension-card__summary">
                                Descarga el modelo multilingüe cuantizado una sola vez (~120 MB) en
                                caché local para estimar afinidad temática global.
                              </p>
                              <button
                                type="button"
                                className="btn btn-primary job-match-ai-btn"
                                onClick={() => handleRunSemanticAi(match)}
                                disabled={isAiBusyHere}
                              >
                                {isAiBusyHere
                                  ? 'Calculando en local...'
                                  : 'Calcular afinidad temática (IA local)'}
                              </button>
                            </>
                          )}
                          <p className="job-match-ai-source">
                            Motor:{' '}
                            <a
                              href="https://huggingface.co/docs/transformers.js"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              @huggingface/transformers
                              <span className="sr-only"> (se abre en una nueva pestaña)</span>
                            </a>
                            {' · '}
                            <a
                              href="https://huggingface.co/Xenova/paraphrase-multilingual-MiniLM-L12-v2"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              modelo multilingüe
                              <span className="sr-only"> (se abre en una nueva pestaña)</span>
                            </a>
                          </p>
                        </div>
                      </div>

                      {isAiBusyHere && (
                        <div className="job-match-ai-status" role="status" aria-live="polite">
                          <span>{aiMessage}</span>
                          <progress
                            className="dimension-bar"
                            value={aiProgress}
                            max={100}
                            aria-label="Progreso de descarga del modelo local"
                          />
                        </div>
                      )}

                      {isAiErrorHere && aiMessage && (
                        <div className="report-export-error" role="alert">
                          {aiMessage}
                        </div>
                      )}

                      <div className="job-match-skills">
                        <div>
                          <h4>Coincidencias detectadas ({match.escoMatched.length})</h4>
                          <div className="job-match-chips">
                            {match.escoMatched.length > 0 ? (
                              match.escoMatched.map((skill) => (
                                <span key={skill} className="severity-pill">
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="dimension-card__summary">
                                Ninguna coincidencia directa encontrada en el subconjunto ESCO.
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <h4>Competencias de la oferta ausentes ({match.escoMissing.length})</h4>
                          <div className="job-match-chips">
                            {match.escoMissing.length > 0 ? (
                              match.escoMissing.map((skill) => (
                                <span key={skill} className="severity-pill is-recommended">
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="dimension-card__summary">
                                No faltan competencias ESCO clave entre las detectadas en la oferta.
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}

            <details className="job-match-form" open={jobMatches.length === 0}>
              <summary>
                {jobMatches.length > 0
                  ? 'Añadir otra oferta de empleo para comparar'
                  : 'Pegar una oferta de empleo'}
              </summary>
              <label htmlFor={jobTitleId} className="job-match-form__label">
                Título o referencia de la oferta (opcional)
              </label>
              <input
                id={jobTitleId}
                type="text"
                className="job-match-form__input"
                placeholder="Ej.: Desarrollador WordPress — Empresa X"
                value={jobTitleDraft}
                maxLength={100}
                onChange={(event) => setJobTitleDraft(event.target.value)}
              />
              <label htmlFor={jobTextareaId} className="job-match-form__label">
                Descripción de la oferta (mínimo 20 caracteres)
              </label>
              <textarea
                id={jobTextareaId}
                className="job-match-form__textarea"
                placeholder="Pega aquí los requisitos, funciones y tecnologías de la oferta..."
                value={jobDraft}
                onChange={(event) => setJobDraft(event.target.value)}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void handleAddJobMatch()}
                disabled={jobDraft.trim().length < 20}
              >
                Añadir comparación en local
              </button>
            </details>
          </section>
        </>
      )}
    </div>
  )
}
