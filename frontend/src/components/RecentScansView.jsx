import { useMemo, useState } from 'react'
import {
  Clock,
  Eye,
  FileImage,
  FilePlus2,
  Search,
  Trash2,
} from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import { formatScanDate } from '../utils/scanHistory'

const FILTER_OPTIONS = [
  { id: 'all', label: 'All scans' },
  { id: 'normal', label: 'Normal' },
  { id: 'pneumonia', label: 'Pneumonia Positive' },
]

export function RecentScansView({
  scans,
  onInspectScan,
  onDeleteScan,
  onClearHistory,
  onStartNewAnalysis,
}) {
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => {
    const positive = scans.filter((s) => s.class === 'pneumonia').length
    const normal = scans.length - positive
    return { total: scans.length, positive, normal }
  }, [scans])

  const filteredScans = useMemo(() => {
    const q = query.trim().toLowerCase()
    return scans.filter((scan) => {
      if (filter === 'pneumonia' && scan.class !== 'pneumonia') return false
      if (filter === 'normal' && scan.class === 'pneumonia') return false
      if (q && !(scan.fileName || '').toLowerCase().includes(q)) return false
      return true
    })
  }, [scans, filter, query])

  if (scans.length === 0) {
    return (
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Recent Scans
          </h1>
          <p className="text-sm text-slate-500">
            Review chest X-ray analyses completed in this browser.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-2xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No recent scans yet
          </h2>
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">
            Completed chest X-ray assessments will appear here automatically so you can revisit
            results, confidence scores, and previews.
          </p>
          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>Analyze a chest X-ray</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Recent Scans
          </h1>
          <p className="text-sm text-slate-500">
            Local session history of analyzed radiographs ({counts.total} total).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-medium text-white shadow-2xs transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New analysis</span>
          </button>
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear history</span>
          </button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-medium text-slate-500">Total Analyzed</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {counts.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-medium text-slate-500">Normal</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-teal-700">
            {counts.normal}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-2xs">
          <p className="text-xs font-medium text-slate-500">Pneumonia Positive</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-rose-700">
            {counts.positive}
          </p>
        </div>
      </div>

      {/* Controls: filter & search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs"
          role="group"
          aria-label="Filter scans by result"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = filter === option.id
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setFilter(option.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-200/70'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by filename…"
            aria-label="Filter scans by filename"
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/15"
          />
        </div>
      </div>

      {/* Scan list */}
      {filteredScans.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            No scans match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all')
              setQuery('')
            }}
            className="mt-2 text-xs font-medium text-teal-700 hover:text-teal-800"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <ul className="divide-y divide-slate-100">
            {filteredScans.map((scan) => {
              const isPositive = scan.class === 'pneumonia'
              const confidence =
                typeof scan.confidence === 'number'
                  ? Math.max(0, Math.min(100, scan.confidence))
                  : 0

              return (
                <li
                  key={scan.id}
                  className="flex flex-col gap-4 px-4 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {/* Thumbnail */}
                    <button
                      type="button"
                      onClick={() => onInspectScan(scan)}
                      className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                      aria-label={`Inspect ${scan.fileName || 'scan'}`}
                    >
                      {scan.thumbnail ? (
                        <img
                          src={scan.thumbnail}
                          alt={scan.fileName || 'Chest X-ray thumbnail'}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <FileImage className="h-5 w-5 text-slate-400" aria-hidden="true" />
                      )}
                    </button>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectScan(scan)}
                          className="truncate text-left text-sm font-semibold text-slate-900 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                        >
                          {scan.fileName || 'chest-xray'}
                        </button>
                        <StatusBadge result={scan} size="sm" />
                      </div>
                      <p className="text-xs text-slate-500">
                        {formatScanDate(scan.analyzedAt)}
                      </p>
                    </div>
                  </div>

                  {/* Confidence + actions */}
                  <div className="flex items-center justify-between gap-5 sm:justify-end">
                    <div className="w-36 space-y-1">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="text-slate-400">Confidence</span>
                        <span className="font-mono font-semibold tabular-nums text-slate-800">
                          {confidence.toFixed(2).replace(/\.00$/, '')}%
                        </span>
                      </div>
                      <progress
                        className="confidence-progress block h-1.5 w-full"
                        value={confidence}
                        max={100}
                        data-tone={isPositive ? 'pneumonia' : 'normal'}
                        aria-label={`Confidence ${confidence}%`}
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onInspectScan(scan)}
                        title="Open analysis result"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50/60 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteScan(scan.id)}
                        aria-label={`Remove ${scan.fileName || 'scan'} from history`}
                        title="Remove from history"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

