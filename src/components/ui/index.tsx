'use client'
import { useEffect, useState } from 'react'
import { Check, Info } from 'lucide-react'

// ── Button ──────────────────────────────────────────────────────
type BtnVariant = 'primary'|'secondary'|'coral'|'ghost'|'danger'|'sky'|'success'|'outline'
export function Btn({ children, onClick, variant='primary', size='md', className='', disabled=false, icon: Icon=null }: {
  children: React.ReactNode; onClick?: ()=>void; variant?: BtnVariant
  size?: 'sm'|'md'|'lg'; className?: string; disabled?: boolean; icon?: any
}) {
  const base = 'btn-press inline-flex items-center gap-2 font-semibold rounded-2xl transition-all focus:outline-none'
  const sizes = { sm:'px-3 py-1.5 text-xs', md:'px-4 py-2 text-sm', lg:'px-6 py-3 text-base' }
  const variants: Record<BtnVariant,string> = {
    primary:   'bg-lavender text-white shadow-sm hover:opacity-90',
    secondary: 'bg-mint text-charcoal shadow-sm hover:opacity-90',
    coral:     'bg-coral text-charcoal shadow-sm hover:opacity-90',
    ghost:     'bg-transparent text-charcoal hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-white',
    danger:    'bg-danger text-white shadow-sm hover:opacity-90',
    sky:       'bg-sky text-charcoal shadow-sm hover:opacity-90',
    success:   'bg-success text-white shadow-sm hover:opacity-90',
    outline:   'bg-transparent border-2 border-lavender text-lavender hover:bg-lavender hover:text-white',
  }
  return (
    <button onClick={onClick} disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${disabled?'opacity-50 cursor-not-allowed':''} ${className}`}>
      {Icon && <Icon size={size==='sm'?14:size==='lg'?20:16}/>}
      {children}
    </button>
  )
}

// ── Card ────────────────────────────────────────────────────────
export function Card({ children, className='', onClick, style }: {
  children: React.ReactNode; className?: string; onClick?: ()=>void; style?: React.CSSProperties
}) {
  return (
    <div onClick={onClick} style={style}
      className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-4 ${onClick?'tile-hover cursor-pointer':''} ${className}`}>
      {children}
    </div>
  )
}

// ── Modal ───────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size='md' }: {
  open: boolean; onClose: ()=>void; title: string; children: React.ReactNode; size?: 'sm'|'md'|'lg'|'xl'
}) {
  const sizes = { sm:'max-w-sm', md:'max-w-md', lg:'max-w-lg', xl:'max-w-2xl' }
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="backdrop absolute inset-0" onClick={onClose}/>
      <div className={`relative w-full ${sizes[size]} bg-white dark:bg-gray-800 rounded-t-3xl sm:rounded-3xl shadow-2xl anim-modal max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-bold text-charcoal dark:text-white">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">✕</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

// ── ProgressBar ─────────────────────────────────────────────────
export function ProgressBar({ pct=0, color='bg-lavender', height='h-2', className='' }: {
  pct?: number; color?: string; height?: string; className?: string
}) {
  const [d, setD] = useState(0)
  useEffect(() => { const t = setTimeout(() => setD(pct), 100); return () => clearTimeout(t) }, [pct])
  return (
    <div className={`w-full bg-gray-100 dark:bg-gray-700 rounded-full ${height} overflow-hidden ${className}`}>
      <div className={`${color} ${height} rounded-full transition-all duration-1000 ease-out`} style={{width:`${d}%`}}/>
    </div>
  )
}

// ── ProgressRing ─────────────────────────────────────────────────
export function ProgressRing({ pct=0, size=56, stroke=5, color='#C3B1E1', bg='#f0e8f8' }: {
  pct?: number; size?: number; stroke?: number; color?: string; bg?: string
}) {
  const r = (size-stroke*2)/2
  const circ = 2*Math.PI*r
  const dash = circ*(pct/100)
  return (
    <svg width={size} height={size} className="ring-progress">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={bg} strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{transition:'stroke-dasharray 1s ease'}}/>
    </svg>
  )
}

// ── Badge ───────────────────────────────────────────────────────
const badgeColors: Record<string,string> = {
  lavender:'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200',
  mint:'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200',
  coral:'bg-orange-100 text-orange-700',
  sky:'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200',
  mauve:'bg-pink-100 text-pink-700',
  red:'bg-red-100 text-red-700',
  green:'bg-emerald-100 text-emerald-700',
  yellow:'bg-yellow-100 text-yellow-700',
}
export function Badge({ children, color='lavender' }: { children: React.ReactNode; color?: string }) {
  return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${badgeColors[color]||badgeColors.lavender}`}>{children}</span>
}

