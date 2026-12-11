import { useRef } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  FolderOpen,
  Loader2,
  Lock,
  Upload,
} from 'lucide-react'
import { formatFileSize } from '../utils/scanHistory'

const FORMAT_BADGES = ['JPG', 'PNG', 'WEBP', 'PDF']

export function FileUploadZone({
  status,
  isDragging,
  selectedFile,
  statusMessage,
  onFileSelect,
  onDragStateChange,
  onDismissError,
}) {
  const inputRef = useRef(null)
  const isBusy = status === 'uploading' || status === 'processing'

  const openFilePicker = () => {
    if (isBusy) return
    inputRef.current?.click()
  }

  const handleInputChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) onFileSelect(file)
  }

  const handleDragEnter = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!isBusy) onDragStateChange(true)
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!isBusy && !isDragging) onDragStateChange(true)
  }

  const handleDragLeave = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!event.currentTarget.contains(event.relatedTarget)) {
      onDragStateChange(false)
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    onDragStateChange(false)
    if (isBusy) return
    const file = event.dataTransfer.files?.[0]
    if (file) onFileSelect(file)
  }

  const containerStateClasses = isDragging
    ? 'border-teal-500 bg-teal-50/50 ring-4 ring-teal-500/10'
    : status === 'error'
    ? 'border-rose-300 bg-white hover:border-rose-400'
    : status === 'success'
    ? 'border-teal-300 bg-white hover:border-teal-400'
    : 'border-slate-300 bg-white hover:border-teal-400 hover:bg-slate-50/40'

  return (
    <section aria-label="Upload chest X-ray" className="space-y-3">
      <div
        role="button"
        tabIndex={isBusy ? -1 : 0}
        aria-disabled={isBusy}
        aria-label="Upload chest X-ray image or PDF. Drop a file here or press Enter to browse."
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={openFilePicker}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            openFilePicker()
          }
        }}
        className={`relative rounded-2xl border-2 border-dashed px-6 py-7 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
          isBusy ? 'cursor-wait opacity-90' : 'cursor-pointer'
        } ${containerStateClasses}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={handleInputChange}
          className="sr-only"
          tabIndex={-1}
        />

        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            {/* State icon */}
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                isDragging
                  ? 'border-teal-200 bg-teal-100 text-teal-700'
                  : isBusy
                  ? 'border-teal-200 bg-teal-50 text-teal-600'
                  : status === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : status === 'success'
                  ? 'border-teal-200 bg-teal-50 text-teal-600'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              {isBusy ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : status === 'error' ? (
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
              ) : status === 'success' ? (
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Upload className="h-5 w-5" aria-hidden="true" />
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-slate-900">
                {isDragging
                  ? 'Release file to start screening'
                  : status === 'uploading'
                  ? 'Uploading chest X-ray…'
                  : status === 'processing'
                  ? 'Running pneumonia classification…'
                  : status === 'success'
                  ? 'Analysis complete — drop another scan anytime'
                  : 'Drop chest X-ray image or PDF here'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                <span className="text-xs text-slate-500">Supported formats:</span>
                {FORMAT_BADGES.map((format) => (
                  <span
                    key={format}
                    className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600"
                  >
                    {format}
                  </span>
                ))}
                <span className="hidden md:inline-flex items-center gap-1 pl-1 text-xs text-slate-400">
                  <span>·</span>
                  <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                    Ctrl/⌘ V
                  </kbd>
                  <span>to paste</span>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={(event) => {
              event.stopPropagation()
              openFilePicker()
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-2xs transition-colors hover:border-teal-300 hover:bg-teal-50/60 hover:text-teal-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <FolderOpen className="h-4 w-4 text-teal-600" aria-hidden="true" />
            <span>{isBusy ? 'Processing…' : 'Browse files'}</span>
          </button>
        </div>

        {/* Selected file feedback strip */}
        {selectedFile && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="truncate font-medium text-slate-700">
                {selectedFile.name}
              </span>
              {selectedFile.size > 0 && (
                <span className="shrink-0 font-mono text-slate-400">
                  {formatFileSize(selectedFile.size)}
                </span>
              )}
            </div>
            <span
              className={`font-medium ${
                status === 'error'
                  ? 'text-rose-600'
                  : status === 'success'
                  ? 'text-teal-700'
                  : 'text-slate-600'
              }`}
            >
              {statusMessage}
            </span>
          </div>
        )}
      </div>

      {/* Explicit error feedback banner when error occurs without/with file */}
      {status === 'error' && statusMessage && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-xs text-rose-800"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <p className="leading-relaxed">{statusMessage}</p>
          </div>
          {onDismissError && (
            <button
              type="button"
              onClick={onDismissError}
              className="shrink-0 rounded-md px-2 py-0.5 font-medium text-rose-700 hover:bg-rose-100"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-400">
        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          Uploaded radiographs are held in memory solely for inference and are not stored on the server.
        </span>
      </p>
    </section>
  )
}

