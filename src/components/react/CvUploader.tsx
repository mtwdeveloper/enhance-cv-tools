import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
} from 'react'
import { SITE_CONFIG } from '../../config/site'
import { analyzeCv } from '../../engine/analyzeCv'
import {
  DocxExtractionError,
  MAX_DOCX_SIZE_BYTES,
  extractDocxDocument,
} from '../../engine/docx/extractDocx'
import { matchJobWithEsco } from '../../engine/matching/matchJob'
import {
  MAX_PDF_SIZE_BYTES,
  PdfExtractionError,
  extractPdfDocument,
} from '../../engine/pdf/extractPdf'
import { saveLocalReport } from '../../engine/storage/localReport'
import type { AuditReport } from '../../engine/types'
import './CvUploader.scss'

type UploadMode = 'file' | 'text'

const MIN_TEXT_LENGTH = 40
const MIN_JOB_LENGTH = 20

interface CvUploaderProps {
  /** Cuando se usa embebido dentro de «Mis CVs» (/informe) */
  embedded?: boolean
  /** Callback al crear y guardar un nuevo análisis en IndexedDB */
  onReportCreated?: (report: AuditReport) => void
}

export default function CvUploader({ embedded = false, onReportCreated }: CvUploaderProps) {
  const [mode, setMode] = useState<UploadMode>('file')
  const [cvLabel, setCvLabel] = useState('')
  const [pastedText, setPastedText] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [completedReport, setCompletedReport] = useState<AuditReport | null>(null)

  const labelInputId = useId()
  const fileTabId = useId()
  const textTabId = useId()
  const filePanelId = useId()
  const textPanelId = useId()
  const fileInputId = useId()
  const textareaId = useId()
  const jobTitleInputId = useId()
  const jobInputId = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const fileTabRef = useRef<HTMLButtonElement>(null)
  const textTabRef = useRef<HTMLButtonElement>(null)

  async function finalizeAnalysis(report: AuditReport): Promise<void> {
    const cleanLabel = cvLabel.trim() || report.fileName || undefined
    const trimmedJob = jobDescription.trim()
    const jobMatches =
      trimmedJob.length >= MIN_JOB_LENGTH
        ? [
            matchJobWithEsco(report.extractedText, trimmedJob, SITE_CONFIG.defaultLocale, {
              jobTitle,
            }),
          ]
        : []

    const enrichedReport: AuditReport = {
      ...report,
      label: cleanLabel,
      jobMatches,
    }

    await saveLocalReport(enrichedReport)

    if (onReportCreated) {
      setCvLabel('')
      setPastedText('')
      setJobTitle('')
      setJobDescription('')
      setCompletedReport(null)
      onReportCreated(enrichedReport)
      return
    }

    setCompletedReport(enrichedReport)
  }

  async function handleDocumentFile(file: File): Promise<void> {
    setErrorMessage(null)
    setCompletedReport(null)

    const lowerName = file.name.toLowerCase()
    const isDocx =
      lowerName.endsWith('.docx') ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    const maxBytes = isDocx ? MAX_DOCX_SIZE_BYTES : MAX_PDF_SIZE_BYTES

    if (file.size > maxBytes) {
      setErrorMessage(
        'El archivo supera el límite de 10 MB. Prueba a comprimirlo o pegar el texto.'
      )
      return
    }

    setIsProcessing(true)
    try {
      const doc = isDocx
        ? await extractDocxDocument(file, SITE_CONFIG.defaultLocale)
        : await extractPdfDocument(file, SITE_CONFIG.defaultLocale)
      const report = analyzeCv(doc)
      await finalizeAnalysis(report)
    } catch (error) {
      if (error instanceof PdfExtractionError || error instanceof DocxExtractionError) {
        setErrorMessage(error.message)
      } else {
        setErrorMessage(
          'Ocurrió un error al procesar el archivo en local. Prueba a pegar el texto del CV.'
        )
      }
    } finally {
      setIsProcessing(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0]
    if (file) {
      void handleDocumentFile(file)
    }
  }

  function handleDragOver(event: DragEvent<HTMLLabelElement>): void {
    event.preventDefault()
    if (!isDragging) setIsDragging(true)
  }

  function handleDragLeave(event: DragEvent<HTMLLabelElement>): void {
    event.preventDefault()
    setIsDragging(false)
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>): void {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file) {
      void handleDocumentFile(file)
    }
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (
      event.key !== 'ArrowRight' &&
      event.key !== 'ArrowLeft' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return
    }
    event.preventDefault()
    let nextMode: UploadMode = mode
    if (event.key === 'Home') {
      nextMode = 'file'
    } else if (event.key === 'End') {
      nextMode = 'text'
    } else {
      nextMode = mode === 'file' ? 'text' : 'file'
    }
    setMode(nextMode)
    setErrorMessage(null)
    if (nextMode === 'file') {
      fileTabRef.current?.focus()
    } else {
      textTabRef.current?.focus()
    }
  }

  async function handleAnalyzeText(): Promise<void> {
    setErrorMessage(null)
    setCompletedReport(null)

    const trimmed = pastedText.trim()
    if (trimmed.length < MIN_TEXT_LENGTH) {
      setErrorMessage(
        'Pega al menos unas líneas de tu currículum (mínimo 40 caracteres) para poder evaluarlo.'
      )
      return
    }

    setIsProcessing(true)
    try {
      const report = analyzeCv({
        text: trimmed,
        sourceType: 'text',
        locale: SITE_CONFIG.defaultLocale,
      })
      await finalizeAnalysis(report)
    } catch {
      setErrorMessage(
        'No se pudo guardar el informe en tu navegador. Comprueba que IndexedDB no esté bloqueado.'
      )
    } finally {
      setIsProcessing(false)
    }
  }

  function handleReset(): void {
    setCompletedReport(null)
    setErrorMessage(null)
  }

  const reportUrl = completedReport
    ? `${SITE_CONFIG.routes.report}?id=${encodeURIComponent(completedReport.id)}`
    : SITE_CONFIG.routes.report

  return (
    <div className={`uploader${embedded ? ' uploader--embedded' : ''}`}>
      {!completedReport && (
        <div className="uploader__meta-field">
          <label htmlFor={labelInputId} className="uploader__label">
            Nombre para guardar este CV (opcional)
          </label>
          <input
            id={labelInputId}
            type="text"
            className="uploader__text-input"
            placeholder="Ej.: Desarrollo Web, Diseño editorial, Posproducción..."
            value={cvLabel}
            maxLength={80}
            onChange={(event) => setCvLabel(event.target.value)}
            disabled={isProcessing}
          />
        </div>
      )}

      {!completedReport && (
        <div
          className="uploader__tabs"
          role="tablist"
          aria-label="Método de entrada"
          onKeyDown={handleTabKeyDown}
        >
          <button
            ref={fileTabRef}
            id={fileTabId}
            type="button"
            role="tab"
            aria-selected={mode === 'file'}
            aria-controls={filePanelId}
            tabIndex={mode === 'file' ? 0 : -1}
            className={`uploader__tab${mode === 'file' ? ' is-active' : ''}`}
            onClick={() => {
              setMode('file')
              setErrorMessage(null)
            }}
          >
            Subir PDF o DOCX
          </button>
          <button
            ref={textTabRef}
            id={textTabId}
            type="button"
            role="tab"
            aria-selected={mode === 'text'}
            aria-controls={textPanelId}
            tabIndex={mode === 'text' ? 0 : -1}
            className={`uploader__tab${mode === 'text' ? ' is-active' : ''}`}
            onClick={() => {
              setMode('text')
              setErrorMessage(null)
            }}
          >
            Pegar texto
          </button>
        </div>
      )}

      {!completedReport && mode === 'file' && (
        <div id={filePanelId} role="tabpanel" aria-labelledby={fileTabId}>
          <label
            htmlFor={fileInputId}
            className={`uploader__dropzone${isDragging ? ' is-dragging' : ''}${isProcessing ? ' is-disabled' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              id={fileInputId}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="uploader__file-input"
              onChange={handleFileChange}
              disabled={isProcessing}
            />
            <span className="uploader__icon" aria-hidden="true">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="M12 16V4M12 4l-4 4M12 4l4 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" />
              </svg>
            </span>
            <span className="uploader__drop-title">
              Arrastra tu CV en PDF o DOCX aquí o haz clic para seleccionarlo
            </span>
            <span id={`${fileInputId}-hint`} className="uploader__drop-hint">
              Máximo 10 MB · Procesamiento local en tu navegador · Nunca se sube a ningún servidor
            </span>
          </label>
        </div>
      )}

      {!completedReport && mode === 'text' && (
        <div
          id={textPanelId}
          role="tabpanel"
          aria-labelledby={textTabId}
          className="uploader__textarea-wrap"
        >
          <label htmlFor={textareaId} className="uploader__label">
            Pega el contenido completo de tu currículum
          </label>
          <textarea
            id={textareaId}
            className="uploader__textarea"
            placeholder="Ejemplo: Nombre, email, perfil profesional, experiencia con viñetas, formación, competencias, idiomas..."
            value={pastedText}
            onChange={(event) => setPastedText(event.target.value)}
            disabled={isProcessing}
          />
          <div className="uploader__actions">
            <span className="uploader__char-count">{pastedText.trim().length} caracteres</span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void handleAnalyzeText()}
              disabled={isProcessing}
            >
              Analizar texto en local
            </button>
          </div>
        </div>
      )}

      {!completedReport && (
        <details className="uploader__job-details">
          <summary>Comparar con una oferta de empleo (opcional)</summary>
          <div className="uploader__textarea-wrap">
            <label htmlFor={jobTitleInputId} className="uploader__label">
              Título o referencia de la oferta (opcional)
            </label>
            <input
              id={jobTitleInputId}
              type="text"
              className="uploader__text-input"
              placeholder="Ej.: Desarrollador Frontend — Empresa X"
              value={jobTitle}
              maxLength={100}
              onChange={(event) => setJobTitle(event.target.value)}
              disabled={isProcessing}
            />
            <label htmlFor={jobInputId} className="uploader__label">
              Pega la descripción de la oferta para medir compatibilidad ESCO (y opcionalmente con
              IA local)
            </label>
            <textarea
              id={jobInputId}
              className="uploader__textarea uploader__textarea--compact"
              placeholder="Requisitos, tecnologías, idiomas, responsabilidades de la oferta..."
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
              disabled={isProcessing}
            />
          </div>
        </details>
      )}

      {isProcessing && (
        <div className="uploader__loading" role="status" aria-live="polite">
          <span>Analizando tu currículum en local...</span>
        </div>
      )}

      {errorMessage && (
        <div className="uploader__error" role="alert">
          {errorMessage}
        </div>
      )}

      {completedReport && (
        <div className="uploader__ready" role="status" aria-live="polite">
          <div className="uploader__ready-top">
            <div>
              <p className="uploader__ready-title">Análisis completado en local</p>
              <p className="uploader__ready-summary">
                {completedReport.fileName
                  ? `Archivo analizado: ${completedReport.fileName}`
                  : 'Texto analizado desde tu navegador'}
                {' · '}
                {completedReport.metrics.wordCount} palabras
              </p>
            </div>
            <div
              className="uploader__score-pill"
              aria-label={`Puntuación global: ${completedReport.overallScore} sobre 100`}
            >
              <span className="uploader__score-value">{completedReport.overallScore}</span>
              <span className="uploader__score-max">/100</span>
            </div>
          </div>

          <div className="uploader__counts">
            {completedReport.counts.critical > 0 && (
              <span className="uploader__count uploader__count--critical">
                {completedReport.counts.critical} crítico
                {completedReport.counts.critical === 1 ? '' : 's'}
              </span>
            )}
            <span className="uploader__count uploader__count--recommended">
              {completedReport.counts.recommended} recomendado
              {completedReport.counts.recommended === 1 ? '' : 's'}
            </span>
            <span className="uploader__count uploader__count--good">
              {completedReport.counts.good} punto{completedReport.counts.good === 1 ? '' : 's'}{' '}
              fuerte{completedReport.counts.good === 1 ? '' : 's'}
            </span>
            {completedReport.jobMatches && completedReport.jobMatches.length > 0 && (
              <span className="uploader__count">
                Oferta ESCO: {completedReport.jobMatches[0].escoScore}%
              </span>
            )}
          </div>

          <div className="uploader__ready-actions">
            <a
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Abrir informe en nueva pestaña
            </a>
            <a href={reportUrl} className="btn">
              Ver aquí
            </a>
            <button type="button" className="btn" onClick={handleReset}>
              Analizar otro CV
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