// ── Confetti ─────────────────────────────────────────────────────
export function Confetti({ active }: { active: boolean }) {
  if (!active) return null
  const pieces = Array.from({length:18},(_,i)=>({
    id:i, color:['#C3B1E1','#B5EAD7','#FFDAC1','#A7C7E7','#D4A5A5','#FFD54F','#81C784'][i%7],
    left:`${Math.random()*100}%`, delay:`${Math.random()*0.4}s`, size:`${6+Math.random()*8}px`,
  }))
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
      {pieces.map(p=>(
        <div key={p.id} className="confetti-piece absolute"
          style={{left:p.left,top:'-10px',width:p.size,height:p.size,background:p.color,animationDelay:p.delay,borderRadius:Math.random()>.5?'50%':'2px'}}/>
      ))}
    </div>
  )
}

// ── StatCard ─────────────────────────────────────────────────────
export function StatCard({ icon: Icon, label, value, sub, color='text-lavender' }: {
  icon: any; label: string; value: string|number; sub?: string; color?: string
}) {
  return (
    <Card className="flex items-center gap-3">
      <div className={`p-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 ${color}`}>
        <Icon size={22}/>
      </div>
      <div>
        <div className="text-2xl font-bold text-charcoal dark:text-white leading-none">{value}</div>
        <div className="text-xs text-gray-500 mt-0.5">{label}</div>
        {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
      </div>
    </Card>
  )
}

// ── EmptyState ───────────────────────────────────────────────────
export function EmptyState({ icon, title, sub, action }: {
  icon: string; title: string; sub?: string; action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
      <div className="text-4xl mb-2">{icon}</div>
      <div className="font-semibold text-gray-600 dark:text-gray-300 text-lg">{title}</div>
      {sub && <div className="text-sm text-gray-400 max-w-xs">{sub}</div>}
      {action}
    </div>
  )
}

// ── Charts ───────────────────────────────────────────────────────
export function BarChart({ data=[], labels=[], color='#C3B1E1', height=80 }: {
  data?: number[]; labels?: string[]; color?: string; height?: number
}) {
  const max = Math.max(...data, 1)
  return (
    <div className="flex items-end gap-1.5" style={{height}}>
      {data.map((v,i)=>(
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full rounded-t-lg transition-all duration-700"
            style={{height:`${(v/max)*height*0.85}px`,background:color,minHeight:v>0?'4px':'0',opacity:0.7+(i/data.length)*0.3}}/>
          {labels[i] && <span className="text-xs text-gray-400" style={{fontSize:'10px'}}>{labels[i]}</span>}
        </div>
      ))}
    </div>
  )
}

export function LineChart({ data=[], height=100, color='#C3B1E1' }: {
  data?: number[]; height?: number; color?: string
}) {
  if (data.length < 2) return null
  const width=300, max=Math.max(...data,1), min=Math.min(...data,0), range=max-min||1, pad=10
  const pts = data.map((v,i)=>[pad+(i/(data.length-1))*(width-pad*2), pad+(1-(v-min)/range)*(height-pad*2)])
  const d = pts.map((p,i)=>`${i===0?'M':'L'}${p[0]},${p[1]}`).join(' ')
  const fill = d + ` L${pts[pts.length-1][0]},${height} L${pts[0][0]},${height} Z`
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{height}}>
      <defs><linearGradient id="lg1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
        <stop offset="100%" stopColor={color} stopOpacity="0"/>
      </linearGradient></defs>
      <path d={fill} fill="url(#lg1)"/>
      <path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      {pts.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill={color} stroke="white" strokeWidth="1.5"/>)}
    </svg>
  )
}

export function HeatMap({ data=[] }: { data?: {day:number;count:number}[] }) {
  const colors = ['#f3f4f6','#DDD6F3','#C3B1E1','#9b8fcf','#7c6dbf']
  return (
    <div>
      <div className="flex flex-wrap gap-0.5">
        {data.map((item,i)=>(
          <div key={i} className="rounded-sm" title={`${item.count} sessions`}
            style={{width:14,height:14,background:colors[Math.min(item.count,4)]}}/>
        ))}
      </div>
    </div>
  )
}
