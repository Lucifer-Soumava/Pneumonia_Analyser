import { useEffect } from 'react'
import {
  Activity,
  Clock,
  FilePlus2,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  {
    id: 'analysis',
    label: 'New Analysis',
    icon: FilePlus2,
  },
  {
    id: 'history',
    label: 'Recent Scans',
    icon: Clock,
  },
]

export function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  apiOnline,
  onRetryHealth,
  scanCount,
}) {
  useEffect(() => {
    if (!mobileOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseMobile()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen, onCloseMobile])

  const handleNavClick = (tabId) => {
    onSelectTab(tabId)
    if (mobileOpen) {
      onCloseMobile()
    }
  }

  const renderSidebarBody = (isMobileDrawer = false) => {
    const isCompact = !isMobileDrawer && collapsed

    return (
      <div className="flex h-full flex-col bg-white border-r border-slate-200/90">
        {/* Brand header */}
        <div
          className={`flex h-16 items-center border-b border-slate-100 px-4 ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <div className="flex items-baseline gap-0.5 text-base font-semibold tracking-tight text-slate-900">
                  <span>Pneumo</span>
                  <span className="text-teal-600">AI</span>
                </div>
                <p className="truncate text-[11px] font-medium text-slate-400">
                  Thoracic Screening
                </p>
              </div>
            )}
          </div>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              </button>
            )
          )}
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1.5 px-3 py-4" aria-label="Primary">
          {!isCompact && (
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Workspace
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            const showCount = item.id === 'history' && scanCount > 0

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={isCompact ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                  isCompact ? 'justify-center px-0' : 'justify-between'
                } ${
                  isActive
                    ? 'bg-teal-50/90 text-teal-800 ring-1 ring-inset ring-teal-200/70'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                      isActive
                        ? 'text-teal-600'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                    aria-hidden="true"
                  />
                  {!isCompact && <span>{item.label}</span>}
                </span>

                {!isCompact && showCount && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                      isActive
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {scanCount}
                  </span>
                )}
              </button>
            )
          })}

          {isCompact && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </nav>

        {/* Bottom API connection status */}
        <div className="border-t border-slate-100 p-3">
          <div
            className={`flex items-center rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2.5 ${
              isCompact ? 'justify-center px-0' : 'justify-between gap-2'
            }`}
            title={
              apiOnline === null
                ? 'Checking API connection…'
                : apiOnline
                ? 'API connected (FastAPI :8000)'
                : 'API offline — click to retry'
            }
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  apiOnline === null
                    ? 'bg-amber-400 animate-pulse'
                    : apiOnline
                    ? 'bg-emerald-500 ring-4 ring-emerald-500/15'
                    : 'bg-rose-500 ring-4 ring-rose-500/15'
                }`}
                aria-hidden="true"
              />
              {!isCompact && (
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-700">
                    {apiOnline === null
                      ? 'Connecting…'
                      : apiOnline
                      ? 'API Connected'
                      : 'API Offline'}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">
                    {apiOnline === null
                      ? 'Checking backend'
                      : apiOnline
                      ? 'Inference ready'
                      : 'Port 8000 unreachable'}
                  </p>
                </div>
              )}
            </div>

            {!isCompact && apiOnline === false && (
              <button
                type="button"
                onClick={onRetryHealth}
                aria-label="Retry API connection"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Desktop persistent collapsible sidebar */}
      <aside
        aria-label="Sidebar navigation"
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-dvh">{renderSidebarBody(false)}</div>
      </aside>

      {/* Mobile responsive navigation drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/35 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-dvh w-72 max-w-[85vw] shadow-xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  )
}

