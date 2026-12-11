const STORAGE_KEY = 'pneumoai_scan_history_v1'
const MAX_HISTORY_ITEMS = 25

/**
 * Load persisted scan history from localStorage.
 * @returns {Array<object>}
 */
export function loadScanHistory() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Persist scan history to localStorage safely.
 * @param {Array<object>} items
 */
export function saveScanHistory(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS)))
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

/**
 * Generate a compact JPEG data URL thumbnail for an image file so history persists across reloads.
 * @param {File} file
 * @param {number} maxDimension
 * @returns {Promise<string | null>}
 */
export function createThumbnailDataUrl(file, maxDimension = 240) {
  if (!file || !file.type.startsWith('image/')) {
    return Promise.resolve(null)
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      try {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(null)
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      } catch {
        resolve(null)
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(null)
    }

    img.src = objectUrl
  })
}

/**
 * Format bytes into a human-readable file size.
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/**
 * Format an ISO timestamp for clinical scan logs.
 * @param {string} isoString
 * @returns {string}
 */
export function formatScanDate(isoString) {
  if (!isoString) return 'Just now'
  try {
    const date = new Date(isoString)
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date)
  } catch {
    return isoString
  }
}

/**
 * Normalize backend diagnosis payload into consistent clinical display metadata.
 * @param {{ class?: string, diagnosis?: string }} result
 */
export function getClinicalLabel(result) {
  const isPositive = result?.class === 'pneumonia'
  return {
    isPositive,
    title: isPositive ? 'Pneumonia Positive' : 'Normal',
    rawDiagnosis: result?.diagnosis || (isPositive ? 'Pneumonia positive' : 'Pneumonia negative'),
  }
}

