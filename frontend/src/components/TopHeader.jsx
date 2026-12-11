import { Menu, PanelLeftOpen, ShieldCheck } from 'lucide-react'

export function TopHeader({
  activeTab,
  sidebarCollapsed,
  onExpandSidebar,
  onOpenMobileMenu,
}) {
  const sectionLabel = activeTab === 'history' ? 'Recent Scans' : 'New Analysis'

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/90 bg-white/95 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 lg:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        {sidebarCollapsed && (
          <button
            type="button"
            onClick={onExpandSidebar}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        <div className="flex items-center gap-2 text-sm">
          <span className="hidden sm:inline font-medium text-slate-400">PneumoAI</span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-slate-800">{sectionLabel}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
        <ShieldCheck className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
        <span className="hidden sm:inline">Clinical Support Tool ·</span>
        <span className="text-slate-500">Research Use Only</span>
      </div>
    </header>
  )
}

