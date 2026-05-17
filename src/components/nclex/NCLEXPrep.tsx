'use client'
import { useState } from 'react'
import { Target, ChevronRight, CheckCircle, XCircle, BookOpen, TrendingUp, Award } from 'lucide-react'
import { Btn, Card, ProgressBar, ProgressRing } from '../ui'
import type { Class, Question } from '@/lib/types'

const NCLEX_CATEGORIES = [
  { id: 'management', label: 'Management of Care', icon: '🏥', color: '#A7C7E7', pct: 72 },
  { id: 'safety', label: 'Safety & Infection Control', icon: '🛡️', color: '#B5EAD7', pct: 68 },
  { id: 'health', label: 'Health Promotion', icon: '💚', color: '#D4A5A5', pct: 75 },
  { id: 'psycho', label: 'Psychosocial Integrity', icon: '🧠', color: '#C3B1E1', pct: 61 },
  { id: 'basic', label: 'Basic Care & Comfort', icon: '🤲', color: '#FFDAC1', pct: 83 },
  { id: 'pharma', label: 'Pharmacological Therapies', icon: '💊', color: '#FFD54F', pct: 55 },
  { id: 'reduction', label: 'Risk Reduction', icon: '⚠️', color: '#A7C7E7', pct: 70 },
  { id: 'physio', label: 'Physiological Adaptation', icon: '🫀', color: '#B5EAD7', pct: 65 },
]

type NCLEXQuiz = { questions: Question[]; clsName: string }

