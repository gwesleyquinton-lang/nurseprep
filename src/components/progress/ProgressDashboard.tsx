'use client'
import { TrendingUp, Layers, Zap, Target, Clock, Award } from 'lucide-react'
import { Card, ProgressBar, ProgressRing, StatCard, BarChart } from '../ui'
import type { Class } from '@/lib/types'

export default function ProgressDashboard({ state, dispatch }: { state: any; dispatch: any }) {
  const classes: Class[] = state.classes

  const allCards = classes.flatMap(c => (c.units ?? []).flatMap(u => u.flashcards ?? []))
  const allQuestions = classes.flatMap(c => (c.units ?? []).flatMap(u => u.questions ?? []))
  const mastered = allCards.filter(f => f.status === 'mastered').length
  const learning = allCards.filter(f => f.status === 'learning').length
  const newCards = allCards.filter(f => f.status === 'new').length
  const due = allCards.filter(f => new Date(f.due_date) <= new Date()).length
  const masteryPct = allCards.length > 0 ? Math.round((mastered / allCards.length) * 100) : 0

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const mockWeeklyData = [4, 7, 3, 9, 5, 8, 6]

  return (
    <div className="anim-fade-up space-y-6">
      <h1 className="font-bold text-xl text-charcoal dark:text-white">Progress</h1>

      <div className="bg-gradient-to-r from-lavender/20 to-mint/20 dark:from-purple-900/30 dark:to-teal-900/20 rounded-2xl p-5 flex items-center gap-5">
        <ProgressRing pct={masteryPct} size={90} stroke={8} color="#C3B1E1"/>
        <div>
          <div className="text-2xl font-bold text-charcoal dark:text-white">{masteryPct}%</div>
          <div className="text-sm text-gray-500">Overall Mastery</div>
          <div className="text-xs text-gray-400 mt-1">{mastered} of {allCards.length} cards mastered</div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={Layers} label="Total Cards" value={allCards.length} color="text-lavender"/>
        <StatCard icon={Award} label="Mastered" value={mastered} color="text-green-500"/>
        <StatCard icon={Zap} label="Due Today" value={due} color="text-orange-500"/>
        <StatCard icon={Target} label="Questions" value={allQuestions.length} color="text-sky"/>
      </div>

      <Card>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} className="text-lavender"/>
          <span className="font-bold text-sm text-charcoal dark:text-white">Cards Reviewed This Week</span>
        </div>
        <BarChart data={mockWeeklyData} labels={weekDays} color="#C3B1E1" height={80}/>
      </Card>

      <div className="space-y-3">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">By Class</div>
        {classes.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-3xl mb-2">📊</div>
            <div className="font-medium">No classes yet</div>
            <div className="text-sm mt-1">Add classes to track your progress</div>
          </div>
        ) : (
          classes.map(cls => {
            const cards = (cls.units ?? []).flatMap(u => u.flashcards ?? [])
            const mast = cards.filter(f => f.status === 'mastered').length
            const pct = cards.length > 0 ? Math.round((mast / cards.length) * 100) : 0
            const questions = (cls.units ?? []).flatMap(u => u.questions ?? [])
            return (
              <div key={cls.id} onClick={() => dispatch({ type: 'SET_CLASS', id: cls.id })}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-4 cursor-pointer tile-hover"
                style={{ borderLeft: `4px solid ${cls.color}` }}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="font-semibold text-sm text-charcoal dark:text-white">{cls.name}</div>
                    <div className="text-xs text-gray-400">{cls.code} · {cls.semester}</div>
                  </div>
                  <ProgressRing pct={pct} size={48} stroke={4} color={cls.color}/>
                </div>
                <ProgressBar pct={pct} height="h-1.5" className="mb-2"/>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Layers size={11}/>{cards.length} cards</span>
                  <span className="flex items-center gap-1 text-green-500">✓ {mast} mastered</span>
                  <span className="flex items-center gap-1"><Target size={11}/>{questions.length} questions</span>
                </div>
              </div>
            )
          })
        )}
      </div>

      <Card>
        <div className="font-bold text-sm text-charcoal dark:text-white mb-3 flex items-center gap-2">
          <Layers size={15} className="text-lavender"/> Card Status Breakdown
        </div>
        <div className="space-y-2.5">
          {[
            { label: 'Mastered', count: mastered, color: 'bg-green-400', textColor: 'text-green-500' },
            { label: 'Learning', count: learning, color: 'bg-yellow-400', textColor: 'text-yellow-500' },
            { label: 'New', count: newCards, color: 'bg-blue-400', textColor: 'text-blue-500' },
          ].map(s => (
            <div key={s.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className={`font-semibold ${s.textColor}`}>{s.label}</span>
                <span className="text-gray-400">{s.count} ({allCards.length > 0 ? Math.round((s.count / allCards.length) * 100) : 0}%)</span>
              </div>
              <ProgressBar pct={allCards.length > 0 ? Math.round((s.count / allCards.length) * 100) : 0}
                color={s.color} height="h-2"/>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
