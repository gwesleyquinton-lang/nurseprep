'use client'
import { Home, Layers, BookOpen, BarChart2, Settings } from 'lucide-react'

const NAV = [
  { id: 'home',       label: 'Home',       Icon: Home      },
  { id: 'flashcards', label: 'Flashcards', Icon: Layers    },
  { id: 'nclex',      label: 'NCLEX',      Icon: BookOpen  },
  { id: 'progress',   label: 'Progress',   Icon: BarChart2 },
  { id: 'settings',   label: 'Settings',   Icon: Settings  },
]

export default function BottomNav({ state, dispatch }: { state: any; dispatch: any }) {
  const v = state.currentView
  return (
    <nav className="flex md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-1">
      <div className="flex w-full">
        {NAV.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => dispatch({ type: 'SET_VIEW', view: id })}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2 transition-all btn-press
              ${v === id ? 'text-lavender' : 'text-gray-400 hover:text-gray-600'}`}>
            <Icon size={20} />
            <span className="text-xs font-medium">{label}</span>
            {v === id && <div className="w-1 h-1 rounded-full bg-lavender" />}
          </button>
        ))}
      </div>
    </nav>
  )
}
