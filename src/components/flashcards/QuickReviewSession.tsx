'use client'
import { useState, useCallback, useEffect } from 'react'
import { X } from 'lucide-react'
import { ProgressBar, Confetti } from '../ui'
import type { Class } from '@/lib/types'

export default function QuickReviewSession({ state, supabase, refreshClasses, onExit }: {
  state: any; supabase: any; refreshClasses: ()=>Promise<void>; onExit: ()=>void
}) {
  const allDue = state.classes.flatMap((cls: Class) =>
    (cls.units??[]).flatMap((unit:any) =>
      (unit.flashcards??[])
        .filter((f:any) => new Date(f.due_date) <= new Date())
        .map((f:any) => ({ ...f, _className: cls.name }))
    )
  )

  const [idx,     setIdx]   = useState(0)
  const [flipped, setFlip]  = useState(false)
  const [results, setRes]   = useState<{id:string;rating:string}[]>([])
  const [done,    setDone]  = useState(false)
  const [anim,    setAnim]  = useState('')

  const card = allDue[idx]

  const rate = useCallback(async (rating: string) => {
    if (!card) return
    setAnim(rating==='easy'?'anim-pulse-green':rating==='again'?'anim-shake':'')
    setRes(r=>[...r,{id:card.id,rating}])
    const status = rating==='easy'?'mastered':rating==='good'?'learning':'new'
    const days   = rating==='easy'?7:rating==='good'?3:1
    await supabase.from('flashcards').update({ status, due_date: new Date(Date.now()+days*86400000).toISOString() }).eq('id',card.id)
    setTimeout(() => {
      setAnim('')
      setFlip(false)
      if (idx+1>=allDue.length) { refreshClasses(); setDone(true) }
      else setIdx(i=>i+1)
    }, 200)
  }, [card,idx,allDue.length,supabase,refreshClasses])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName==='INPUT') return
      if (e.code==='Space') { e.preventDefault(); setFlip(f=>!f) }
      if (flipped) { if(e.key==='1')rate('again'); if(e.key==='2')rate('hard'); if(e.key==='3')rate('good'); if(e.key==='4')rate('easy') }
    }
    window.addEventListener('keydown',h)
    return ()=>window.removeEventListener('keydown',h)
  },[flipped,rate])

  if (allDue.length===0) return (
    <div className="anim-fade-up flex flex-col items-center gap-4 py-16 text-center">
      <div className="text-5xl">🎉</div>
      <div className="text-xl font-bold text-charcoal dark:text-white">All caught up!</div>
      <div className="text-sm text-gray-400">No cards are due for review.</div>
      <button onClick={onExit} className="px-6 py-2.5 bg-lavender text-white font-semibold rounded-2xl btn-press">Back to Home</button>
    </div>
  )

  if (done) {
    const easy=results.filter(r=>r.rating==='easy').length
    const good=results.filter(r=>r.rating==='good').length
    const hard=results.filter(r=>r.rating==='hard').length
    const again=results.filter(r=>r.rating==='again').length
    return (
      <div className="anim-fade-up flex flex-col items-center gap-5 py-6 relative">
        <Confetti active={true}/>
        <div className="text-5xl">🌟</div>
        <h2 className="text-xl font-bold text-charcoal dark:text-white">Quick Review Done!</h2>
        <div className="text-sm text-gray-400">{allDue.length} cards reviewed</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-sm">
          {[['Easy','text-blue-500',easy],['Good','text-green-500',good],['Hard','text-orange-400',hard],['Again','text-red-400',again]].map(([l,c,v])=>(
            <div key={l} className="bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm text-center">
              <div className={`text-2xl font-bold ${c}`}>{v}</div>
              <div className="text-xs text-gray-400">{l}</div>
            </div>
          ))}
        </div>
        <button onClick={onExit} className="px-6 py-2.5 bg-lavender text-white font-semibold rounded-2xl btn-press">Back to Home</button>
      </div>
    )
  }

  return (
    <div className="anim-fade-up flex flex-col items-center gap-5">
      <div className="w-full max-w-lg flex items-center justify-between">
        <button onClick={onExit} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press"><X size={18}/></button>
        <div className="text-center">
          <div className="text-xs text-gray-400">Quick Review · All Classes</div>
          <div className="text-sm font-bold text-charcoal dark:text-white">{card?._className}</div>
        </div>
        <div className="text-xs font-semibold text-gray-400">{idx+1}/{allDue.length}</div>
      </div>
      <div className="w-full max-w-lg"><ProgressBar pct={Math.round((idx/allDue.length)*100)} height="h-2"/></div>

      <div className={`flip-wrap w-full max-w-lg ${anim}`} style={{height:220}} onClick={()=>setFlip(f=>!f)}>
        <div className={`flip-inner w-full h-full ${flipped?'flipped':''}`}>
          <div className="flip-front bg-white dark:bg-gray-800 rounded-2xl shadow-lg border-2 border-lavender/30 flex flex-col items-center justify-center p-6 text-center" style={{height:220}}>
            <div className="text-xs font-semibold text-lavender uppercase tracking-wider mb-3">Term / Question</div>
            <div className="text-base font-semibold text-charcoal dark:text-white">{card?.front}</div>
            <div className="mt-4 text-xs text-gray-400">Tap or press Space to flip</div>
          </div>
          <div className="flip-back bg-gradient-to-br from-lavender/10 to-mint/10 dark:from-purple-900/30 dark:to-teal-900/20 rounded-2xl shadow-lg border-2 border-mint/40 flex flex-col items-center justify-center p-6 text-center" style={{height:220}}>
            <div className="text-xs font-semibold text-mint uppercase tracking-wider mb-3">Answer</div>
            <div className="text-sm text-charcoal dark:text-white leading-relaxed">{card?.back}</div>
          </div>
        </div>
      </div>

      {flipped
        ? <div className="flex gap-2 w-full max-w-lg">
            {[{r:'again',l:'Again',k:'1',c:'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-300'},{r:'hard',l:'Hard',k:'2',c:'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300'},{r:'good',l:'Good',k:'3',c:'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-300'},{r:'easy',l:'Easy',k:'4',c:'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300'}].map(({r,l,k,c})=>(
              <button key={r} onClick={e=>{e.stopPropagation();rate(r);}}
                className={`flex-1 py-2.5 rounded-xl font-semibold text-sm btn-press ${c} flex flex-col items-center gap-0.5`}>
                <span>{l}</span><span className="text-xs opacity-50 font-normal hidden sm:block">[{k}]</span>
              </button>
            ))}
          </div>
        : <div className="text-xs text-gray-400">Rate yourself after flipping</div>
      }
    </div>
  )
}
