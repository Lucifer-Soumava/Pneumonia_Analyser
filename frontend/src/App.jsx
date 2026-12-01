import { useEffect, useRef, useState } from 'react'

const ACCEPTED_FILES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

function UploadIcon() {
  return <span aria-hidden="true" className="upload-icon">↥</span>
}

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isDragging, setIsDragging] = useState(false)
  const [apiOnline, setApiOnline] = useState(null)
  const [result, setResult] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [message, setMessage] = useState('Drop a chest X-ray to begin analysis.')
  const inputRef = useRef(null)

  useEffect(() => {
    fetch('/api/health')
      .then((response) => setApiOnline(response.ok))
      .catch(() => setApiOnline(false))
  }, [])

  useEffect(() => () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview)
  }, [imagePreview])

  const handleFile = async (file) => {
    if (!file) return
    if (!ACCEPTED_FILES.includes(file.type)) {
      setMessage('Please drop a JPG, PNG, WEBP, or PDF file.')
      return
    }

    setResult(null)
    setImagePreview(URL.createObjectURL(file))
    setMessage(`Uploading ${file.name}…`)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/analyze', { method: 'POST', body: formData })
      const responseText = await response.text()
      let payload = {}

      if (responseText) {
        try {
          payload = JSON.parse(responseText)
        } catch {
          if (response.ok) throw new Error('The analysis server returned an invalid response.')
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
      setResult(payload)
      setMessage('Analysis complete.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <div className={`app-shell ${sidebarOpen ? '' : 'sidebar-closed'}`}>
      <aside className="sidebar" aria-label="Navigation">
        <div className="brand"><span className="brand-mark">✦</span><span>Pneumo<span>AI</span></span></div>
        <nav>
          <button className="nav-item active"><span>⌂</span> New analysis</button>
          <button className="nav-item"><span>◷</span> Recent scans</button>
        </nav>
        <div className="sidebar-footer">
          <div className="status-dot" />
          <span>{apiOnline === null ? 'Connecting…' : apiOnline ? 'API connected' : 'API offline'}</span>
        </div>
      </aside>

      <main className="workspace">
        <header>
          <button className="menu-button" onClick={() => setSidebarOpen((open) => !open)} aria-label="Toggle sidebar">☰</button>
          <div className="header-copy"><span>Clinical support tool</span><small>For research use only</small></div>
        </header>

        <section className="hero" aria-live="polite">
          <div className="eyebrow">XRAY INTELLIGENCE</div>
          <h1>Bring clarity to every chest X-ray.</h1>
          <p>Drop an image or PDF below to receive an AI-assisted pneumonia assessment.</p>
          {result && (
            <article className={`result-card ${result.class}`}>
              <div className="result-content">
                <div className="scan-preview">
                  <img src={imagePreview} alt={`Uploaded chest X-ray: ${result.fileName}`} />
                </div>
                <div className="result-response">
                  <h2>{result.diagnosis}</h2>
                  <div className="confidence-heading">
                    <span>Confidence level</span>
                    <strong>{result.confidence}%</strong>
                  </div>
                  <div className="confidence-track" role="progressbar" aria-label="Confidence level" aria-valuemin="0" aria-valuemax="100" aria-valuenow={result.confidence}>
                    <span style={{ width: `${result.confidence}%` }} />
                  </div>
                </div>
              </div>
              <p className="medical-disclaimer">This response is purely statistical please check a doctor for more thorough treatment</p>
            </article>
          )}
          {!result && <p className="message">{message}</p>}
        </section>

        <section className="drop-zone-wrapper">
          <div
            className={`drop-zone ${isDragging ? 'dragging' : ''}`}
            onDragEnter={(event) => { event.preventDefault(); setIsDragging(true) }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => { event.preventDefault(); setIsDragging(false); handleFile(event.dataTransfer.files[0]) }}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex="0"
            onKeyDown={(event) => event.key === 'Enter' && inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => handleFile(event.target.files[0])} />
            <UploadIcon />
            <div><strong>Drop X-ray image or PDF here</strong><span>JPG, PNG, WEBP, or PDF · Click to browse</span></div>
            <kbd>⌘ V</kbd>
          </div>
          <p className="privacy-note">Your file is processed only for this analysis and is not stored.</p>
        </section>
      </main>
    </div>
  )
}
