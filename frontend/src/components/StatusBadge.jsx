import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { getClinicalLabel } from '../utils/scanHistory'

export function StatusBadge({ result, size = 'md' }) {
  const { isPositive, title } = getClinicalLabel(result)

  const sizeClasses =
    size === 'sm'
      ? 'px-2.5 py-0.5 text-xs gap-1.5'
      : 'px-3 py-1 text-xs font-medium gap-1.5'

  if (isPositive) {
    return (
      <span
        className={`inline-flex items-center rounded-full border border-rose-200 bg-rose-50 font-medium text-rose-700 ${sizeClasses}`}
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
        <span>{title}</span>
      </span>
    )
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border border-teal-200 bg-teal-50 font-medium text-teal-800 ${sizeClasses}`}
    >
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
      <span>{title}</span>
    </span>
  )
}
