'use client'
import { useState } from 'react'
import { ArrowLeft, BookOpen, ChevronDown, ChevronUp, Sparkles } from 'lucide-react'
import { Btn, Badge, ProgressBar } from '../ui'
import type { Question } from '@/lib/types'
import type { Flashcard } from '@/lib/types'

const TOPIC_ICONS: Record<string, string> = {
  pharmacology: '💊', anatomy: '🫀', pathophysiology: '🔬',
  assessment: '🩺', interventions: '💉', safety: '⚠️',
  nutrition: '🥗', mental: '🧠', pediatric: '👶', maternal: '🤱',
}

function getIcon(topic: string | null) {
  if (!topic) return '📖'
  const key = Object.keys(TOPIC_ICONS).find(k => topic.toLowerCase().includes(k))
  return key ? TOPIC_ICONS[key] : '📖'
}

export default function LearnModule({ state, dispatch, unit }: {
  state: any; dispatch: any; unit: any
}) {
  const questions: Question[] = unit?.questions ?? []
  const cards: Flashcard[] = unit?.flashcards ?? []
  const [openTopic, setOpenTopic] = useState<string | null>(null)

  const topics = Array.from(new Set(questions.map(q => q.topic).filter(Boolean))) as string[]
  const flashcardTopics = Array.from(new Set(cards.map(() => 'General')))
  const allTopics = topics.length > 0 ? topics : flashcardTopics

  const mastered = cards.filter(c => c.status === 'mastered').length
  const masteryPct = cards.length > 0 ? Math.round((mastered / cards.length) * 100) : 0

  return (
    <div className="anim-fade-up space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => dispatch({ type: 'SET_MODULE', module: null })}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press"><ArrowLeft size={18}/></button>
        <div>
          <h2 className="font-bold text-lg text-charcoal dark:text-white">Learn</h2>
          <div className="text-xs text-gray-400">{unit?.name}</div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-lavender/20 to-mint/20 dark:from-purple-900/30 dark:to-teal-900/20 rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="font-semibold text-sm text-charcoal dark:text-white">Unit Mastery</div>
          <div className="text-sm font-bold text-lavender">{masteryPct}%</div>
        </div>
        <ProgressBar pct={masteryPct} height="h-2"/>
        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
          <span>{cards.length} flashcards</span>
          <span>{questions.length} practice questions</span>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-lavender/20 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={16} className="text-lavender"/>
          <span className="text-sm font-bold text-charcoal dark:text-white">Study Guide</span>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">
          Work through each topic section below. Review key concepts, then test yourself using the Quiz and Flashcards modules.
          Aim for 80%+ mastery before moving on.
        </p>
      </div>

      {allTopics.length > 0 ? (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Topics</div>
          {allTopics.map(topic => {
            const topicQuestions = questions.filter(q => q.topic === topic)
            const isOpen = openTopic === topic
            return (
              <div key={topic} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
                <button onClick={() => setOpenTopic(isOpen ? null : topic)}
                  className="w-full flex items-center gap-3 p-4 text-left btn-press">
                  <span className="text-2xl">{getIcon(topic)}</span>
                  <div className="flex-1">
                    <div className="font-semibold text-sm text-charcoal dark:text-white">{topic}</div>
                    <div className="text-xs text-gray-400">{topicQuestions.length} questions</div>
                  </div>
                  {isOpen ? <ChevronUp size={16} className="text-gray-400"/> : <ChevronDown size={16} className="text-gray-400"/>}
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 space-y-2 anim-fade-up border-t border-gray-100 dark:border-gray-700 pt-3">
                    {topicQuestions.length === 0 ? (
                      <p className="text-xs text-gray-400">No questions tagged for this topic yet.</p>
                    ) : (
                      topicQuestions.map((q, i) => (
                        <div key={q.id} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                          <div className="flex items-start gap-2">
                            <span className="text-xs font-bold text-gray-400 flex-shrink-0 mt-0.5">{i + 1}.</span>
                            <div>
                              <p className="text-xs font-medium text-charcoal dark:text-white leading-relaxed">{q.question}</p>
                              <div className="mt-1.5 space-y-1">
                                {q.choices.map((c, j) => (
                                  <div key={j} className={`text-xs px-2 py-1 rounded-lg ${j === q.correct ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 font-semibold' : 'text-gray-500'}`}>
                                    {String.fromCharCode(65 + j)}. {c}
                                  </div>
                                ))}
                              </div>
                              {q.rationale && (
                                <p className="mt-2 text-xs text-gray-400 italic leading-relaxed">{q.rationale}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Key Terms</div>
          {cards.length > 0 ? (
            cards.slice(0, 10).map(card => (
              <div key={card.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-3 flex items-start gap-3">
                <BookOpen size={14} className="text-lavender mt-0.5 flex-shrink-0"/>
                <div>
                  <div className="text-sm font-semibold text-charcoal dark:text-white">{card.front}</div>
                  <div className="text-xs text-gray-400 mt-0.5 leading-relaxed">{card.back}</div>
                </div>
                <Badge color={card.status === 'mastered' ? 'green' : card.status === 'learning' ? 'yellow' : 'sky'}>{card.status}</Badge>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-400">
              <div className="text-3xl mb-2">📖</div>
              <div className="font-medium">No content yet</div>
              <div className="text-sm mt-1">Add flashcards or questions to see study material here</div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => dispatch({ type: 'SET_MODULE', module: 'flashcards' })}
          className="bg-purple-50 dark:bg-purple-900/20 rounded-2xl p-4 text-center tile-hover btn-press">
          <div className="text-2xl mb-1">🗂️</div>
          <div className="text-xs font-bold text-charcoal dark:text-white">Flashcards</div>
          <div className="text-xs text-gray-400">{cards.length} cards</div>
        </button>
        <button onClick={() => dispatch({ type: 'SET_MODULE', module: 'quiz' })}
          className="bg-orange-50 dark:bg-orange-900/20 rounded-2xl p-4 text-center tile-hover btn-press">
          <div className="text-2xl mb-1">❓</div>
          <div className="text-xs font-bold text-charcoal dark:text-white">Practice Quiz</div>
          <div className="text-xs text-gray-400">{questions.length} questions</div>
        </button>
      </div>
    </div>
  )
}
