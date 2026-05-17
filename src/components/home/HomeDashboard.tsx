'use client'
import { Clock, Zap, Target, Layers, Star, Plus, TrendingUp } from 'lucide-react'
import { Btn, Card, ProgressRing, ProgressBar, StatCard } from '../ui'
import type { Class } from '@/lib/types'

function ClassTile({ cls, dispatch }: { cls: Class; dispatch: any }) {
  const units   = cls.units ?? []
  const cards   = units.flatMap(u => u.flashcards ?? [])
  const mastered = cards.filter(f => f.status === 'mastered').length
  const pct     = cards.length > 0 ? Math.round((mastered / cards.length) * 100) : 0
  return (
    <div onClick={() => dispatch({ type: 'SET_CLASS', id: cls.id })}
      className="tile-hover bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden cursor-pointer"
      style={{ borderTop: `4px solid ${cls.color}` }}>
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-gray-400 mb-0.5">{cls.code}</div>
            <div className="font-bold text-sm text-charcoal dark:text-white leading-snug truncate">{cls.name}</div>
            <div className="text-xs text-gray-400 mt-0.5">{cls.semester}</div>
          </div>
          <ProgressRing pct={pct} size={48} stroke={4} color={cls.color}/>
        </div>
        <ProgressBar pct={pct} height="h-1.5" className="my-2"/>
        <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
          <span className="flex items-center gap-1"><Layers size={11}/>{cards.length} cards</span>
          <span className="flex items-center gap-1"><Star size={11} className="text-yellow-400"/>{mastered} mastered</span>
        </div>
      </div>
    </div>
  )
}

export default function HomeDashboard({ state, dispatch, supabase }: { state: any; dispatch: any; supabase?: any }) {
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const allCards = state.classes.flatMap((c: Class) => (c.units ?? []).flatMap((u: any) => u.flashcards ?? []))
  const due = allCards.filter((f: any) => new Date(f.due_date) <= new Date()).length

  return (
    <div className="anim-fade-up space-y-6">
      {/* Greeting */}
      <div className="bg-gradient-to-br from-lavender/50 via-mint/35 to-sky/25 dark:from-purple-900/50 dark:via-teal-900/35 dark:to-blue-900/25 rounded-2xl p-5 border border-lavender/20">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-charcoal dark:text-white">{greeting}, {state.user.name} 👋</h1>
            <p className="text-sm text-gray-500 mt-0.5">{new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p>
          </div>
          <div className="flex items-center gap-1.5 bg-white dark:bg-gray-800 px-3 py-1.5 rounded-xl shadow-sm">
            <span className="flame-anim text-lg">🔥</span>
            <div><div className="text-sm font-bold text-charcoal dark:text-white">7 days</div><div className="text-xs text-gray-400">streak</div></div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="bg-white/70 dark:bg-gray-800/70 rounded-xl px-3 py-2 flex items-center gap-2">
            <Layers size={16} className="text-lavender"/><span className="text-xs text-gray-600 dark:text-gray-300"><strong>{due} cards</strong> due today</span>
          </div>
          <div className="bg-white/70 dark:bg-gray-800/70 rounded-xl px-3 py-2 flex items-center gap-2">
            <TrendingUp size={16} className="text-mint"/><span className="text-xs text-gray-600 dark:text-gray-300">{state.classes.length} active classes</span>
          </div>
          <div className="bg-white/70 dark:bg-gray-800/70 rounded-xl px-3 py-2 flex items-center gap-2">
            <Target size={16} className="text-coral"/><span className="text-xs text-gray-600 dark:text-gray-300">NCLEX readiness: <strong>68%</strong></span>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-3">
        <button onClick={() => dispatch({ type: 'OPEN_MODAL', modal: 'addClass' })}
          className="tile-hover btn-press flex flex-col items-center gap-2 bg-gradient-to-b from-lavender/20 to-lavender/5 dark:from-purple-900/40 dark:to-purple-900/20 rounded-2xl p-5 border border-lavender/30">
          <div className="w-11 h-11 rounded-xl bg-lavender flex items-center justify-center text-white shadow-sm"><Plus size={24}/></div>
          <span className="text-xs font-semibold text-charcoal dark:text-gray-200">Add Class</span>
        </button>
        <button onClick={() => dispatch({ type: 'SET_VIEW', view: 'quickReview' })}
          className="tile-hover btn-press flex flex-col items-center gap-2 bg-gradient-to-b from-mint/30 to-mint/10 dark:from-teal-900/40 dark:to-teal-900/20 rounded-2xl p-5 border border-mint/40">
          <div className="w-11 h-11 rounded-xl bg-mint flex items-center justify-center text-charcoal shadow-sm"><Zap size={24}/></div>
          <span className="text-xs font-semibold text-charcoal dark:text-gray-200">Quick Review</span>
        </button>
        <button onClick={() => dispatch({ type: 'SET_VIEW', view: 'nclex' })}
          className="tile-hover btn-press flex flex-col items-center gap-2 bg-gradient-to-b from-sky/30 to-sky/10 dark:from-blue-900/40 dark:to-blue-900/20 rounded-2xl p-5 border border-sky/40">
          <div className="w-11 h-11 rounded-xl bg-sky flex items-center justify-center text-charcoal shadow-sm"><Target size={24}/></div>
          <span className="text-xs font-semibold text-charcoal dark:text-gray-200">NCLEX Prep</span>
        </button>
      </div>

      {/* Classes */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="font-bold text-base text-charcoal dark:text-white">My Classes</h2>
          <button onClick={() => dispatch({ type: 'OPEN_MODAL', modal: 'addClass' })}
            className="text-xs text-lavender font-semibold btn-press flex items-center gap-1"><Plus size={14}/>Add</button>
        </div>
        {state.classes.length === 0
          ? <div className="text-center py-16 w-full max-w-lg mx-auto">
              <div className="text-4xl mb-3">📚</div>
              <div className="font-semibold text-gray-600 dark:text-gray-300">No classes yet</div>
              <div className="text-sm text-gray-400 mt-1 mb-4">Add your first class to get started</div>
              <Btn icon={Plus} onClick={() => dispatch({ type: 'OPEN_MODAL', modal: 'addClass' })} className="text-base px-8 py-3">Add Your First Class</Btn>
            </div>
          : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {state.classes.map((cls: Class) => <ClassTile key={cls.id} cls={cls} dispatch={dispatch}/>)}
            </div>
        }
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={Clock} label="Study time" value="31h" color="text-lavender"/>
        <StatCard icon={Layers} label="Cards mastered" value={allCards.filter((f:any)=>f.status==='mastered').length} color="text-green-500"/>
        <StatCard icon={Zap} label="Quiz avg" value="82%" color="text-sky"/>
        <StatCard icon={Target} label="NCLEX ready" value="68%" color="text-coral"/>
      </div>
    </div>
  )
}
