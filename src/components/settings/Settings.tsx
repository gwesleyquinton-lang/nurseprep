'use client'
import { useState } from 'react'
import { User, Moon, Sun, Bell, Shield, LogOut, ChevronRight, Check, Palette } from 'lucide-react'
import { Btn, Card } from '../ui'

const THEMES = [
  { label: 'Lavender', color: '#C3B1E1' },
  { label: 'Mint', color: '#B5EAD7' },
  { label: 'Sky', color: '#A7C7E7' },
  { label: 'Coral', color: '#FFDAC1' },
  { label: 'Rose', color: '#D4A5A5' },
]

export default function Settings({ state, dispatch, supabase }: {
  state: any; dispatch: any; supabase: any
}) {
  const [editingName, setEditingName] = useState(false)
  const [name, setName] = useState(state.user.name)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [notifs, setNotifs] = useState(true)

  const saveName = async () => {
    if (!name.trim()) return
    setSaving(true)
    await supabase.from('profiles').update({ name: name.trim() }).eq('id', state.user.id)
    dispatch({ type: 'SET_USER_NAME', name: name.trim() })
    setSaving(false)
    setSaved(true)
    setEditingName(false)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/auth/login'
  }

  return (
    <div className="anim-fade-up space-y-6">
      <h1 className="font-bold text-xl text-charcoal dark:text-white">Settings</h1>

      {saved && (
        <div className="fixed bottom-24 sm:bottom-8 left-1/2 -translate-x-1/2 z-50 anim-pop-in bg-success text-white px-5 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 text-sm font-semibold">
          <Check size={16}/> Saved!
        </div>
      )}

      <Card className="space-y-1">
        <div className="flex items-center gap-2 mb-3 pb-3 border-b border-gray-100 dark:border-gray-700">
          <div className="w-10 h-10 rounded-full bg-lavender/20 flex items-center justify-center text-lavender font-bold text-lg">
            {state.user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-sm text-charcoal dark:text-white">{state.user.name}</div>
            <div className="text-xs text-gray-400">{state.user.email}</div>
          </div>
        </div>

        <div className="flex items-center gap-3 py-2">
          <User size={16} className="text-gray-400 flex-shrink-0"/>
          {editingName ? (
            <div className="flex-1 flex gap-2">
              <input value={name} onChange={e => setName(e.target.value)}
                className="flex-1 px-3 py-1.5 text-sm border border-lavender/40 rounded-xl bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-lavender"
                onKeyDown={e => { if (e.key === 'Enter') saveName(); if (e.key === 'Escape') { setEditingName(false); setName(state.user.name) }}}
                autoFocus/>
              <Btn size="sm" onClick={saveName} disabled={saving}>Save</Btn>
              <Btn size="sm" variant="ghost" onClick={() => { setEditingName(false); setName(state.user.name) }}>Cancel</Btn>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400">Display Name</div>
                <div className="text-sm font-medium text-charcoal dark:text-white">{state.user.name}</div>
              </div>
              <button onClick={() => setEditingName(true)}
                className="text-xs text-lavender font-semibold hover:opacity-80 btn-press">Edit</button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 py-2">
          <Shield size={16} className="text-gray-400 flex-shrink-0"/>
          <div className="flex-1">
            <div className="text-xs text-gray-400">Email</div>
            <div className="text-sm font-medium text-charcoal dark:text-white">{state.user.email}</div>
          </div>
        </div>
      </Card>

      <Card className="space-y-1">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Appearance</div>

        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-3">
            {state.darkMode ? <Moon size={16} className="text-lavender"/> : <Sun size={16} className="text-gray-400"/>}
            <div>
              <div className="text-sm font-medium text-charcoal dark:text-white">Dark Mode</div>
              <div className="text-xs text-gray-400">{state.darkMode ? 'On' : 'Off'}</div>
            </div>
          </div>
          <button onClick={() => dispatch({ type: 'TOGGLE_DARK' })}
            className={`relative w-12 h-6 rounded-full transition-colors btn-press ${state.darkMode ? 'bg-lavender' : 'bg-gray-200 dark:bg-gray-600'}`}>
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${state.darkMode ? 'translate-x-7' : 'translate-x-1'}`}/>
          </button>
        </div>

        <div className="py-2">
          <div className="flex items-center gap-3 mb-3">
            <Palette size={16} className="text-gray-400"/>
            <div className="text-sm font-medium text-charcoal dark:text-white">Accent Color</div>
          </div>
          <div className="flex gap-3 pl-7">
            {THEMES.map(t => (
              <button key={t.label} title={t.label}
                className="w-8 h-8 rounded-full shadow-sm btn-press ring-2 ring-offset-2 ring-transparent hover:ring-gray-300 transition-all"
                style={{ background: t.color }}/>
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Notifications</div>
        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-3">
            <Bell size={16} className="text-gray-400"/>
            <div>
              <div className="text-sm font-medium text-charcoal dark:text-white">Daily Review Reminders</div>
              <div className="text-xs text-gray-400">Get reminded when cards are due</div>
            </div>
          </div>
          <button onClick={() => setNotifs(n => !n)}
            className={`relative w-12 h-6 rounded-full transition-colors btn-press ${notifs ? 'bg-lavender' : 'bg-gray-200 dark:bg-gray-600'}`}>
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${notifs ? 'translate-x-7' : 'translate-x-1'}`}/>
          </button>
        </div>
      </Card>

      <Card>
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">About</div>
        {[
          { label: 'Version', value: '1.0.0' },
          { label: 'Classes', value: `${state.classes.length} active` },
          { label: 'Total Cards', value: state.classes.flatMap((c: any) => (c.units ?? []).flatMap((u: any) => u.flashcards ?? [])).length.toString() },
        ].map(item => (
          <div key={item.label} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-700/50 last:border-0">
            <span className="text-sm text-gray-500">{item.label}</span>
            <span className="text-sm font-medium text-charcoal dark:text-white">{item.value}</span>
          </div>
        ))}
      </Card>

      <button onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 border-red-200 dark:border-red-800 text-red-500 font-semibold text-sm hover:bg-red-50 dark:hover:bg-red-900/20 btn-press">
        <LogOut size={16}/> Sign Out
      </button>
    </div>
  )
}
