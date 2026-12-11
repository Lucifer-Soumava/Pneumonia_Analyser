import { ArrowRight, Clock, FileImage } from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import { formatScanDate } from '../utils/scanHistory'

export function RecentScansStrip({ scans, onInspectScan, onViewAll }) {
  if (!scans || scans.length === 0) return null

  const recentThree = scans.slice(0, 3)

  return (
    <section aria-label="Recent scans preview" className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <span>Recent Scans</span>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 transition-colors hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          <span>View all ({scans.length})</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {recentThree.map((scan) => (
          <button
            key={scan.id}
            type="button"
            onClick={() => onInspectScan(scan)}
            className="group flex items-center gap-3 rounded-xl border border-slate-200/90 bg-white p-3 text-left shadow-2xs transition-all hover:border-teal-300 hover:shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
              {scan.thumbnail ? (
                <img
                  src={scan.thumbnail}
                  alt={scan.fileName || 'Chest X-ray thumbnail'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <FileImage className="h-4 w-4 text-slate-400" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="truncate text-xs font-semibold text-slate-900 group-hover:text-teal-700">
                {scan.fileName || 'chest-xray'}
              </p>
              <div className="flex items-center justify-between gap-2">
                <StatusBadge result={scan} size="sm" />
                <span className="font-mono text-[11px] font-medium tabular-nums text-slate-500">
                  {Number(scan.confidence).toFixed(1)}%
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-400">
                {formatScanDate(scan.analyzedAt)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}

