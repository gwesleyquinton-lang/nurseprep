'use client'
import { useState } from 'react'
import { ArrowLeft, Play, RefreshCw, Plus, Check } from 'lucide-react'
import { Btn, Badge, ProgressBar, EmptyState } from '../ui'
import FlashcardStudy from './FlashcardStudy'
import type { Flashcard } from '@/lib/types'

export default function FlashcardModule({ state, dispatch, cls, unit, supabase, refreshClasses }: {
  state: any; dispatch: any; cls: any; unit: any; supabase: any; refreshClasses: () => Promise<void>
}) {
  const [studying,  setStudying]  = useState(false)
  const [filter,    setFilter]    = useState('all')
  const [creating,  setCreating]  = useState(false)
  const [front,     setFront]     = useState('')
  const [back,      setBack]      = useState('')
  const [saveFlash, setSaveFlash] = useState(false)

  const cards: Flashcard[] = unit?.flashcards ?? []
  const due = cards.filter(c => new Date(c.due_date) <= new Date())
  const studyCards = filter === 'due' ? due : cards

  const statusColor: Record<string, string> = { mastered:'green', learning:'yellow', new:'sky' }

  const handleRate = async (id: string, rating: string) => {
    const status = rating === 'easy' ? 'mastered' : rating === 'good' ? 'learning' : 'new'
    const days   = rating === 'easy' ? 7 : rating === 'good' ? 3 : 1
    const dueDate = new Date(Date.now() + days * 86400000).toISOString()
    await supabase.from('flashcards').update({ status, due_date: dueDate }).eq('id', id)
  }

  const handleSave = async () => {
    if (!front.trim() || !back.trim() || !unit) return
    await supabase.from('flashcards').insert({ unit_id: unit.id, user_id: state.user.id, front: front.trim(), back: back.trim() })
    await refreshClasses()
    setFront(''); setBack(''); setCreating(false)
    setSaveFlash(true); setTimeout(() => setSaveFlash(false), 2000)
  }

  if (studying) return (
    <div className="anim-fade-up">
      <button onClick={() => setStudying(false)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 btn-press">
        <ArrowLeft size={16}/> Back
      </button>
      <FlashcardStudy cards={studyCards} onDone={() => { setStudying(false); refreshClasses() }} onRate={handleRate}/>
    </div>
  )

  return (
    <div className="anim-fade-up space-y-5">
      {saveFlash && (
        <div className="fixed bottom-24 sm:bottom-8 left-1/2 -translate-x-1/2 z-50 anim-pop-in bg-success text-white px-5 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 text-sm font-semibold">
          <Check size={16}/> Card saved!
        </div>
      )}

      <div className="flex items-center gap-3">
        <button onClick={() => dispatch({ type:'SET_MODULE', module:null })}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press"><ArrowLeft size={18}/></button>
        <div>
          <h2 className="font-bold text-lg text-charcoal dark:text-white">Flashcards</h2>
          <div className="text-xs text-gray-400">{unit?.name}</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          {label:'Mastered',count:cards.filter(c=>c.status==='mastered').length,color:'text-success',bg:'bg-green-50 dark:bg-green-900/20'},
          {label:'Learning',count:cards.filter(c=>c.status==='learning').length,color:'text-yellow-500',bg:'bg-yellow-50 dark:bg-yellow-900/20'},
          {label:'New',     count:cards.filter(c=>c.status==='new').length,      color:'text-sky',    bg:'bg-blue-50 dark:bg-blue-900/20'},
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-3 text-center`}>
            <div className={`text-2xl font-bold ${s.color}`}>{s.count}</div>
            <div className="text-xs text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Btn icon={Play} className="flex-1" disabled={cards.length===0}
          onClick={() => { setFilter('all'); setStudying(true) }}>
          Study All ({cards.length})
        </Btn>
        {due.length > 0 && (
          <Btn icon={RefreshCw} variant="secondary" className="flex-1"
            onClick={() => { setFilter('due'); setStudying(true) }}>
            Due Today ({due.length})
          </Btn>
        )}
      </div>

      {creating
        ? <div className="bg-lavender/5 dark:bg-purple-900/20 border border-lavender/30 rounded-2xl p-4 space-y-3 anim-fade-up">
            <div className="font-semibold text-sm text-charcoal dark:text-white flex items-center gap-2"><Plus size={15} className="text-lavender"/>New Flashcard</div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">Front</label>
              <textarea value={front} onChange={e=>setFront(e.target.value)} rows={2} placeholder="Term or question…"
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-lavender resize-none"/>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">Back</label>
              <textarea value={back} onChange={e=>setBack(e.target.value)} rows={3} placeholder="Answer or explanation…"
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-lavender resize-none"/>
            </div>
            <div className="flex gap-2 justify-end">
              <Btn variant="ghost" size="sm" onClick={() => setCreating(false)}>Cancel</Btn>
              <Btn icon={Check} size="sm" disabled={!front.trim()||!back.trim()} onClick={handleSave}>Save Card</Btn>
            </div>
          </div>
        : <button onClick={() => setCreating(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 border-dashed border-lavender/40 text-lavender text-sm font-semibold hover:bg-lavender/5 btn-press">
            <Plus size={16}/> Create Card Manually
          </button>
      }

      <div className="space-y-2">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">All Cards ({cards.length})</div>
        {cards.map((card, i) => (
          <div key={card.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-3 flex items-start gap-3">
            <div className="text-xs font-bold text-gray-300 w-5 flex-shrink-0 mt-0.5">{i+1}</div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-charcoal dark:text-white">{card.front}</div>
              <div className="text-xs text-gray-400 mt-0.5 line-clamp-1">{card.back}</div>
            </div>
            <Badge color={statusColor[card.status]||'sky'}>{card.status}</Badge>
          </div>
        ))}
        {cards.length === 0 && (
          <EmptyState icon="🗂️" title="No flashcards yet" sub="Create your first card manually above."
            action={<Btn icon={Plus} onClick={() => setCreating(true)}>Create First Card</Btn>}/>
        )}
      </div>
    </div>
  )
}
