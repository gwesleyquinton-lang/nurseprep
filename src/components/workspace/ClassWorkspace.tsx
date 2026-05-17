'use client'
import { ArrowLeft, Book, RefreshCw, HelpCircle, Clipboard, Heart, Layers, BarChart2, Folder, Star, TrendingUp } from 'lucide-react'
import { ProgressRing, ProgressBar } from '../ui'

const TILES = [
  { id:'learn',     Icon:Book,      label:'Learn',             desc:'AI-guided lessons',          bg:'bg-purple-50 dark:bg-purple-900/20', color:'#C3B1E1' },
  { id:'review',    Icon:RefreshCw, label:'Review',            desc:'Spaced repetition',          bg:'bg-green-50 dark:bg-green-900/20',  color:'#B5EAD7' },
  { id:'quiz',      Icon:HelpCircle,label:'Quiz',              desc:'Quick knowledge checks',     bg:'bg-orange-50 dark:bg-orange-900/20',color:'#FFDAC1' },
  { id:'test',      Icon:Clipboard, label:'Test',              desc:'Full practice exams',        bg:'bg-blue-50 dark:bg-blue-900/20',    color:'#A7C7E7' },
  { id:'scenarios', Icon:Heart,     label:'Clinical Scenarios',desc:'Patient simulations',        bg:'bg-pink-50 dark:bg-pink-900/20',    color:'#D4A5A5' },
  { id:'flashcards',Icon:Layers,    label:'Flashcards',        desc:'Study & manage decks',       bg:'bg-purple-50 dark:bg-purple-900/20',color:'#C3B1E1' },
  { id:'progress',  Icon:BarChart2, label:'Progress',          desc:'Class analytics',            bg:'bg-green-50 dark:bg-green-900/20',  color:'#B5EAD7' },
  { id:'content',   Icon:Folder,    label:'Content Manager',   desc:'Upload materials',           bg:'bg-orange-50 dark:bg-orange-900/20',color:'#FFDAC1' },
]

export default function ClassWorkspace({ state, dispatch, cls, unit }: { state: any; dispatch: any; cls: any; unit: any }) {
  if (!cls) return null
  const units  = cls.units ?? []
  const cards  = units.flatMap((u: any) => u.flashcards ?? [])
  const mastered = cards.filter((f: any) => f.status === 'mastered').length
  const pct    = cards.length > 0 ? Math.round((mastered/cards.length)*100) : 0

  return (
    <div className="anim-fade-up space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => dispatch({ type: 'SET_VIEW', view: 'home' })}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press">
          <ArrowLeft size={18}/>
        </button>
        <div className="flex-1 min-w-0">
          <div className="text-xs text-gray-400 font-semibold">{cls.code} · {cls.semester}</div>
          <h1 className="font-bold text-lg text-charcoal dark:text-white truncate">{cls.name}</h1>
        </div>
        <ProgressRing pct={pct} size={52} stroke={4} color={cls.color}/>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[{label:'Flashcards',value:cards.length,Icon:Layers,color:'text-lavender'},
          {label:'Mastered',value:mastered,Icon:Star,color:'text-yellow-400'},
          {label:'Progress',value:`${pct}%`,Icon:TrendingUp,color:'text-success'}
        ].map(s=>(
          <div key={s.label} className="bg-white dark:bg-gray-800 rounded-2xl p-3 shadow-sm text-center">
            <s.Icon size={18} className={`${s.color} mx-auto mb-1`}/>
            <div className="font-bold text-base text-charcoal dark:text-white">{s.value}</div>
            <div className="text-xs text-gray-400">{s.label}</div>
          </div>
        ))}
      </div>

      {units.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {units.map((u: any) => (
            <button key={u.id} onClick={() => dispatch({ type:'SET_UNIT', id:u.id })}
              className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all btn-press
                ${state.currentUnitId===u.id?'bg-lavender text-white':'bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200'}`}>
              {u.name.length>28?u.name.slice(0,28)+'…':u.name}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {TILES.map(tile => (
          <div key={tile.id}
            onClick={() => dispatch({ type:'SET_MODULE', module:tile.id, unitId:unit?.id })}
            className={`tile-hover cursor-pointer ${tile.bg} rounded-2xl p-4 border border-transparent hover:border-gray-200 dark:hover:border-gray-600`}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 shadow-sm"
              style={{background:tile.color+'33',color:tile.color}}>
              <tile.Icon size={20}/>
            </div>
            <div className="font-bold text-sm text-charcoal dark:text-white leading-snug">{tile.label}</div>
            <div className="text-xs text-gray-400 mt-0.5 leading-snug">{tile.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
