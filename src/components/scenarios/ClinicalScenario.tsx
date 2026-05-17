'use client'
import { useState } from 'react'
import { ArrowLeft, ChevronRight, Heart, AlertCircle, CheckCircle } from 'lucide-react'
import { Btn, Badge, Confetti } from '../ui'
import type { Question } from '@/lib/types'

const SCENARIO_PREFIXES = [
  'A 68-year-old patient with a history of hypertension presents with',
  'You are caring for a post-operative patient who reports',
  'A 45-year-old diabetic patient is admitted with',
  'During your assessment, a newly admitted patient exhibits',
  'A 72-year-old with CHF is experiencing',
]

function buildScenarios(questions: Question[]) {
  return questions.map((q, i) => ({
    id: q.id,
    prefix: SCENARIO_PREFIXES[i % SCENARIO_PREFIXES.length],
    question: q,
  }))
}

export default function ClinicalScenario({ state, dispatch, unit }: {
  state: any; dispatch: any; unit: any
}) {
  const questions: Question[] = unit?.questions ?? []
  const scenarios = buildScenarios(questions)

  const [active, setActive] = useState(false)
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [shown, setShown] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [done, setDone] = useState(false)

  const scenario = scenarios[idx]

  const handleSelect = (i: number) => {
    if (shown) return
    setSelected(i)
    setShown(true)
    if (i === scenario.question.correct) setCorrect(c => c + 1)
  }

  const handleNext = () => {
    if (idx + 1 >= scenarios.length) { setDone(true); return }
    setIdx(i => i + 1)
    setSelected(null)
    setShown(false)
  }

  const reset = () => {
    setIdx(0); setSelected(null); setShown(false); setCorrect(0); setDone(false)
  }

  if (done) {
    const pct = Math.round((correct / scenarios.length) * 100)
    return (
      <div className="anim-fade-up flex flex-col items-center gap-5 py-8 relative">
        <Confetti active={pct >= 70}/>
        <div className="text-5xl">{pct >= 70 ? '🌟' : '💪'}</div>
        <h2 className="text-xl font-bold text-charcoal dark:text-white">Scenarios Complete!</h2>
        <div className={`text-4xl font-bold ${pct >= 70 ? 'text-green-500' : 'text-orange-500'}`}>{pct}%</div>
        <div className="text-sm text-gray-400">{correct}/{scenarios.length} clinical decisions correct</div>
        <div className="flex gap-3">
          <Btn variant="secondary" onClick={reset}>Try Again</Btn>
          <Btn onClick={() => { setActive(false); reset() }}>Back</Btn>
        </div>
      </div>
    )
  }

  if (active && scenario) {
    const q = scenario.question
    return (
      <div className="anim-fade-up space-y-4">
        <div className="flex items-center justify-between">
          <button onClick={() => { setActive(false); reset() }}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 btn-press">
            <ArrowLeft size={16}/> Exit
          </button>
          <span className="text-xs text-gray-400">{idx + 1}/{scenarios.length}</span>
        </div>

        <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 rounded-2xl p-5 border border-pink-100 dark:border-pink-800">
          <div className="flex items-center gap-2 mb-3">
            <Heart size={16} className="text-coral flex-shrink-0"/>
            <span className="text-xs font-bold text-coral uppercase tracking-wider">Clinical Scenario</span>
            {q.topic && <Badge color="coral">{q.topic}</Badge>}
          </div>
          <p className="text-sm text-charcoal dark:text-white leading-relaxed">
            <strong>{scenario.prefix}</strong> {q.question}
          </p>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl px-4 py-2.5 flex items-center gap-2">
          <AlertCircle size={14} className="text-amber-500 flex-shrink-0"/>
          <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">What is your priority nursing action?</span>
        </div>

        <div className="space-y-2">
          {q.choices.map((choice, i) => {
            let cls = 'bg-white dark:bg-gray-800 border-2 border-transparent hover:border-coral/40'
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
            <div className={`flex items-center gap-2 p-3 rounded-xl ${selected === q.correct ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
              {selected === q.correct
                ? <CheckCircle size={18} className="text-green-500 flex-shrink-0"/>
                : <AlertCircle size={18} className="text-red-500 flex-shrink-0"/>}
              <span className={`text-sm font-semibold ${selected === q.correct ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                {selected === q.correct ? 'Correct clinical decision!' : 'Incorrect — review rationale'}
              </span>
            </div>
            {q.rationale && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                <div className="text-xs font-bold text-blue-600 dark:text-blue-300 mb-1">Clinical Rationale</div>
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{q.rationale}</p>
              </div>
            )}
            <button onClick={handleNext}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-coral text-charcoal rounded-2xl font-semibold btn-press">
              {idx + 1 >= scenarios.length ? 'See Results' : 'Next Scenario'}
              <ChevronRight size={16}/>
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="anim-fade-up space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => dispatch({ type: 'SET_MODULE', module: null })}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press"><ArrowLeft size={18}/></button>
        <h2 className="font-bold text-lg text-charcoal dark:text-white">Clinical Scenarios</h2>
      </div>

      <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/20 dark:to-rose-900/20 rounded-2xl p-6 text-center border border-pink-100 dark:border-pink-800">
        <div className="text-4xl mb-2">🏥</div>
        <div className="text-xl font-bold text-charcoal dark:text-white">{scenarios.length} Scenarios</div>
        <div className="text-sm text-gray-400 mt-1 mb-1">{unit?.name}</div>
        <div className="text-xs text-gray-400 mb-5">Apply clinical knowledge to real patient situations</div>
        {scenarios.length > 0
          ? <Btn variant="coral" className="w-full max-w-xs" onClick={() => setActive(true)}>Start Scenarios</Btn>
          : <div className="text-gray-400 text-sm">No questions available yet.</div>
        }
      </div>
    </div>
  )
}
