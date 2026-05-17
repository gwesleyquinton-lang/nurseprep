'use client'
import { useState, useRef } from 'react'
import { ArrowLeft, Upload, FileText, Trash2, Plus, Check } from 'lucide-react'
import { Btn, EmptyState } from '../ui'

type ContentFile = { name: string; size: string; type: string; uploadedAt: string }

export default function ContentManager({ state, dispatch, unit }: {
  state: any; dispatch: any; unit: any
}) {
  const [files, setFiles] = useState<ContentFile[]>([])
  const [dragging, setDragging] = useState(false)
  const [flash, setFlash] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const handleFiles = (incoming: FileList | null) => {
    if (!incoming) return
    const now = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    const newFiles: ContentFile[] = Array.from(incoming).map(f => ({
      name: f.name,
      size: formatSize(f.size),
      type: f.type,
      uploadedAt: now,
    }))
    setFiles(prev => [...prev, ...newFiles])
    setFlash(true)
    setTimeout(() => setFlash(false), 2000)
  }

  const getIcon = (type: string) => {
    if (type.includes('pdf')) return '📄'
    if (type.includes('image')) return '🖼️'
    if (type.includes('word') || type.includes('document')) return '📝'
    if (type.includes('presentation') || type.includes('powerpoint')) return '📊'
    if (type.includes('spreadsheet') || type.includes('excel')) return '📈'
    return '📎'
  }

  return (
    <div className="anim-fade-up space-y-5">
      {flash && (
        <div className="fixed bottom-24 sm:bottom-8 left-1/2 -translate-x-1/2 z-50 anim-pop-in bg-success text-white px-5 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 text-sm font-semibold">
          <Check size={16}/> Files added!
        </div>
      )}

      <div className="flex items-center gap-3">
        <button onClick={() => dispatch({ type: 'SET_MODULE', module: null })}
          className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 btn-press"><ArrowLeft size={18}/></button>
        <div>
          <h2 className="font-bold text-lg text-charcoal dark:text-white">Content Manager</h2>
          <div className="text-xs text-gray-400">{unit?.name}</div>
        </div>
      </div>

      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files) }}
        onClick={() => fileRef.current?.click()}
        className={`w-full border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all
          ${dragging
            ? 'border-lavender bg-lavender/10 scale-[1.01]'
            : 'border-gray-200 dark:border-gray-600 hover:border-lavender/50 hover:bg-lavender/5'}`}>
        <Upload size={32} className="mx-auto text-lavender mb-3 opacity-70"/>
        <div className="font-semibold text-sm text-charcoal dark:text-white">Drop files here or click to browse</div>
        <div className="text-xs text-gray-400 mt-1">PDFs, Word docs, PowerPoints, images</div>
        <input ref={fileRef} type="file" className="hidden" multiple
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg"
          onChange={e => handleFiles(e.target.files)}/>
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl px-4 py-3">
        <div className="text-xs font-semibold text-blue-600 dark:text-blue-300 mb-0.5">💡 Coming soon</div>
        <div className="text-xs text-blue-600/70 dark:text-blue-300/70">
          Upload your lecture slides and notes — AI will automatically generate flashcards and practice questions from your materials.
        </div>
      </div>

      {files.length > 0 ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Uploaded Files ({files.length})</div>
            <button onClick={() => setFiles([])} className="text-xs text-red-400 hover:text-red-600 btn-press">Clear all</button>
          </div>
          {files.map((file, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-3 flex items-center gap-3">
              <div className="text-2xl flex-shrink-0">{getIcon(file.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-charcoal dark:text-white truncate">{file.name}</div>
                <div className="text-xs text-gray-400">{file.size} · {file.uploadedAt}</div>
              </div>
              <button onClick={() => setFiles(f => f.filter((_, j) => j !== i))}
                className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 btn-press">
                <Trash2 size={14}/>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="📂" title="No files uploaded" sub="Upload lecture notes, slides, or study guides for this unit."/>
      )}
    </div>
  )
}
