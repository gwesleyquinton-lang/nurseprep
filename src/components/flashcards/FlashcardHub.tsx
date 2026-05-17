'use client'
import { Zap, Play } from 'lucide-react'
import { Card, ProgressBar, Btn } from '../ui'
import type { Class } from '@/lib/types'

export default function FlashcardHub({ state, dispatch }: { state: any; dispatch: any }) {
  const allCards = state.classes.flatMap((c: Class) => (c.units??[]).flatMap((u:any)=>u.flashcards??[]))
  const mastered = allCards.filter((c:any)=>c.status==='mastered').length
  const learning = allCards.filter((c:any)=>c.status==='learning').length
  const newCards  = allCards.filter((c:any)=>c.status==='new').length
  const due       = allCards.filter((c:any)=>new Date(c.due_date)<=new Date()).length
  const masteryPct = allCards.length>0?Math.round((mastered/allCards.length)*100):0

  return (
    <div className="anim-fade-up space-y-5">
      <h1 className="font-bold text-xl text-charcoal dark:text-white">Flashcard Hub</h1>

      <div className="bg-gradient-to-r from-lavender/20 to-mint/20 dark:from-purple-900/30 dark:to-teal-900/20 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div>
          <div className="font-bold text-charcoal dark:text-white">{due>0?`${due} cards due for review`:'All caught up! 🎉'}</div>
          <div className="text-xs text-gray-500 mt-0.5">{due>0?'Keep your streak alive':'No cards due today'}</div>
          <div className="mt-2">
            <ProgressBar pct={masteryPct} height="h-1.5" className="max-w-[180px]"/>
            <div className="text-xs text-gray-400 mt-0.5">{masteryPct}% overall mastery</div>
          </div>
        </div>
        <Btn icon={Zap} className="flex-shrink-0" onClick={() => dispatch({type:'SET_VIEW',view:'quickReview'})}>
          Quick Review
        </Btn>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[{l:'Total',v:allCards.length,c:'text-lavender'},{l:'Mastered',v:mastered,c:'text-success'},{l:'Learning',v:learning,c:'text-yellow-500'},{l:'Due Today',v:due,c:'text-danger'}].map(s=>(
          <Card key={s.l} className="text-center py-3">
            <div className={`text-2xl font-bold ${s.c}`}>{s.v}</div>
            <div className="text-xs text-gray-400 mt-0.5">{s.l}</div>
          </Card>
        ))}
      </div>

      <div className="space-y-3">
        {state.classes.map((cls: Class) =>
          (cls.units??[]).filter((u:any)=>(u.flashcards?.length??0)>0).map((unit:any) => (
            <Card key={unit.id} className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{background:cls.color}}/>
              <div className="flex-1">
                <div className="text-sm font-semibold text-charcoal dark:text-white">{unit.name}</div>
                <div className="text-xs text-gray-400">{cls.name} · {unit.flashcards.length} cards</div>
                <ProgressBar pct={Math.round((unit.flashcards.filter((f:any)=>f.status==='mastered').length/unit.flashcards.length)*100)} height="h-1" className="mt-1.5 max-w-xs"/>
              </div>
              <Btn icon={Play} size="sm" onClick={() => { dispatch({type:'SET_CLASS',id:cls.id}); dispatch({type:'SET_MODULE',module:'flashcards',unitId:unit.id}) }}>
                Study
              </Btn>
            </Card>
          ))
        )}
        {allCards.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <div className="text-3xl mb-2">🗂️</div>
            <div className="font-medium">No flashcards yet</div>
            <div className="text-sm mt-1">Enter a class and create your first deck</div>
          </div>
        )}
      </div>
    </div>
  )
}
