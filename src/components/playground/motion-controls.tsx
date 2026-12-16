import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from 'framer-motion'
import { Check, ChevronDown, Search, X } from 'lucide-react'

const spring = { type: 'spring', stiffness: 380, damping: 28 } as const

export function MagneticButton({ children, onClick, className }: { children: ReactNode; onClick: () => void; className: string }) {
  const x = useSpring(0, spring), y = useSpring(0, spring)
  const innerX = useTransform(x, v => v * 1.4), innerY = useTransform(y, v => v * 1.4)
  const reduced = useReducedMotion()
  return <motion.button type="button" className={className} style={{ x, y }} onPointerMove={e => { if (reduced || e.pointerType === 'touch') return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * .12); y.set((e.clientY - r.top - r.height / 2) * .18) }} onPointerLeave={() => { x.set(0); y.set(0) }} onClick={onClick}>
    <motion.span style={{ x: innerX, y: innerY }} className="flex items-center gap-1.5">{children}</motion.span>
  </motion.button>
}

export function HoldConfirm({ onConfirm = () => {}, label = 'Hold to delete', children, className = '' }: { onConfirm?: () => void; label?: string; children?: ReactNode; className?: string }) {
  const [confirmed, setConfirmed] = useState(false), [holding, setHolding] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const active = useRef(false), confirmedRef = useRef(false)
  const progress = useMotionValue(0), controls = useRef<ReturnType<typeof animate> | null>(null)
  function cancel() {
    active.current = false
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    controls.current?.stop()
    setHolding(false)
    if (!confirmedRef.current) controls.current = animate(progress, 0, { duration: .3 })
  }
  function start() {
    if (active.current || confirmedRef.current) return
    active.current = true; setHolding(true)
    controls.current?.stop(); progress.set(0)
    controls.current = animate(progress, 1, { duration: 1.2, ease: 'linear' })
    timer.current = setTimeout(() => {
      if (!active.current) return
      active.current = false; confirmedRef.current = true; timer.current = null
      setHolding(false); setConfirmed(true); progress.set(1); onConfirm()
    }, 1200)
  }
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); controls.current?.stop() }, [])
  return <motion.button type="button" className={`relative isolate overflow-hidden touch-none select-none ${className}`} aria-label={confirmed ? 'Deletion confirmed' : label} title="Hold for 1.2 seconds to remove. Release to cancel." onPointerDown={e => { if (e.button !== 0) return; e.currentTarget.setPointerCapture?.(e.pointerId); start() }} onPointerUp={cancel} onPointerCancel={cancel} onLostPointerCapture={cancel} onBlur={cancel}
    onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start() } }} onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); cancel() } }} animate={{ scale: confirmed ? [1, .94, 1.03, 1] : 1 }}>
    <motion.span className="absolute inset-0 -z-10 origin-left bg-safelight/45" style={{ scaleX: progress }} />
    {children ?? (confirmed ? 'Deleted' : holding ? 'Keep holding…' : label)}
  </motion.button>
}

export function UnrollingSearch({ query, onQuery }: { query: string; onQuery: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const expanded = open || Boolean(query)
  return <motion.div layout className="relative ml-auto flex h-10 min-w-0 items-center overflow-hidden rounded-full border border-foreground/10 bg-surface/70" animate={{ width: expanded ? 340 : 40 }} style={{ maxWidth: '100%' }} transition={spring}
    onAnimationComplete={() => { if (open) input.current?.focus() }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget) && !query) setOpen(false) }}>
    <button type="button" aria-label="Open archive search" onClick={() => { setOpen(true); input.current?.focus() }} className="flex size-10 shrink-0 items-center justify-center text-muted-foreground"><Search size={16} /></button>
    <AnimatePresence>{expanded && <motion.div className="flex min-w-0 flex-1 items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <input ref={input} type="search" aria-label="Search the archive" value={query} onChange={e => onQuery(e.target.value)} placeholder="Baldwin, brutalism, 35mm…" className="h-10 min-w-0 w-full bg-transparent text-sm outline-hidden placeholder:text-muted-foreground" onKeyDown={e => { if (e.key === 'Escape') { onQuery(''); setOpen(false) } }} />
      <button type="button" aria-label="Clear and close search" onClick={() => { onQuery(''); setOpen(false) }} className="flex size-9 shrink-0 items-center justify-center"><X size={14} /></button>
    </motion.div>}</AnimatePresence>
  </motion.div>
}

export function VelocityBadge({ children }: { children: ReactNode }) {
  const x = useMotionValue(0), y = useMotionValue(0), velocity = useVelocity(x)
  const reduced = useReducedMotion()
  const rotate = useSpring(useTransform(velocity, [-1400, 0, 1400], [-18, 0, 18]), { stiffness: 230, damping: 20 })
  return <motion.div drag={!reduced} dragConstraints={{ left: -45, right: 45, top: -20, bottom: 45 }} dragElastic={.12} dragMomentum={false} style={{ x, y, rotate: reduced ? 0 : rotate, touchAction: 'none' }} onDragEnd={() => { animate(x, 0, spring); animate(y, 0, spring) }} className="shrink-0 cursor-grab active:cursor-grabbing" title="Drag your tier badge">{children}</motion.div>
}

