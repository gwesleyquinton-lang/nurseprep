'use client'
import { Home, Layers, BookOpen, BarChart2, Settings } from 'lucide-react'

const NAV = [
  { id: 'home',       label: 'Home',        Icon: Home      },
  { id: 'flashcards', label: 'Flashcards',  Icon: Layers    },
  { id: 'nclex',      label: 'NCLEX Prep',  Icon: BookOpen  },
  { id: 'progress',   label: 'Progress',    Icon: BarChart2 },
  { id: 'settings',   label: 'Settings',    Icon: Settings  },
]

export default function Sidebar({ state, dispatch, open, onClose }: { state: any; dispatch: any; open: boolean; onClose: () => void }) {
  const v = state.currentView

  function navigate(id: string) {
    dispatch({ type: 'SET_VIEW', view: id })
    if (window.innerWidth < 768) onClose()
  }

  function navigateClass(id: string) {
    dispatch({ type: 'SET_CLASS', id })
    if (window.innerWidth < 768) onClose()
  }

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className="fixed md:static inset-y-0 left-0 z-30 md:z-auto h-full flex-shrink-0 overflow-hidden flex flex-col bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800"
        style={{ width: open ? '220px' : '0px', transition: 'width 0.3s ease-in-out' }}
      >
        <div style={{ minWidth: '220px', width: '220px' }} className="flex flex-col h-full py-4 gap-1 overflow-y-auto">
          {NAV.map(({ id, label, Icon }) => (
            <button key={id} onClick={() => navigate(id)}
              className={`flex items-center gap-3 mx-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all btn-press
                ${v === id
                  ? 'bg-lavender text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-charcoal dark:hover:text-white'}`}>
              <Icon size={18} />
              <span>{label}</span>
              {v === id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white opacity-80" />}
            </button>
          ))}

          {state.classes.length > 0 && (
            <div className="mt-4 px-4">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">My Classes</div>
              {state.classes.map((cls: any) => (
                <button key={cls.id} onClick={() => navigateClass(cls.id)}
                  className={`w-full flex items-center gap-2 px-2 py-2 rounded-xl text-xs font-medium transition-all btn-press mb-1
                    ${state.currentClassId === cls.id && state.currentView === 'workspace'
                      ? 'bg-purple-50 dark:bg-purple-900/30 text-lavender'
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cls.color }} />
                  <span className="truncate">{cls.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
