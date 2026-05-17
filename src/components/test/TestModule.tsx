'use client'
import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, Clock, Flag, ChevronLeft, ChevronRight } from 'lucide-react'
import { Btn, ProgressBar, Badge, Confetti } from '../ui'
import type { Question } from '@/lib/types'

export default function TestModule({ state, dispatch, cls, unit }: {
  state: any; dispatch: any; cls: any; unit: any
}) {
  const questions: Question[] = unit?.questions ?? []
  const [testActive, setTestActive] = useState(false)
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const [flagged, setFlagged] = useState<Set<number>>(new Set())
  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [showReview, setShowReview] = useState(false)

  useEffect(() => {
    if (!testActive || done) return
    const t = setInterval(() => setElapsed(e => e + 1), 1000)
    return () => clearInterval(t)
  }, [testActive, done])

  const start = () => {
    setAnswers(new Array(questions.length).fill(null))
    setFlagged(new Set())
    setIdx(0)
    setDone(false)
    setElapsed(0)
    setShowReview(false)
    setTestActive(true)
  }

  const submit = useCallback(() => setDone(true), [])

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (done) {
    const correct = questions.filter((q, i) => answers[i] === q.correct).length
    const pct = Math.round((correct / questions.length) * 100)
    const passed = pct >= 75

    if (showReview) {
      return (
        <div className="anim-fade-up space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowReview(false)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press"><ArrowLeft size={18}/></button>
            <h2 className="font-bold text-lg text-charcoal dark:text-white">Review Answers</h2>
          </div>
          <div className="space-y-3">
            {questions.map((q, i) => {
              const userAnswer = answers[i]
              const isCorrect = userAnswer === q.correct
              return (
                <div key={i} className={`bg-white dark:bg-gray-800 rounded-xl p-4 border-l-4 ${isCorrect ? 'border-green-400' : 'border-red-400'}`}>
                  <div className="text-xs text-gray-400 mb-1">Q{i + 1} {flagged.has(i) && '🚩'}</div>
                  <div className="text-sm font-medium text-charcoal dark:text-white mb-2">{q.question}</div>
                  <div className="space-y-1">
                    {q.choices.map((choice, j) => (
                      <div key={j} className={`text-xs px-2 py-1 rounded-lg ${
                        j === q.correct ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 font-semibold' :
                        j === userAnswer ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-300' :
                        'text-gray-500'}`}>
                        {String.fromCharCode(65 + j)}. {choice}
                      </div>
                    ))}
                  </div>
                  {q.rationale && <div className="mt-2 text-xs text-gray-500 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">{q.rationale}</div>}
                </div>
              )
            })}
          </div>
        </div>
      )
    }

    return (
      <div className="anim-fade-up flex flex-col items-center gap-5 py-8 relative">
        <Confetti active={passed}/>
        <div className="text-5xl">{passed ? '🏆' : '📋'}</div>
        <h2 className="text-xl font-bold text-charcoal dark:text-white">Test Complete</h2>
        <div className={`text-5xl font-bold ${pct >= 90 ? 'text-green-500' : pct >= 75 ? 'text-blue-500' : 'text-orange-500'}`}>{pct}%</div>
        <div className={`px-4 py-1.5 rounded-full font-semibold text-sm ${passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {passed ? 'PASSED' : 'NEEDS REVIEW'}
        </div>
        <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
          <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-green-500">{correct}</div>
            <div className="text-xs text-gray-400">Correct</div>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-red-400">{questions.length - correct}</div>
            <div className="text-xs text-gray-400">Incorrect</div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-gray-500">{formatTime(elapsed)}</div>
            <div className="text-xs text-gray-400">Time</div>
          </div>
        </div>
        <div className="flex gap-3">
          <Btn variant="secondary" onClick={() => setShowReview(true)}>Review Answers</Btn>
          <Btn onClick={start}>Retake Test</Btn>
        </div>
        <button onClick={() => { setTestActive(false); setDone(false) }} className="text-xs text-gray-400 hover:text-gray-600 btn-press">Back to module</button>
      </div>
    )
  }

  if (testActive) {
    const q = questions[idx]
    const progress = answers.filter(a => a !== null).length
    return (
      <div className="anim-fade-up space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-charcoal dark:text-white">Question {idx + 1}/{questions.length}</div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-xs text-gray-400"><Clock size={13}/>{formatTime(elapsed)}</div>
            <button onClick={() => setFlagged(f => { const n = new Set(f); n.has(idx) ? n.delete(idx) : n.add(idx); return n })}
              className={`text-xs btn-press ${flagged.has(idx) ? 'text-orange-500' : 'text-gray-400'}`}>
              <Flag size={14}/>
            </button>
          </div>
        </div>
        <ProgressBar pct={Math.round((progress / questions.length) * 100)} height="h-1.5"/>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            {q.topic && <Badge color="lavender">{q.topic}</Badge>}
            <Badge color={q.difficulty === 'easy' ? 'green' : q.difficulty === 'hard' ? 'red' : 'yellow'}>{q.difficulty}</Badge>
          </div>
          <div className="text-sm font-semibold text-charcoal dark:text-white leading-relaxed">{q.question}</div>
        </div>

        <div className="space-y-2">
          {q.choices.map((choice, i) => (
            <button key={i} onClick={() => setAnswers(a => { const n = [...a]; n[idx] = i; return n })}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all btn-press shadow-sm border-2
                ${answers[idx] === i
                  ? 'border-lavender bg-lavender/10 text-lavender dark:text-purple-300'
                  : 'border-transparent bg-white dark:bg-gray-800 text-charcoal dark:text-white hover:border-lavender/30'}`}>
              <span className="inline-flex w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 items-center justify-center text-xs font-bold mr-2">{String.fromCharCode(65 + i)}</span>
              {choice}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <button onClick={() => setIdx(i => Math.max(0, i - 1))} disabled={idx === 0}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press disabled:opacity-30"><ChevronLeft size={18}/></button>

          <div className="flex gap-1 flex-1 justify-center overflow-x-auto">
            {questions.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)}
                className={`w-6 h-6 rounded-full text-xs font-bold flex-shrink-0 transition-all btn-press
                  ${i === idx ? 'bg-lavender text-white' :
                    flagged.has(i) ? 'bg-orange-200 text-orange-700' :
                    answers[i] !== null ? 'bg-green-200 text-green-700' :
                    'bg-gray-100 dark:bg-gray-700 text-gray-400'}`}>{i + 1}</button>
            ))}
          </div>

          {idx + 1 < questions.length
            ? <button onClick={() => setIdx(i => i + 1)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press"><ChevronRight size={18}/></button>
            : <Btn size="sm" onClick={submit}>Submit</Btn>
          }
        </div>
      </div>
    )
  }

  return (
    <div className="anim-fade-up space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => dispatch({ type: 'SET_MODULE', module: null })}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press"><ArrowLeft size={18}/></button>
        <h2 className="font-bold text-lg text-charcoal dark:text-white">Practice Test</h2>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 text-center">
        <div className="text-4xl mb-2">📋</div>
        <div className="text-xl font-bold text-charcoal dark:text-white">{questions.length}-Question Test</div>
        <div className="text-sm text-gray-400 mt-1 mb-1">{unit?.name}</div>
        <div className="text-xs text-gray-400 mb-5">Passing score: 75% · Navigate freely · Flag for review</div>
        {questions.length > 0
          ? <Btn className="w-full max-w-xs" onClick={start}>Begin Test</Btn>
          : <div className="text-gray-400 text-sm">No questions in this unit yet.</div>
        }
      </div>
    </div>
  )
}
