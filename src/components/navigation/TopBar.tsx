'use client'
import { Moon, Sun, Menu } from 'lucide-react'

export default function TopBar({ state, dispatch, onToggleSidebar }: {
  state: any; dispatch: any; onToggleSidebar: () => void
}) {
  return (
    <header className="flex-shrink-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 h-14 flex items-center px-4 gap-3">
      <button
        onClick={onToggleSidebar}
        className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300 transition-colors btn-press flex-shrink-0"
        aria-label="Toggle sidebar"
      >
        <Menu size={20} />
      </button>

      <div className="flex-1 max-w-sm relative">
        <input
          placeholder="Search topics, cards…"
          className="w-full pl-4 pr-3 py-1.5 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-lavender/50 text-charcoal dark:text-white placeholder-gray-400"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={() => dispatch({ type: 'TOGGLE_DARK' })}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300 transition-colors btn-press"
        >
          {state.darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button
          onClick={() => dispatch({ type: 'SET_VIEW', view: 'settings' })}
          className="w-8 h-8 rounded-full bg-gradient-to-br from-lavender to-mauve flex items-center justify-center btn-press"
        >
          <span className="text-white font-bold text-sm">{state.user.name[0]}</span>
        </button>
      </div>
    </header>
  )
}