export default function NCLEXPrep({ state, dispatch }: { state: any; dispatch: any }) {
  const allQuestions: (Question & { _className: string })[] = state.classes.flatMap((cls: Class) =>
    (cls.units ?? []).flatMap((u: any) =>
      (u.questions ?? []).map((q: Question) => ({ ...q, _className: cls.name }))
    )
  )

  const [quizActive, setQuizActive] = useState(false)
  const [quizIdx, setQuizIdx] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [shown, setShown] = useState(false)
  const [score, setScore] = useState(0)
  const [total, setTotal] = useState(0)
  const [done, setDone] = useState(false)

  const sampleSize = Math.min(allQuestions.length, 10)
  const shuffled = [...allQuestions].sort(() => Math.random() - 0.5).slice(0, sampleSize)
  const [quizSet] = useState(shuffled)

  const overallPct = NCLEX_CATEGORIES.reduce((s, c) => s + c.pct, 0) / NCLEX_CATEGORIES.length

  const handleSelect = (i: number) => {
    if (shown) return
    setSelected(i)
    setShown(true)
    setTotal(t => t + 1)
    if (i === quizSet[quizIdx]?.correct) setScore(s => s + 1)
  }

  const handleNext = () => {
    if (quizIdx + 1 >= quizSet.length) { setDone(true); return }
    setQuizIdx(q => q + 1)
    setSelected(null)
    setShown(false)
  }

  const startQuiz = () => {
    setQuizIdx(0); setSelected(null); setShown(false); setScore(0); setTotal(0); setDone(false); setQuizActive(true)
  }

  if (quizActive) {
    if (done) {
      const pct = Math.round((score / total) * 100)
      return (
        <div className="anim-fade-up flex flex-col items-center gap-5 py-8">
          <div className="text-5xl">{pct >= 70 ? '🏆' : '📚'}</div>
          <h2 className="text-xl font-bold text-charcoal dark:text-white">NCLEX Practice Done!</h2>
          <ProgressRing pct={pct} size={100} stroke={8} color="#C3B1E1"/>
          <div className="text-2xl font-bold text-lavender">{pct}%</div>
          <div className="text-sm text-gray-400">{score}/{total} correct · NCLEX passing is ~67%</div>
          <div className="flex gap-3">
            <Btn variant="secondary" onClick={startQuiz}>New Session</Btn>
            <Btn onClick={() => setQuizActive(false)}>Back to NCLEX Hub</Btn>
          </div>
        </div>
      )
    }

    const q = quizSet[quizIdx]
    if (!q) return null

    return (
      <div className="anim-fade-up space-y-4">
        <div className="flex items-center justify-between">
          <button onClick={() => setQuizActive(false)}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 btn-press">
            ← Exit
          </button>
          <div className="text-xs text-gray-400">{quizIdx + 1}/{quizSet.length} · {q._className}</div>
        </div>
        <ProgressBar pct={Math.round((quizIdx / quizSet.length) * 100)} height="h-1.5"/>

        <div className="bg-gradient-to-br from-sky/20 to-lavender/10 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-5 border border-sky/30">
          <div className="flex items-center gap-2 mb-3">
            <Target size={16} className="text-lavender"/>
            <span className="text-xs font-bold text-lavender uppercase tracking-wider">NCLEX Practice</span>
          </div>
          <div className="text-sm font-semibold text-charcoal dark:text-white leading-relaxed">{q.question}</div>
        </div>

        <div className="space-y-2">
          {q.choices.map((choice, i) => {
            let cls = 'bg-white dark:bg-gray-800 border-2 border-transparent hover:border-lavender/40'
            if (shown) {
              if (i === q.correct) cls = 'bg-green-50 dark:bg-green-900/20 border-2 border-green-400'
              else if (i === selected) cls = 'bg-red-50 dark:bg-red-900/20 border-2 border-red-400'
              else cls = 'bg-white dark:bg-gray-800 border-2 border-transparent opacity-50'
            }
            return (
              <button key={i} disabled={shown} onClick={() => handleSelect(i)}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-charcoal dark:text-white transition-all btn-press shadow-sm ${cls}`}>
                <span className="inline-flex w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 items-center justify-center text-xs font-bold mr-2">{String.fromCharCode(65 + i)}</span>
                {choice}
              </button>
            )
          })}
        </div>

        {shown && (
          <div className="anim-fade-up space-y-3">
            {q.rationale && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                <div className="text-xs font-bold text-blue-600 dark:text-blue-300 mb-1">Rationale</div>
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{q.rationale}</p>
              </div>
            )}
            <button onClick={handleNext}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-lavender text-white rounded-2xl font-semibold btn-press">
              {quizIdx + 1 >= quizSet.length ? 'See Results' : 'Next Question'}
              <ChevronRight size={16}/>
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="anim-fade-up space-y-5">
      <h1 className="font-bold text-xl text-charcoal dark:text-white">NCLEX Prep</h1>

      <div className="bg-gradient-to-r from-sky/20 to-lavender/20 dark:from-blue-900/30 dark:to-purple-900/20 rounded-2xl p-5 flex items-center gap-5">
        <ProgressRing pct={Math.round(overallPct)} size={80} stroke={7} color="#C3B1E1"/>
        <div>
          <div className="font-bold text-lg text-charcoal dark:text-white">{Math.round(overallPct)}% NCLEX Ready</div>
          <div className="text-xs text-gray-500 mt-0.5 mb-3">Estimated readiness across all categories</div>
          <Btn icon={Target} size="sm" onClick={startQuiz}
            disabled={allQuestions.length === 0}>
            {allQuestions.length > 0 ? `Practice (${sampleSize} questions)` : 'No questions yet'}
          </Btn>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {NCLEX_CATEGORIES.map(cat => (
          <div key={cat.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{cat.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-charcoal dark:text-white leading-tight truncate">{cat.label}</div>
                <div className="text-xs text-gray-400">{cat.pct}%</div>
              </div>
            </div>
            <ProgressBar pct={cat.pct} color={cat.pct >= 70 ? 'bg-green-400' : cat.pct >= 55 ? 'bg-yellow-400' : 'bg-red-400'} height="h-1.5"/>
          </div>
        ))}
      </div>

      <Card>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={16} className="text-lavender"/>
          <span className="font-bold text-sm text-charcoal dark:text-white">NCLEX Tips</span>
        </div>
        <div className="space-y-2">
          {[
            'Focus on priority setting — "ABC" (Airway, Breathing, Circulation) first',
            'Maslow\'s hierarchy guides client needs prioritization',
            'When in doubt, assess before you intervene',
            'Delegation: RN retains responsibility, LPN/CNA do stable patients',
          ].map((tip, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-gray-500">
              <Award size={12} className="text-lavender mt-0.5 flex-shrink-0"/>
              {tip}
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
