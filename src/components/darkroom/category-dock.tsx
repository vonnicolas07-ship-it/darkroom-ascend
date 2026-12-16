
import { motion } from 'framer-motion'
import { Flashlight, Globe2, Sparkles, Sun, Swords } from 'lucide-react'
import { FILTERS, type Filter } from '@/lib/archive'
import { IOS_SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'

export function CategoryDock({
  filter,
  onFilter,
  savedCount,
  spotlight,
  onToggleSpotlight,
  mode,
  onMode,
}: {
  filter: Filter
  onFilter: (f: Filter) => void
  savedCount: number
  spotlight: boolean
  onToggleSpotlight: () => void
  mode: 'grid' | 'crews' | 'drops' | 'worlds'
  onMode: (m: 'grid' | 'crews' | 'drops' | 'worlds') => void
}) {
  return (
    <nav
      aria-label="Categories"
      className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-3"
    >
      <div className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-foreground/10 bg-surface/70 p-1.5 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.9)] backdrop-blur-2xl">
        <ul className="no-scrollbar flex items-center gap-0.5 overflow-x-auto">
          {FILTERS.map((f) => {
            const selected = mode === 'grid' && filter === f.id
            return (
              <li key={f.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => { onFilter(f.id); onMode('grid') }}
                  aria-pressed={selected}
                  className={cn(
                    'relative flex h-9 items-center rounded-full px-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors',
                    selected ? 'text-background' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="dock-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 24, mass: 0.8 }}
                      className="absolute inset-0 rounded-full bg-foreground"
                    />
                  )}
                  <span className="relative">
                    {f.id === 'saved' ? 'The Vault' : f.label}
                    {f.id === 'saved' && savedCount > 0 ? ` · ${savedCount}` : ''}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-foreground/15" />
        {([['worlds', 'Worlds', Globe2], ['crews', 'Crews', Swords], ['drops', 'Drops', Sparkles]] as const).map(([id, label, Icon]) => (
          <button key={id} type="button" aria-label={label} onClick={() => onMode(mode === id ? 'grid' : id)} aria-pressed={mode === id}
            className={cn('relative flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors',
              mode === id ? 'text-background' : 'text-muted-foreground hover:text-foreground')}>
            {mode === id && <motion.span layoutId="dock-mode-pill" transition={IOS_SPRING} className="absolute inset-0 rounded-full bg-foreground" />}
            <Icon className="relative size-3.5" aria-hidden="true" />
            <span className="relative hidden sm:inline">{label}</span>
          </button>
        ))}
        <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-foreground/15" />
        <button
          type="button"
          onClick={onToggleSpotlight}
          aria-pressed={spotlight}
          aria-label={spotlight ? 'Spotlight mode on. Switch to ambient mode' : 'Ambient mode on. Switch to spotlight mode'}
          className={cn(
            'flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors',
            spotlight ? 'bg-safelight/15 text-safelight' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <span aria-hidden="true" className="relative h-4 w-7 rounded-full bg-foreground/15">
            <motion.span className="absolute left-0.5 top-0.5 size-3 rounded-full bg-current" animate={{ x: spotlight ? 12 : 0, scaleX: [1, 1.35, 0.9, 1], scaleY: [1, 0.82, 1.08, 1] }} transition={{ x: IOS_SPRING, scaleX: { duration: 0.4 }, scaleY: { duration: 0.4 } }} />
          </span>
          {spotlight ? (
            <Flashlight className="size-3.5" aria-hidden="true" />
          ) : (
            <Sun className="size-3.5" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{spotlight ? 'Spotlight' : 'Ambient'}</span>
        </button>
      </div>
    </nav>
  )
}
