'use client'
import { useState } from 'react'
import { ArrowLeft, Play } from 'lucide-react'
import { Btn } from '../ui'
import FlashcardStudy from './FlashcardStudy'

export default function ReviewModule({ state, dispatch, unit, supabase, refreshClasses }: {
  state: any; dispatch: any; unit: any; supabase: any; refreshClasses: ()=>Promise<void>
}) {
  const [studying, setStudying] = useState(false)
  const dueCards = (unit?.flashcards??[]).filter((c:any)=>new Date(c.due_date)<=new Date())

  const handleRate = async (id: string, rating: string) => {
    const status = rating==='easy'?'mastered':rating==='good'?'learning':'new'
    const days   = rating==='easy'?7:rating==='good'?3:1
    await supabase.from('flashcards').update({ status, due_date: new Date(Date.now()+days*86400000).toISOString() }).eq('id',id)
  }

  if (studying) return (
    <div className="anim-fade-up">
      <FlashcardStudy cards={dueCards} onDone={()=>{setStudying(false);refreshClasses()}} onRate={handleRate}/>
    </div>
  )

  return (
    <div className="anim-fade-up space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={()=>dispatch({type:'SET_MODULE',module:null})}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press"><ArrowLeft size={18}/></button>
        <h2 className="font-bold text-lg text-charcoal dark:text-white">Review</h2>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 text-center">
        <div className="text-4xl mb-2">🔄</div>
        <div className="text-xl font-bold text-charcoal dark:text-white">{dueCards.length} cards due</div>
        <div className="text-sm text-gray-400 mt-1 mb-4">Spaced repetition keeps knowledge fresh</div>
        {dueCards.length > 0
          ? <Btn icon={Play} className="w-full max-w-xs" onClick={()=>setStudying(true)}>Start Review</Btn>
          : <div className="text-success font-semibold">🎉 All caught up!</div>
        }
      </div>
    </div>
  )
}
