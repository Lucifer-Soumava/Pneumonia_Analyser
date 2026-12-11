import { useCallback, useEffect, useRef, useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { TopHeader } from './components/TopHeader'
import { AnalysisResultCard } from './components/AnalysisResultCard'
import { FileUploadZone } from './components/FileUploadZone'
import { RecentScansView } from './components/RecentScansView'
import { RecentScansStrip } from './components/RecentScansStrip'
import {
  createThumbnailDataUrl,
  loadScanHistory,
  saveScanHistory,
} from './utils/scanHistory'

const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
])

const ACCEPTED_EXTENSIONS = /\.(jpe?g|png|webp|pdf)$/i

function isSupportedFile(file) {
  if (!file) return false
  if (file.type) return ACCEPTED_MIME_TYPES.has(file.type)
  return ACCEPTED_EXTENSIONS.test(file.name || '')
}

export default function App() {
  const [activeTab, setActiveTab] = useState('analysis')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [apiOnline, setApiOnline] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('idle') // idle | uploading | processing | success | error
  const [statusMessage, setStatusMessage] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)

  const [result, setResult] = useState(null)
  const [resultTimestamp, setResultTimestamp] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  const [scanHistory, setScanHistory] = useState(() => loadScanHistory())

  const objectUrlRef = useRef(null)
  const processingTimerRef = useRef(null)

  const revokeObjectUrl = useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
  }, [])

  const checkHealth = useCallback(() => {
    setApiOnline(null)
    fetch('/api/health')
      .then((response) => setApiOnline(response.ok))
      .catch(() => setApiOnline(false))
  }, [])

  useEffect(() => {
    checkHealth()
  }, [checkHealth])

  useEffect(() => {
    return () => {
      revokeObjectUrl()
      if (processingTimerRef.current) {
        clearTimeout(processingTimerRef.current)
      }
    }
  }, [revokeObjectUrl])

  const handleFile = useCallback(
    async (file) => {
      if (!file) return

      if (processingTimerRef.current) {
        clearTimeout(processingTimerRef.current)
        processingTimerRef.current = null
      }

      setSelectedFile({ name: file.name, size: file.size })

      if (!isSupportedFile(file)) {
        setUploadStatus('error')
        setStatusMessage('Please select a JPG, PNG, WEBP, or PDF file.')
        return
      }

      setResult(null)
      setResultTimestamp(null)
      revokeObjectUrl()

      if (file.type !== 'application/pdf') {
        const previewUrl = URL.createObjectURL(file)
        objectUrlRef.current = previewUrl
        setImagePreview(previewUrl)
      } else {
        setImagePreview(null)
      }

      setUploadStatus('uploading')
      setStatusMessage(`Uploading ${file.name}…`)

      processingTimerRef.current = setTimeout(() => {
        setUploadStatus((current) =>
          current === 'uploading' ? 'processing' : current,
        )
        setStatusMessage('Running pneumonia screening model…')
      }, 300)

      const formData = new FormData()
      formData.append('file', file)

      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          body: formData,
        })

        if (processingTimerRef.current) {
          clearTimeout(processingTimerRef.current)
          processingTimerRef.current = null
        }

        const responseText = await response.text()
        let payload = {}

        if (responseText) {
          try {
            payload = JSON.parse(responseText)
          } catch {
            if (response.ok) {
              throw new Error('The analysis server returned an invalid response.')
            }
          }
        }

        if (!response.ok) {
          throw new Error(
            payload.detail ||
              'The analysis server did not return a response. Make sure the backend is running on port 8000.',
          )
        }

        if (!payload.diagnosis || typeof payload.confidence !== 'number') {
          throw new Error('The analysis server returned an incomplete result.')
        }

        const analyzedAt = new Date().toISOString()
        const thumbnail = await createThumbnailDataUrl(file)

        const newEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          fileName: payload.fileName || file.name,
          diagnosis: payload.diagnosis,
          confidence: payload.confidence,
          class: payload.class,
          analyzedAt,
          thumbnail,
        }

        setResult(payload)
        setResultTimestamp(analyzedAt)
        setUploadStatus('success')
        setStatusMessage('Analysis complete.')
        setApiOnline(true)

        setScanHistory((prev) => {
          const next = [newEntry, ...prev].slice(0, 25)
          saveScanHistory(next)
          return next
        })
      } catch (error) {
        if (processingTimerRef.current) {
          clearTimeout(processingTimerRef.current)
          processingTimerRef.current = null
        }
        setUploadStatus('error')
        setStatusMessage(
          error instanceof Error ? error.message : 'Unable to analyze file.',
        )
      }
    },
    [revokeObjectUrl],
  )

  // Support clipboard paste (Ctrl/Cmd + V) for chest X-ray images on the analysis view
  useEffect(() => {
    const handlePaste = (event) => {
      if (activeTab !== 'analysis') return
      const target = event.target
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }

      const files = event.clipboardData?.files
      if (files && files.length > 0) {
        event.preventDefault()
        handleFile(files[0])
      }
    }

    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [activeTab, handleFile])

  const handleClearResult = useCallback(() => {
    revokeObjectUrl()
    setResult(null)
    setResultTimestamp(null)
    setImagePreview(null)
    setSelectedFile(null)
    setUploadStatus('idle')
    setStatusMessage('')
  }, [revokeObjectUrl])

  const handleInspectScan = useCallback(
    (scan) => {
      revokeObjectUrl()
      setResult({
        fileName: scan.fileName,
        diagnosis: scan.diagnosis,
        confidence: scan.confidence,
        class: scan.class,
      })
      setResultTimestamp(scan.analyzedAt)
      setImagePreview(scan.thumbnail || null)
      setSelectedFile(null)
      setUploadStatus('idle')
      setStatusMessage('')
      setActiveTab('analysis')
    },
    [revokeObjectUrl],
  )

  const handleDeleteScan = useCallback((id) => {
    setScanHistory((prev) => {
      const next = prev.filter((item) => item.id !== id)
      saveScanHistory(next)
      return next
    })
  }, [])

  const handleClearHistory = useCallback(() => {
    setScanHistory([])
    saveScanHistory([])
  }, [])

  return (
    <div className="flex min-h-dvh bg-[#F8FAFC] text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        apiOnline={apiOnline}
        onRetryHealth={checkHealth}
        scanCount={scanHistory.length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          activeTab={activeTab}
          sidebarCollapsed={sidebarCollapsed}
          onExpandSidebar={() => setSidebarCollapsed(false)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          <div className="mx-auto w-full max-w-4xl">
            {activeTab === 'analysis' ? (
              <div className="space-y-6">
                {/* Page heading */}
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800">
                    Radiograph Screening
                  </div>
                  <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                    Chest X-Ray Pneumonia Analysis
                  </h1>
                  <p className="max-w-2xl text-sm leading-relaxed text-slate-500">
                    Upload a chest X-ray image to run automated pneumonia classification and review
                    model confidence alongside the radiograph preview.
                  </p>
                </div>

                {/* Analysis result card when present */}
                <div aria-live="polite">
                  {result && (
                    <AnalysisResultCard
                      result={result}
                      imagePreview={imagePreview}
                      timestamp={resultTimestamp}
                      onClear={handleClearResult}
                    />
                  )}
                </div>

                {/* Drag-and-drop file upload */}
                <FileUploadZone
                  status={uploadStatus}
                  isDragging={isDragging}
                  selectedFile={selectedFile}
                  statusMessage={statusMessage}
                  onFileSelect={handleFile}
                  onDragStateChange={setIsDragging}
                  onDismissError={() => {
                    setUploadStatus('idle')
                    setStatusMessage('')
                    setSelectedFile(null)
                  }}
                />

                {/* Compact recent scans preview */}
                <RecentScansStrip
                  scans={scanHistory}
                  onInspectScan={handleInspectScan}
                  onViewAll={() => setActiveTab('history')}
                />
              </div>
            ) : (
              <RecentScansView
                scans={scanHistory}
                onInspectScan={handleInspectScan}
                onDeleteScan={handleDeleteScan}
                onClearHistory={handleClearHistory}
                onStartNewAnalysis={() => setActiveTab('analysis')}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
