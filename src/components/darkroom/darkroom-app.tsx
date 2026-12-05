
import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup, MotionConfig } from 'framer-motion'
import { CATEGORY_LABEL, type Filter, type Pin } from '@/lib/archive'
import { IOS_SPRING } from '@/lib/motion'
import { TopBar } from './top-bar'
import { DarkroomGrid } from './darkroom-grid'
import { CategoryDock } from './category-dock'
import { PinDetail } from './pin-detail'
import { SubmitModal } from './submit-modal'

export function DarkroomApp({ initialPins }: { initialPins: Pin[] }) {
  const [pins, setPins] = useState(initialPins)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [submitOpen, setSubmitOpen] = useState(false)
  const [saved, setSaved] = useState<Set<string>>(new Set())
  const [spotlight, setSpotlight] = useState(true)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) setSpotlight(false)
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return pins.filter((p) => {
      if (filter === 'saved' && !saved.has(p.id)) return false
      if (filter !== 'all' && filter !== 'saved' && p.category !== filter) return false
      if (!q) return true
      return [p.title, p.tag, p.note, p.quote ?? '', p.attribution ?? '', CATEGORY_LABEL[p.category]].some((t) =>
        t.toLowerCase().includes(q),
      )
    })
  }, [pins, filter, query, saved])

  const openPin = pins.find((p) => p.id === openId) ?? null
  const related = useMemo(
    () => (openPin ? pins.filter((p) => p.category === openPin.category && p.id !== openPin.id).slice(0, 4) : []),
    [pins, openPin],
  )

  const close = useCallback(() => setOpenId(null), [])

  function toggleSaved(id: string) {
    setSaved((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <MotionConfig transition={IOS_SPRING} reducedMotion="user">
      <LayoutGroup>
        <div className="min-h-dvh">
          <TopBar query={query} onQuery={setQuery} count={pins.length} onPin={() => setSubmitOpen(true)} />

          <main className="mx-auto max-w-[1500px] px-6 pb-40 pt-10 md:px-14 md:pt-16">
            <h1 className="sr-only">ascend — a darkroom archive for niche culture</h1>
            <p className="mb-10 max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground md:mb-14">
              {spotlight
                ? 'Move through the dark. Whatever sits under your light comes forward.'
                : 'Ambient light on. Every pin, fully lit.'}
            </p>
            <DarkroomGrid pins={visible} saved={saved} spotlight={spotlight} onOpen={setOpenId} />
            {visible.length === 0 && (
              <p className="py-32 text-center text-xs uppercase tracking-[0.25em] text-muted-foreground">
                {filter === 'saved' && saved.size === 0
                  ? 'Nothing pinned yet. Open a tile and pin it.' : 'Nothing in the dark matches that.'}
              </p>
            )}
          </main>

          <CategoryDock
            filter={filter}
            onFilter={setFilter}
            savedCount={saved.size}
            spotlight={spotlight}
            onToggleSpotlight={() => setSpotlight((s) => !s)}
          />

          <AnimatePresence>
            {openPin && (
              <PinDetail
                key="detail"
                pin={openPin}
                related={related}
                saved={saved.has(openPin.id)}
                onToggleSaved={() => toggleSaved(openPin.id)}
                onOpen={setOpenId}
                onClose={close}
              />
            )}
          </AnimatePresence>

          <SubmitModal
            open={submitOpen}
            onClose={() => setSubmitOpen(false)}
            onSubmit={(pin) => {
              setPins((prev) => [pin, ...prev])
              setFilter('all')
              setQuery('')
              setSubmitOpen(false)
            }}
          />
        </div>
      </LayoutGroup>
    </MotionConfig>
  )
}
