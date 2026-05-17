'use client'
import { useState, useCallback, useEffect } from 'react'
import { ProgressBar, Confetti } from '../ui'
import type { Flashcard } from '@/lib/types'

export default function FlashcardStudy({ cards, onDone, onRate }: {
  cards: Flashcard[]; onDone: () => void; onRate: (id: string, rating: string) => void
}) {
  const [idx,     setIdx]    = useState(0)
  const [flipped, setFlip]   = useState(false)
  const [done,    setDone]   = useState(false)
  const [results, setRes]    = useState<{id:string;rating:string}[]>([])
  const [anim,    setAnim]   = useState('')

  const card = cards[idx]

  const rate = useCallback((rating: string) => {
    if (!card) return
    setAnim(rating==='easy'?'anim-pulse-green':rating==='again'?'anim-shake':'')
    setRes(r => [...r, { id: card.id, rating }])
    onRate(card.id, rating)
    setTimeout(() => {
      setAnim('')
      setFlip(false)
      if (idx + 1 >= cards.length) setDone(true)
      else setIdx(i => i + 1)
    }, 200)
  }, [card, idx, cards.length, onRate])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      if (e.code === 'Space') { e.preventDefault(); setFlip(f => !f) }
      if (flipped) {
        if (e.key === '1') rate('again')
        if (e.key === '2') rate('hard')
        if (e.key === '3') rate('good')
        if (e.key === '4') rate('easy')
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [flipped, rate])

  if (done) {
    const easy  = results.filter(r => r.rating === 'easy').length
    const good  = results.filter(r => r.rating === 'good').length
    const hard  = results.filter(r => r.rating === 'hard').length
    const again = results.filter(r => r.rating === 'again').length
    return (
      <div className="anim-fade-up flex flex-col items-center gap-5 py-6 relative">
        <Confetti active={true}/>
        <div className="text-5xl">🎉</div>
        <h2 className="text-xl font-bold text-charcoal dark:text-white">Session Complete!</h2>
        <div className="text-gray-500 text-sm">{cards.length} cards reviewed</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-sm">
          {[['Easy','text-blue-500',easy],['Good','text-green-500',good],['Hard','text-orange-400',hard],['Again','text-red-400',again]].map(([l,c,v])=>(
            <div key={l} className="bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm text-center">
              <div className={`text-2xl font-bold ${c}`}>{v}</div>
              <div className="text-xs text-gray-400">{l}</div>
            </div>
          ))}
        </div>
        <button onClick={onDone} className="px-6 py-2.5 bg-lavender text-white font-semibold rounded-2xl btn-press">Back to Flashcards</button>
      </div>
    )
  }

  if (!card) return null

  return (
    <div className="anim-fade-up flex flex-col items-center gap-5">
      <div className="w-full max-w-lg">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Card {idx+1} of {cards.length}</span>
          <span>{Math.round((idx/cards.length)*100)}% done</span>
        </div>
        <ProgressBar pct={Math.round((idx/cards.length)*100)} height="h-2"/>
      </div>

      <div className={`flip-wrap w-full max-w-lg ${anim}`} style={{height:220}} onClick={() => setFlip(f => !f)}>
        <div className={`flip-inner w-full h-full ${flipped?'flipped':''}`}>
          <div className="flip-front bg-white dark:bg-gray-800 rounded-2xl shadow-lg border-2 border-lavender/30 flex flex-col items-center justify-center p-6 text-center" style={{height:220}}>
            <div className="text-xs font-semibold text-lavender uppercase tracking-wider mb-3">Term / Question</div>
            <div className="text-base font-semibold text-charcoal dark:text-white">{card.front}</div>
            <div className="mt-4 text-xs text-gray-400">Tap or press <kbd className="px-1 bg-gray-100 dark:bg-gray-700 rounded font-mono">Space</kbd></div>
          </div>
          <div className="flip-back bg-gradient-to-br from-lavender/10 to-mint/10 dark:from-purple-900/30 dark:to-teal-900/20 rounded-2xl shadow-lg border-2 border-mint/40 flex flex-col items-center justify-center p-6 text-center" style={{height:220}}>
            <div className="text-xs font-semibold text-mint uppercase tracking-wider mb-3">Answer</div>
            <div className="text-sm text-charcoal dark:text-white leading-relaxed">{card.back}</div>
          </div>
        </div>
      </div>

      {flipped
        ? <div className="flex gap-2 w-full max-w-lg">
            {[
              {r:'again',label:'Again',key:'1',cls:'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-300'},
              {r:'hard', label:'Hard', key:'2',cls:'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300'},
              {r:'good', label:'Good', key:'3',cls:'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-300'},
              {r:'easy', label:'Easy', key:'4',cls:'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300'},
            ].map(({r,label,key,cls})=>(
              <button key={r} onClick={e=>{e.stopPropagation();rate(r);}}
                className={`flex-1 py-2.5 rounded-xl font-semibold text-sm btn-press ${cls} flex flex-col items-center gap-0.5`}>
                <span>{label}</span>
                <span className="text-xs opacity-50 font-normal hidden sm:block">[{key}]</span>
              </button>
            ))}
          </div>
        : <div className="text-xs text-gray-400">Rate yourself after you see the answer</div>
      }
      <button onClick={onDone} className="text-xs text-gray-400 hover:text-gray-600 btn-press">End session early</button>
    </div>
  )
}
