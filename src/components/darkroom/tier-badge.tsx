import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { TIERS, tierFor } from '@/lib/ascend'
import { cn } from '@/lib/utils'

export function TierBadge({ xp }: { xp: number }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const t = tierFor(xp)
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])
  return (
    <div ref={ref} className="relative hidden shrink-0 md:block">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className="flex h-10 items-center gap-2 rounded-full border border-safelight/30 bg-safelight/10 px-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-safelight">
        <span className="size-1.5 rounded-full bg-safelight" />{t.tier.name} · <span className="tabular-nums">{xp.toLocaleString()} XP</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }}
            className="absolute right-0 top-12 w-72 origin-top-right rounded-2xl border border-foreground/10 bg-surface/90 p-4 shadow-[0_30px_80px_-20px_rgb(0_0_0)] backdrop-blur-2xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">Ascension</p>
            <p className="mt-1 text-sm">{t.next ? <>{(t.next.min - xp).toLocaleString()} XP to <b>{t.next.name}</b></> : 'You moderate the Worlds.'}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-foreground/10">
              <motion.div className="h-full bg-safelight" animate={{ width: `${t.progress * 100}%` }} />
            </div>
            <ol className="mt-4 flex flex-col gap-1.5">
              {TIERS.map((tier, i) => (
                <li key={tier.name} className={cn('flex justify-between text-xs', i === t.index ? 'text-safelight' : i < t.index ? 'text-foreground/70' : 'text-muted-foreground')}>
                  <span>{tier.name}</span><span className="tabular-nums">{tier.min.toLocaleString()}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 border-t border-foreground/10 pt-3 text-[11px] leading-relaxed text-muted-foreground">Earn XP by voting, joining Crews, claiming drops and pinning artifacts.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
