'use client'
import { useReducer, useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import type { Class, AppView, WorkspaceModule } from '@/lib/types'
import TopBar from './navigation/TopBar'
import Sidebar from './navigation/Sidebar'
import BottomNav from './navigation/BottomNav'
import HomeDashboard from './home/HomeDashboard'
import ClassWorkspace from './workspace/ClassWorkspace'
import FlashcardHub from './flashcards/FlashcardHub'
import QuickReviewSession from './flashcards/QuickReviewSession'
import NCLEXPrep from './nclex/NCLEXPrep'
import ProgressDashboard from './progress/ProgressDashboard'
import Settings from './settings/Settings'
import FlashcardModule from './flashcards/FlashcardModule'
import QuizModule from './quiz/QuizModule'
import TestModule from './test/TestModule'
import ClinicalScenario from './scenarios/ClinicalScenario'
import LearnModule from './learn/LearnModule'
import ReviewModule from './flashcards/ReviewModule'
import ContentManager from './content/ContentManager'
import ClassProgress from './workspace/ClassProgress'
import AddClassModal from './home/AddClassModal'

type User = { id: string; email: string; name: string }

type AppState = {
  user: User
  classes: Class[]
  darkMode: boolean
  currentView: AppView
  currentClassId: string | null
  currentUnitId: string | null
  currentModule: WorkspaceModule
  modal: string | null
}

type Action =
  | { type: 'SET_VIEW'; view: AppView; module?: WorkspaceModule }
  | { type: 'SET_CLASS'; id: string }
  | { type: 'SET_MODULE'; module: WorkspaceModule; unitId?: string }
  | { type: 'SET_UNIT'; id: string }
  | { type: 'OPEN_MODAL'; modal: string }
  | { type: 'CLOSE_MODAL' }
  | { type: 'TOGGLE_DARK' }
  | { type: 'ADD_CLASS'; cls: Class }
  | { type: 'SET_CLASSES'; classes: Class[] }
  | { type: 'SET_USER_NAME'; name: string }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_VIEW':
      return { ...state, currentView: action.view, currentModule: action.module ?? null }
    case 'SET_CLASS':
      return { ...state, currentClassId: action.id, currentView: 'workspace', currentModule: null }
    case 'SET_MODULE':
      return { ...state, currentModule: action.module, currentUnitId: action.unitId ?? state.currentUnitId }
    case 'SET_UNIT':
      return { ...state, currentUnitId: action.id }
    case 'OPEN_MODAL':
      return { ...state, modal: action.modal }
    case 'CLOSE_MODAL':
      return { ...state, modal: null }
    case 'TOGGLE_DARK':
      return { ...state, darkMode: !state.darkMode }
    case 'ADD_CLASS':
      return { ...state, classes: [...state.classes, action.cls], modal: null }
    case 'SET_CLASSES':
      return { ...state, classes: action.classes }
    case 'SET_USER_NAME':
      return { ...state, user: { ...state.user, name: action.name } }
    default:
      return state
  }
}

export default function AppShell({ initialUser, initialClasses }: {
  initialUser: User
  initialClasses: Class[]
}) {
  const [state, dispatch] = useReducer(reducer, {
    user: initialUser,
    classes: initialClasses,
    darkMode: false,
    currentView: 'home',
    currentClassId: null,
    currentUnitId: null,
    currentModule: null,
    modal: null,
  })

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const mainRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    const stored = localStorage.getItem('nurseprep_sidebar')
    if (stored !== null) {
      setSidebarOpen(stored === 'true')
    } else {
      // Default: open on desktop, closed on mobile
      setSidebarOpen(window.innerWidth >= 768)
    }
  }, [])

  function toggleSidebar() {
    setSidebarOpen(prev => {
      const next = !prev
      localStorage.setItem('nurseprep_sidebar', String(next))
      return next
    })
  }

  useEffect(() => {
    const html = document.documentElement
    if (state.darkMode) html.classList.add('dark')
    else html.classList.remove('dark')
  }, [state.darkMode])

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0
  }, [state.currentView, state.currentModule])

  const refreshClasses = async () => {
    const { data } = await supabase
      .from('classes')
      .select('*, units(*, flashcards(*), questions(*))')
      .eq('user_id', state.user.id)
      .order('created_at', { ascending: true })
    if (data) dispatch({ type: 'SET_CLASSES', classes: data })
  }

  const cls   = state.classes.find(c => c.id === state.currentClassId)
  const units = cls?.units ?? []
  const unit  = units.find(u => u.id === state.currentUnitId) ?? units[0] ?? null

  const sharedProps = { state, dispatch, cls, unit, refreshClasses, supabase }

  function renderModule() {
    switch (state.currentModule) {
      case 'flashcards': return <FlashcardModule {...sharedProps} />
      case 'quiz':       return <QuizModule {...sharedProps} />
      case 'test':       return <TestModule {...sharedProps} />
      case 'scenarios':  return <ClinicalScenario {...sharedProps} />
      case 'learn':      return <LearnModule {...sharedProps} />
      case 'review':     return <ReviewModule {...sharedProps} />
      case 'content':    return <ContentManager {...sharedProps} />
      case 'progress':   return <ClassProgress {...sharedProps} />
      default:           return <ClassWorkspace {...sharedProps} />
    }
  }

  function renderContent() {
    if (state.currentView === 'workspace') return renderModule()
    switch (state.currentView) {
      case 'home':        return <HomeDashboard {...sharedProps} />
      case 'flashcards':  return <FlashcardHub {...sharedProps} />
      case 'nclex':       return <NCLEXPrep {...sharedProps} />
      case 'progress':    return <ProgressDashboard {...sharedProps} />
      case 'settings':    return <Settings {...sharedProps} />
      case 'quickReview': return <QuickReviewSession {...sharedProps} onExit={() => dispatch({ type: 'SET_VIEW', view: 'home' })} />
      default:            return <HomeDashboard {...sharedProps} />
    }
  }

  return (
    <div className={`h-screen w-screen flex overflow-hidden bg-offwhite transition-colors duration-300 ${state.darkMode ? 'dark' : ''}`}>
      {/* Sidebar — hidden on mobile via width:0 by default, shown on desktop */}
      <Sidebar
        state={state}
        dispatch={dispatch}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Right column: TopBar + scrollable main */}
      <div className="flex flex-col flex-1 min-w-0 h-screen">
        <TopBar state={state} dispatch={dispatch} onToggleSidebar={toggleSidebar} />

        <main
          ref={mainRef}
          className="flex-1 min-h-0 overflow-y-scroll pb-20 md:pb-8"
        >
          <div
            className="max-w-4xl mx-auto px-4 py-5"
            key={`${state.currentView}-${state.currentModule}-${state.currentClassId}`}
          >
            {renderContent()}
          </div>
        </main>
      </div>

      <BottomNav state={state} dispatch={dispatch} />

      {state.modal === 'addClass' && (
        <AddClassModal state={state} dispatch={dispatch} refreshClasses={refreshClasses} supabase={supabase} />
      )}
    </div>
  )
}
