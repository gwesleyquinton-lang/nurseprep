'use client'
import { Moon, Sun, Pill, Menu } from 'lucide-react'

export default function TopBar({ state, dispatch, onToggleSidebar }: { state: any; dispatch: any; onToggleSidebar: () => void }) {
  return (
    <header className="flex-shrink-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shadow-sm z-10">
      <div className="flex items-center gap-3 px-4 h-14">
        <button onClick={onToggleSidebar}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300 transition-colors btn-press flex-shrink-0">
          <Menu size={20} />
        </button>

        <button onClick={() => dispatch({ type: 'SET_VIEW', view: 'home' })}
          className="flex items-center gap-2 flex-shrink-0 btn-press">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-lavender to-sky flex items-center justify-center shadow-sm">
            <Pill size={16} className="text-white" />
          </div>
          <span className="font-bold text-base text-charcoal dark:text-white hidden sm:block">NursePrep</span>
        </button>

        <div className="flex-1 max-w-xs relative">
          <input placeholder="Search topics, cards…"
            className="w-full pl-8 pr-3 py-1.5 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-lavender text-charcoal dark:text-white placeholder-gray-400"/>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => dispatch({ type: 'TOGGLE_DARK' })}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300 transition-colors btn-press">
            {state.darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div
            className="w-8 h-8 rounded-full bg-gradient-to-br from-lavender to-mauve flex items-center justify-center cursor-pointer btn-press"
            onClick={() => dispatch({ type: 'SET_VIEW', view: 'settings' })}>
            <span className="text-white font-bold text-sm">{state.user.name[0]}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
