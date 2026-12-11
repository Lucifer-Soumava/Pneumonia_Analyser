import { useEffect, useRef, useState } from 'react'
import {
  Calendar,
  FileImage,
  Info,
  Maximize2,
  RotateCcw,
  X,
} from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import { formatScanDate, getClinicalLabel } from '../utils/scanHistory'

export function AnalysisResultCard({
  result,
  imagePreview,
  timestamp,
  onClear,
}) {
  const [zoomOpen, setZoomOpen] = useState(false)
  const dialogRef = useRef(null)

  const { isPositive, title, rawDiagnosis } = getClinicalLabel(result)
  const confidenceValue =
    typeof result.confidence === 'number'
      ? Math.max(0, Math.min(100, result.confidence))
      : 0

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (zoomOpen && !dialog.open) {
      dialog.showModal()
    } else if (!zoomOpen && dialog.open) {
      dialog.close()
    }
  }, [zoomOpen])

  return (
    <>
      <article
        aria-label="Analysis Result"
        className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                isPositive ? 'bg-rose-500' : 'bg-teal-600'
              }`}
              aria-hidden="true"
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Screening Result
            </span>
            {result.fileName && (
              <>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="truncate text-xs font-medium text-slate-600 max-w-[200px] sm:max-w-xs">
                  {result.fileName}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <StatusBadge result={result} />
            {onClear && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Content body */}
        <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 md:grid-cols-[240px_1fr] lg:grid-cols-[260px_1fr] md:items-center">
          {/* Radiograph preview */}
          <div className="group relative flex h-60 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-950 md:h-64">
            {imagePreview ? (
              <>
                <img
                  src={imagePreview}
                  alt={`Chest X-ray preview: ${result.fileName || 'uploaded scan'}`}
                  className="h-full w-full object-contain p-1.5"
                />
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Inspect chest X-ray full size"
                  title="Inspect larger preview"
                  className="absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900/80 text-white opacity-90 ring-1 ring-white/15 transition-opacity hover:bg-slate-900 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-400">
                <FileImage className="h-8 w-8" aria-hidden="true" />
                <span className="text-xs">Preview unavailable</span>
              </div>
            )}
          </div>

          {/* Assessment metrics */}
          <div className="min-w-0 space-y-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Classification Outcome
              </p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[26px]">
                  {title}
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  ({rawDiagnosis})
                </span>
              </div>
            </div>

            {/* Confidence bar */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <label
                  htmlFor="confidence-meter"
                  className="text-xs font-medium text-slate-600"
                >
                  Model Confidence
                </label>
                <span className="font-mono text-lg font-semibold tabular-nums text-slate-900">
                  {confidenceValue.toFixed(2).replace(/\.00$/, '')}%
                </span>
              </div>

              <progress
                id="confidence-meter"
                className="confidence-progress block h-2.5 w-full"
                value={confidenceValue}
                max={100}
                data-tone={result.class === 'pneumonia' ? 'pneumonia' : 'normal'}
                aria-label={`Model confidence ${confidenceValue}%`}
              />

              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span>0%</span>
                <span>Decision threshold: 50%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Metadata row */}
            <dl className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
              <div className="flex items-center gap-2 text-slate-600">
                <FileImage className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <dt className="text-slate-400">File:</dt>
                <dd className="truncate font-medium text-slate-700">
                  {result.fileName || 'chest-xray'}
                </dd>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <dt className="text-slate-400">Analyzed:</dt>
                <dd className="truncate font-medium text-slate-700">
                  {formatScanDate(timestamp)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Clinical disclaimer */}
        <footer className="flex items-start gap-2.5 border-t border-slate-200/80 bg-slate-50/80 px-5 py-3 text-xs leading-relaxed text-slate-500 sm:px-6">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <p>
            This response is purely statistical and intended for research decision support only.
            Please consult a qualified physician for clinical diagnosis and treatment.
          </p>
        </footer>
      </article>

      {/* Radiograph zoom modal */}
      <dialog
        ref={dialogRef}
        onClose={() => setZoomOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setZoomOpen(false)
        }}
        aria-label="Expanded chest X-ray preview"
        className="m-auto max-h-[90dvh] w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/50"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {result.fileName || 'Chest X-Ray Preview'}
            </h3>
            <p className="text-xs text-slate-500">
              {title} · {confidenceValue}% confidence
            </p>
          </div>
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close preview"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex max-h-[75dvh] items-center justify-center bg-slate-950 p-4">
          {imagePreview && (
            <img
              src={imagePreview}
              alt={`Expanded chest X-ray: ${result.fileName || 'scan'}`}
              className="max-h-[70dvh] w-auto object-contain"
            />
          )}
        </div>
      </dialog>
    </>
  )
}

