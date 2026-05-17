'use client'
import { ArrowLeft } from 'lucide-react'
import { Card, ProgressBar } from '../ui'

export default function ClassProgress({ dispatch, cls }: { dispatch: any; cls: any }) {
  if (!cls) return null
  return (
    <div className="anim-fade-up space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => dispatch({ type: 'SET_MODULE', module: null })}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press">
          <ArrowLeft size={18}/>
        </button>
        <h2 className="font-bold text-lg text-charcoal dark:text-white">Progress — {cls.name}</h2>
      </div>
      {(cls.units ?? []).map((u: any) => {
        const cards    = u.flashcards ?? []
        const mastered = cards.filter((f: any) => f.status === 'mastered').length
        const pct      = cards.length > 0 ? Math.round((mastered/cards.length)*100) : 0
        return (
          <Card key={u.id}>
            <div className="font-semibold text-sm text-charcoal dark:text-white mb-3">{u.name}</div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-500">Flashcard mastery</span>
              <span className="font-semibold text-charcoal dark:text-white">{pct}%</span>
            </div>
            <ProgressBar pct={pct} height="h-2" color={pct>=70?'bg-success':pct>=40?'bg-yellow-400':'bg-danger'}/>
            <div className="text-xs text-gray-400 mt-1">{mastered} of {cards.length} cards mastered</div>
          </Card>
        )
      })}
    </div>
  )
}