export function LiquidHeart({ filled }: { filled: boolean }) {
  const id = useId()
  // Unique stable IDs supplied by React keep the clip local to each save control.
  return <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 42 6 24C-5 9 15-1 24 12 33-1 53 9 42 24Z" fill="none" stroke="currentColor" strokeWidth="3" />
    <svg x="0" y="0" width="48" height="48" viewBox="0 0 48 48"><defs><clipPath id={id}><path d="M24 42 6 24C-5 9 15-1 24 12 33-1 53 9 42 24Z" /></clipPath></defs><g clipPath={`url(#${id})`}><motion.g initial={false} animate={{ y: filled ? -14 : 42 }} transition={{ type: 'spring', stiffness: 80, damping: 15 }}><motion.path fill="currentColor" initial={false} animate={{ d: filled ? ['M-10 15 Q10 2 24 15 T58 15 V60 H-10 Z', 'M-10 15 Q10 26 24 15 T58 15 V60 H-10 Z', 'M-10 15 Q10 8 24 15 T58 15 V60 H-10 Z', 'M-10 15 Q10 18 24 15 T58 15 V60 H-10 Z', 'M-10 15 Q10 15 24 15 T58 15 V60 H-10 Z'] : 'M-10 15 Q10 15 24 15 T58 15 V60 H-10 Z' }} transition={{ duration: 1.4 }} /></motion.g></g></svg>
  </svg>
}

export function MorphAction({ label, onComplete }: { label: string; onComplete: () => void }) {
  const [phase, setPhase] = useState<'idle' | 'working' | 'done'>('idle')
  const progress = useMotionValue(0)
  useEffect(() => { if (phase !== 'working') return; const run = animate(progress, 1, { duration: 1.2, ease: 'easeInOut', onComplete: () => setPhase('done') }); return () => run.stop() }, [phase, progress])
  useEffect(() => { if (phase !== 'done') return; const t = setTimeout(onComplete, 350); return () => clearTimeout(t) }, [phase, onComplete])
  return <div className="flex h-12 w-full items-center justify-center"><motion.button type="button" layout className="relative flex items-center justify-center overflow-hidden bg-foreground text-xs font-semibold uppercase tracking-[0.16em] text-background" disabled={phase !== 'idle'} onClick={() => setPhase('working')} animate={{ width: phase === 'working' ? '80%' : phase === 'done' ? 48 : '100%', height: phase === 'working' ? 10 : 48, borderRadius: phase === 'working' ? 5 : 24 }} transition={spring} aria-label={label}>
    {phase === 'working' ? <motion.span className="absolute inset-0 origin-left bg-safelight" style={{ scaleX: progress }} /> : phase === 'done' ? <Check size={20} /> : label}
  </motion.button><span role="status" className="sr-only">{phase === 'working' ? 'Preparing offer' : phase === 'done' ? 'Offer ready' : ''}</span></div>
}

export function OriginSelect({ value, options, label, onChange }: { value: string; options: string[]; label: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false), [side, setSide] = useState<'left' | 'right'>('right')
  const wrap = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (!open) return; function outside(e: PointerEvent) { if (!wrap.current?.contains(e.target as Node)) setOpen(false) } document.addEventListener('pointerdown', outside); return () => document.removeEventListener('pointerdown', outside) }, [open])
  return <div className="relative shrink-0" ref={wrap} onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); trigger.current?.focus() } }}><button ref={trigger} type="button" aria-label={label} aria-expanded={open} className="flex h-9 max-w-36 items-center gap-2 rounded-full border border-foreground/15 bg-background px-3 text-xs" onClick={() => { const r = trigger.current?.getBoundingClientRect(); setSide(r && r.left + 208 < window.innerWidth - 12 ? 'left' : 'right'); setOpen(!open) }}><span className="truncate">{value || 'Unfiled'}</span><ChevronDown size={12} /></button>
    <AnimatePresence>{open && <motion.div className="absolute top-full z-30 mt-2 w-52 rounded-2xl border border-foreground/15 bg-surface p-1.5 shadow-xl" style={{ [side]: 0, transformOrigin: `top ${side}` }} initial={{ scale: .85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .85, opacity: 0 }} transition={spring}>
      {['', ...options].map((item, i) => <button autoFocus={i === 0} type="button" key={item} aria-pressed={value === item} onClick={() => { onChange(item); setOpen(false); trigger.current?.focus() }} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-foreground/10">{item || 'Unfiled'}{value === item && <Check size={12} />}</button>)}
    </motion.div>}</AnimatePresence></div>
}
