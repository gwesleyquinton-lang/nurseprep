'use client'
import { useEffect, useState } from 'react'
import { Home, Layers, BookOpen, BarChart2, Settings, Pill } from 'lucide-react'

const NAV = [
  { id: 'home',       label: 'Home',        Icon: Home      },
  { id: 'flashcards', label: 'Flashcards',  Icon: Layers    },
  { id: 'nclex',      label: 'NCLEX Prep',  Icon: BookOpen  },
  { id: 'progress',   label: 'Progress',    Icon: BarChart2 },
  { id: 'settings',   label: 'Settings',    Icon: Settings  },
]

export default function Sidebar({ state, dispatch, open, onClose }: {
  state: any; dispatch: any; open: boolean; onClose: () => void
}) {
  const v = state.currentView
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const sidebarWidth = open ? 220 : isMobile ? 0 : 60

  function navigate(id: string) {
    dispatch({ type: 'SET_VIEW', view: id })
    if (isMobile) onClose()
  }

  function navigateClass(id: string) {
    dispatch({ type: 'SET_CLASS', id })
    if (isMobile) onClose()
  }

  return (
    <>
      {/* Mobile backdrop */}
      {open && isMobile && (
        <div className="fixed inset-0 z-20 bg-black/40" onClick={onClose} />
      )}

      <aside
        className="fixed md:static inset-y-0 left-0 z-30 md:z-auto flex-shrink-0 h-full flex flex-col
                   bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 overflow-hidden"
        style={{ width: sidebarWidth, transition: 'width 0.3s ease-in-out' }}
      >
        {/* Inner container always 220px wide so content doesn't wrap during transition */}
        <div className="flex flex-col h-full overflow-y-auto overflow-x-hidden" style={{ minWidth: 220 }}>

          {/* Logo */}
          <div className={`flex items-center h-14 flex-shrink-0 ${open ? 'px-4 gap-3' : 'justify-center'}`}>
            <button
              onClick={() => navigate('home')}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-lavender to-sky flex items-center justify-center shadow-sm flex-shrink-0 btn-press"
            >
              <Pill size={17} className="text-white" />
            </button>
            {open && <span className="font-bold text-base text-charcoal dark:text-white whitespace-nowrap">NursePrep</span>}
          </div>

          {/* Nav items */}
          <nav className="flex flex-col gap-0.5 px-2 py-2 flex-1">
            {NAV.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => navigate(id)}
                title={!open ? label : undefined}
                className={`flex items-center rounded-xl btn-press transition-colors
                  ${v === id
                    ? 'bg-lavender/15 dark:bg-lavender/20 text-lavender'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-charcoal dark:hover:text-white'}
                  ${open ? 'gap-3 px-3 py-2.5 w-full' : 'justify-center w-10 h-10 mx-auto'}`}
              >
                <Icon size={18} className="flex-shrink-0" />
                {open && (
                  <span className="text-sm font-medium whitespace-nowrap">{label}</span>
                )}
                {open && v === id && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-lavender" />
                )}
              </button>
            ))}

            {/* Classes section — only when expanded */}
            {open && state.classes.length > 0 && (
              <div className="mt-4">
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-1">My Classes</div>
                {state.classes.map((cls: any) => (
                  <button
                    key={cls.id}
                    onClick={() => navigateClass(cls.id)}
                    className={`w-full flex items-center gap-2 px-2 py-2 rounded-xl text-xs font-medium transition-colors btn-press mb-0.5
                      ${state.currentClassId === cls.id && state.currentView === 'workspace'
                        ? 'bg-lavender/10 text-lavender'
                        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                  >
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cls.color }} />
                    <span className="truncate">{cls.name}</span>
                  </button>
                ))}
              </div>
            )}
          </nav>
        </div>
      </aside>
    </>
  )
}
