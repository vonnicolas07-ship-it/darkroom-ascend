import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, Plus, UserRound, X } from 'lucide-react'
import { CREATORS, SOURCE_FILTERS, type Creator, type SourceFilter } from '@/lib/catalog'
import { CATEGORY_LABEL, type Pin } from '@/lib/archive'
import { cn } from '@/lib/utils'
import { TileFace } from './tile-face'

export function DiscoveryBar({
  source,
  onSource,
  onOpenCreator,
}: {
  source: SourceFilter
  onSource: (source: SourceFilter) => void
  onOpenCreator: (id: string) => void
}) {
  return (
    <section aria-label="Discovery controls" className="mb-9 flex flex-col gap-5">
      <div className="flex flex-col gap-3 border-y border-foreground/10 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-foreground">The endless mix</p>
          <p className="mt-1 text-xs text-muted-foreground">A prototype feed curated from visual archives and community pins.</p>
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Filter by discovery source">
          {SOURCE_FILTERS.map((item) => (
            <button key={item} type="button" aria-pressed={source === item} onClick={() => onSource(item)}
              className={cn('h-8 shrink-0 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors',
                source === item ? 'border-foreground bg-foreground text-background' : 'border-foreground/15 text-muted-foreground hover:text-foreground')}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <p className="hidden shrink-0 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground sm:block">Curators</p>
        <ul className="no-scrollbar flex gap-2 overflow-x-auto">
          {CREATORS.map((creator) => (
            <li key={creator.id} className="shrink-0">
              <button type="button" onClick={() => onOpenCreator(creator.id)}
                className="flex h-9 items-center gap-2 rounded-full border border-foreground/10 bg-surface/50 pl-1.5 pr-3 text-left transition-colors hover:border-foreground/25">
                <span className="flex size-6 items-center justify-center rounded-full bg-safelight/15 text-[9px] font-semibold uppercase text-safelight">{creator.name.slice(0, 2)}</span>
                <span className="text-xs text-foreground/80">{creator.handle}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function CreatorModal({
  creator,
  pins,
  followed,
  onToggleFollow,
  onOpenPin,
  onClose,
}: {
  creator: Creator
  pins: Pin[]
  followed: boolean
  onToggleFollow: () => void
  onOpenPin: (id: string) => void
  onClose: () => void
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <motion.button aria-label="Close curator profile" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-background/75 backdrop-blur-md" />
      <motion.section role="dialog" aria-modal="true" aria-labelledby="creator-name" initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }}
        className="relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-foreground/10 bg-surface p-6 shadow-2xl md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex size-16 items-center justify-center rounded-full bg-safelight/15 font-display text-3xl uppercase text-safelight">{creator.name.slice(0, 2)}</span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Demo curator · {creator.location}</p>
              <h2 id="creator-name" className="mt-1 font-display text-4xl uppercase">{creator.name}</h2>
              <p className="text-sm text-safelight">{creator.handle}</p>
            </div>
          </div>
          <button ref={closeRef} type="button" aria-label="Close" onClick={onClose} className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground/5 hover:bg-foreground/10"><X className="size-4" /></button>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 border-y border-foreground/10 py-4 text-center">
          <div><p className="font-display text-2xl">{pins.length}</p><p className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground">Curations</p></div>
          <div><p className="font-display text-2xl">{(creator.followers + (followed ? 1 : 0)).toLocaleString()}</p><p className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground">Followers</p></div>
          <div><p className="font-display text-2xl">{CATEGORY_LABEL[creator.world]}</p><p className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground">Home World</p></div>
        </div>
        <p className="mt-5 text-sm leading-relaxed text-foreground/75">{creator.bio}</p>
        <p className="mt-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">{creator.role}</p>
        <button type="button" onClick={onToggleFollow} aria-pressed={followed}
          className={cn('mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full text-xs font-semibold uppercase tracking-[0.2em]',
            followed ? 'bg-verified/15 text-verified' : 'bg-foreground text-background')}>
          {followed ? <Check className="size-4" /> : <Plus className="size-4" />}{followed ? 'Following curator' : 'Follow curator'}
        </button>
        <div className="mt-7">
          <h3 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Selected curations</h3>
          {pins.length ? <ul className="grid grid-cols-3 gap-3">
            {pins.slice(0, 6).map((pin) => <li key={pin.id}>
              <button type="button" onClick={() => onOpenPin(pin.id)} className="group block w-full text-left">
                <span className="block aspect-square overflow-hidden rounded-xl bg-background"><span className="block size-full grayscale transition group-hover:grayscale-0"><TileFace pin={pin} size="tile" /></span></span>
                <span className="mt-2 block truncate text-xs">{pin.title}</span>
              </button>
            </li>)}
          </ul> : <p className="rounded-2xl border border-dashed border-foreground/15 p-5 text-sm text-muted-foreground"><UserRound className="mb-2 size-4" />No curations in this World yet.</p>}
        </div>
      </motion.section>
    </div>
  )
}

export function SourceLink({ pin }: { pin: Pin }) {
  if (!pin.source) return null
  const label = `Discovered via ${pin.source.label}`
  if (!pin.source.url) return <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</span>
  return <a href={pin.source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
    {label}<ArrowUpRight className="size-3" />
  </a>
}

export function AnimatedCreatorModal(props: Parameters<typeof CreatorModal>[0] & { show: boolean }) {
  const { show, ...rest } = props
  return <AnimatePresence>{show && <CreatorModal {...rest} />}</AnimatePresence>
}
