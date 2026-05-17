'use client'
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Btn } from '../ui'

const COLORS = ['#C3B1E1','#B5EAD7','#FFDAC1','#A7C7E7','#D4A5A5','#F9C7C7','#C7E8F9','#D4EAC8']
const SEMESTERS = ['Spring 2026','Summer 2026','Fall 2026','Spring 2027','Fall 2027']

export default function AddClassModal({ state, dispatch, refreshClasses, supabase }: {
  state: any; dispatch: any; refreshClasses: ()=>Promise<void>; supabase: any
}) {
  const [form, setForm] = useState({ name:'', code:'', semester:'Summer 2026', instructor:'', color:'#C3B1E1', description:'' })
  const [loading, setLoading] = useState(false)
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleCreate = async () => {
    if (!form.name.trim()) return
    setLoading(true)
    const { data } = await supabase.from('classes').insert({
      user_id: state.user.id,
      name: form.name, code: form.code, semester: form.semester,
      instructor: form.instructor, color: form.color, description: form.description,
    }).select().single()
    if (data) {
      await supabase.from('units').insert({ class_id: data.id, name: 'Unit 1: Introduction', position: 0 })
      await refreshClasses()
    }
    dispatch({ type: 'CLOSE_MODAL' })
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="backdrop absolute inset-0" onClick={() => dispatch({ type: 'CLOSE_MODAL' })}/>
      <div className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-t-3xl sm:rounded-3xl shadow-2xl anim-modal max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-bold text-charcoal dark:text-white">Add New Class</h2>
          <button onClick={() => dispatch({ type: 'CLOSE_MODAL' })} className="p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">✕</button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Class Name *</label>
            <input value={form.name} onChange={set('name')} placeholder="e.g. NRSG 3200 – Med-Surg"
              className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-lavender"/>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">Class Code</label>
              <input value={form.code} onChange={set('code')} placeholder="NRSG 3200"
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-lavender"/>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">Semester</label>
              <select value={form.semester} onChange={set('semester')}
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-lavender">
                {SEMESTERS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1 block">Color Theme</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`w-8 h-8 rounded-full transition-all btn-press ${form.color===c?'ring-2 ring-offset-2 ring-gray-400 scale-110':''}`}
                  style={{ background: c }}/>
              ))}
            </div>
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <Btn variant="ghost" onClick={() => dispatch({ type: 'CLOSE_MODAL' })}>Cancel</Btn>
            <Btn icon={Plus} disabled={!form.name.trim()||loading} onClick={handleCreate}>
              {loading ? 'Creating…' : 'Create Class'}
            </Btn>
          </div>
        </div>
      </div>
    </div>
  )
}
