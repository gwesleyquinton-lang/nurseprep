'use client'
import { useState, useCallback } from 'react'
import { ArrowLeft, CheckCircle, XCircle, ChevronRight } from 'lucide-react'
import { Btn, ProgressBar, Confetti } from '../ui'
import type { Question } from '@/lib/types'

function QuizCard({ q, idx, total, onAnswer }: {
  q: Question; idx: number; total: number; onAnswer: (correct: boolean) => void
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const answered = selected !== null

  return (
    <div className="anim-fade-up space-y-4">
      <div className="flex justify-between text-xs text-gray-400 mb-1">
        <span>Question {idx + 1} of {total}</span>
        {q.topic && <span className="bg-lavender/10 text-lavender px-2 py-0.5 rounded-full font-semibold">{q.topic}</span>}
      </div>
      <ProgressBar pct={Math.round((idx / total) * 100)} height="h-1.5"/>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-5">
        <div className="text-sm font-semibold text-charcoal dark:text-white leading-relaxed">{q.question}</div>
      </div>

      <div className="space-y-2">
        {q.choices.map((choice, i) => {
          let cls = 'bg-white dark:bg-gray-800 border-2 border-transparent hover:border-lavender/40'
          if (answered) {
            if (i === q.correct) cls = 'bg-green-50 dark:bg-green-900/20 border-2 border-green-400'
            else if (i === selected) cls = 'bg-red-50 dark:bg-red-900/20 border-2 border-red-400'
            else cls = 'bg-white dark:bg-gray-800 border-2 border-transparent opacity-50'
          }
          return (
            <button key={i} disabled={answered}
              onClick={() => { setSelected(i); onAnswer(i === q.correct) }}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-charcoal dark:text-white transition-all btn-press shadow-sm ${cls}`}>
              <span className="inline-flex w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 items-center justify-center text-xs font-bold mr-2 flex-shrink-0">
                {String.fromCharCode(65 + i)}
              </span>
              {choice}
            </button>
          )
        })}
      </div>

      {answered && q.rationale && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 anim-fade-up">
          <div className="flex items-center gap-2 mb-1.5">
            {selected === q.correct
              ? <CheckCircle size={16} className="text-green-500 flex-shrink-0"/>
              : <XCircle size={16} className="text-red-500 flex-shrink-0"/>}
            <span className="text-xs font-bold text-gray-600 dark:text-gray-300">
              {selected === q.correct ? 'Correct!' : 'Incorrect'} — Rationale
            </span>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{q.rationale}</p>
        </div>
      )}
    </div>
  )
}

export default function QuizModule({ state, dispatch, unit, supabase }: {
  state: any; dispatch: any; unit: any; supabase: any
}) {
  const questions: Question[] = unit?.questions ?? []
  const [quizActive, setQuizActive] = useState(false)
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const handleAnswer = useCallback((correct: boolean) => {
    if (correct) setScore(s => s + 1)
  }, [])

  const handleNext = () => {
    if (idx + 1 >= questions.length) setDone(true)
    else setIdx(i => i + 1)
  }

  if (done) {
    const pct = Math.round((score / questions.length) * 100)
    return (
      <div className="anim-fade-up flex flex-col items-center gap-5 py-8 relative">
        <Confetti active={pct >= 70}/>
        <div className="text-5xl">{pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : '📚'}</div>
        <h2 className="text-xl font-bold text-charcoal dark:text-white">Quiz Complete!</h2>
        <div className={`text-4xl font-bold ${pct >= 70 ? 'text-green-500' : 'text-orange-500'}`}>{pct}%</div>
        <div className="text-sm text-gray-400">{score} / {questions.length} correct</div>
        <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
          <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold text-green-500">{score}</div>
            <div className="text-xs text-gray-400">Correct</div>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold text-red-400">{questions.length - score}</div>
            <div className="text-xs text-gray-400">Incorrect</div>
          </div>
        </div>
        <div className="flex gap-3">
          <Btn variant="secondary" onClick={() => { setIdx(0); setScore(0); setDone(false); setQuizActive(true) }}>Retry Quiz</Btn>
          <Btn onClick={() => { setQuizActive(false); setDone(false); setIdx(0); setScore(0) }}>Back</Btn>
        </div>
      </div>
    )
  }

  if (quizActive && questions.length > 0) {
    const q = questions[idx]
    return (
      <div className="anim-fade-up space-y-4">
        <button onClick={() => { setQuizActive(false); setIdx(0); setScore(0) }}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 btn-press">
          <ArrowLeft size={16}/> Back
        </button>
        <QuizCard key={idx} q={q} idx={idx} total={questions.length} onAnswer={handleAnswer}/>
        <button onClick={handleNext}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-lavender text-white rounded-2xl font-semibold btn-press">
          {idx + 1 >= questions.length ? 'See Results' : 'Next Question'}
          <ChevronRight size={16}/>
        </button>
      </div>
    )
  }

  return (
    <div className="anim-fade-up space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => dispatch({ type: 'SET_MODULE', module: null })}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press"><ArrowLeft size={18}/></button>
        <h2 className="font-bold text-lg text-charcoal dark:text-white">Quiz</h2>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 text-center">
        <div className="text-4xl mb-2">❓</div>
        <div className="text-xl font-bold text-charcoal dark:text-white">{questions.length} questions</div>
        <div className="text-sm text-gray-400 mt-1 mb-2">{unit?.name}</div>
        <div className="flex justify-center gap-4 text-xs text-gray-400 mb-5">
          {(['easy','medium','hard'] as const).map(d => {
            const count = questions.filter(q => q.difficulty === d).length
            return count > 0 ? (
              <span key={d} className={`px-2 py-0.5 rounded-full font-semibold ${
                d === 'easy' ? 'bg-green-100 text-green-600' :
                d === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                'bg-red-100 text-red-600'}`}>{count} {d}</span>
            ) : null
          })}
        </div>
        {questions.length > 0
          ? <Btn className="w-full max-w-xs" onClick={() => setQuizActive(true)}>Start Quiz</Btn>
          : <div className="text-gray-400 text-sm">No questions in this unit yet.</div>
        }
      </div>
    </div>
  )
}
