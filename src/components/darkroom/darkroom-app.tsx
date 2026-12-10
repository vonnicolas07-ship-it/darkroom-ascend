import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, MotionConfig } from 'framer-motion'
import { type Category, type Filter, type Pin } from '@/lib/archive'
import { CREATORS, endlessPins, filterArchive, type SourceFilter } from '@/lib/catalog'
import { IOS_SPRING } from '@/lib/motion'
import { TopBar } from './top-bar'
import { DarkroomGrid } from './darkroom-grid'
import { CategoryDock } from './category-dock'
import { PinDetail } from './pin-detail'
import { SubmitModal } from './submit-modal'
import { CrewsView, DropsView } from './views'
import { CreatorModal, DiscoveryBar } from './discovery'
import { WorldsView } from './worlds'
import { VaultView } from './vault'

type Mode = 'grid' | 'crews' | 'drops' | 'worlds'
const PAGE_SIZE = 32

export function DarkroomApp({ initialPins }: { initialPins: Pin[] }) {
  const [customPins, setCustomPins] = useState<Pin[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [source, setSource] = useState<SourceFilter>('All sources')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [creatorId, setCreatorId] = useState<string | null>(null)
  const [submitOpen, setSubmitOpen] = useState(false)
  const [saved, setSaved] = useState<Set<string>>(new Set())
  const [followed, setFollowed] = useState<Set<string>>(new Set())
  const [approved, setApproved] = useState<Set<string>>(new Set())
  const [spotlight, setSpotlight] = useState(true)
  const [mode, setMode] = useState<Mode>('grid')
  const [xp, setXp] = useState(2450)
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [storageReady, setStorageReady] = useState(false)
  const loadMoreRef = useRef<HTMLDivElement>(null)
  const addXp = useCallback((n: number) => setXp((value) => value + n), [])

  const pins = useMemo(() => [...customPins, ...initialPins], [customPins, initialPins])

  useEffect(() => {
    try {
      const vault = localStorage.getItem('ascend:vault')
      if (vault) setSaved(new Set(JSON.parse(vault) as string[]))
      const storedXp = Number(localStorage.getItem('ascend:xp'))
      if (storedXp) setXp(storedXp)
      const storedPins = localStorage.getItem('ascend:pins')
      if (storedPins) setCustomPins(JSON.parse(storedPins) as Pin[])
      const storedFollows = localStorage.getItem('ascend:follows')
      if (storedFollows) setFollowed(new Set(JSON.parse(storedFollows) as string[]))
      const storedApprovals = localStorage.getItem('ascend:approvals')
      if (storedApprovals) setApproved(new Set(JSON.parse(storedApprovals) as string[]))
    } catch {}
    setStorageReady(true)
  }, [])
  useEffect(() => { if (storageReady) localStorage.setItem('ascend:vault', JSON.stringify([...saved])) }, [saved, storageReady])
  useEffect(() => { if (storageReady) localStorage.setItem('ascend:xp', String(xp)) }, [xp, storageReady])
  useEffect(() => { if (storageReady) localStorage.setItem('ascend:pins', JSON.stringify(customPins)) }, [customPins, storageReady])
  useEffect(() => { if (storageReady) localStorage.setItem('ascend:follows', JSON.stringify([...followed])) }, [followed, storageReady])
  useEffect(() => { if (storageReady) localStorage.setItem('ascend:approvals', JSON.stringify([...approved])) }, [approved, storageReady])

  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) setSpotlight(false)
  }, [])
  useEffect(() => { setLimit(PAGE_SIZE) }, [filter, source, query])

  const filtered = useMemo(() => filterArchive(pins, { filter, source, query, saved }), [pins, filter, source, query, saved])
  const visible = useMemo(() => filter === 'saved' ? filtered : endlessPins(filtered, limit), [filtered, filter, limit])
  const canLoadMore = mode === 'grid' && filter !== 'saved' && filtered.length > 0

  useEffect(() => {
    const target = loadMoreRef.current
    if (!target || !canLoadMore || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setLimit((current) => current + 24)
    }, { rootMargin: '700px 0px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [canLoadMore, filtered.length, limit])

  const openPin = visible.find((pin) => pin.id === openId) ?? pins.find((pin) => pin.id === openId) ?? null
  const openIdentity = openPin?.sourceId ?? openPin?.id ?? null
  const creator = CREATORS.find((person) => person.id === creatorId) ?? null
  const related = useMemo(
    () => openPin ? pins.filter((pin) => pin.category === openPin.category && pin.id !== openIdentity).slice(0, 4) : [],
    [pins, openPin, openIdentity],
  )
  const savedPins = useMemo(() => pins.filter((pin) => saved.has(pin.id)), [pins, saved])

  const close = useCallback(() => setOpenId(null), [])
  const closeCreator = useCallback(() => setCreatorId(null), [])

  function toggleSaved(id: string) {
    setSaved((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleFollow(id: string) {
    setFollowed((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else { next.add(id); addXp(10) }
      return next
    })
  }

  function enterWorld(category: Category) {
    setFilter(category)
    setSource('All sources')
    setQuery('')
    setMode('grid')
  }

  return (
    <MotionConfig transition={IOS_SPRING} reducedMotion="user">
      <LayoutGroup>
        <div className="min-h-dvh">
          <TopBar query={query} onQuery={setQuery} count={pins.length} onPin={() => setSubmitOpen(true)} xp={xp} />

          <main className="mx-auto max-w-[1500px] px-6 pb-40 pt-10 md:px-14 md:pt-16">
            <h1 className="sr-only">ascend — a darkroom archive for niche culture</h1>
            {mode === 'crews' && <CrewsView onXp={addXp} />}
            {mode === 'drops' && <DropsView onXp={addXp} />}
            {mode === 'worlds' && <WorldsView pins={pins} onEnter={enterWorld} />}
            {mode === 'grid' && <>
              <p className="mb-8 max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground md:mb-10">
                {filter === 'saved'
                  ? 'Your Vault, arranged into boards and ready for its next obsession.'
                  : spotlight
                    ? 'Move through the dark. Whatever sits under your light comes forward.'
                    : 'Ambient light on. Every pin, fully lit.'}
              </p>
              <DiscoveryBar source={source} onSource={setSource} onOpenCreator={setCreatorId} />
              {filter === 'saved' && <VaultView pins={savedPins} onOpen={setOpenId} onRemove={toggleSaved} />}
              <DarkroomGrid pins={visible} saved={saved} spotlight={spotlight} onOpen={setOpenId} />
              {visible.length === 0 && (
                <p className="py-32 text-center text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  {filter === 'saved' && saved.size === 0
                    ? 'Your Vault is empty. Open a tile and save it.' : 'Nothing in the dark matches that.'}
                </p>
              )}
              {canLoadMore && <div ref={loadMoreRef} role="status" className="flex items-center justify-center gap-2 py-20 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                <span className="size-1.5 animate-pulse rounded-full bg-safelight" />More curations emerge as you scroll
              </div>}
            </>}
          </main>

          <CategoryDock
            filter={filter}
            onFilter={setFilter}
            savedCount={saved.size}
            spotlight={spotlight}
            onToggleSpotlight={() => setSpotlight((value) => !value)}
            mode={mode}
            onMode={setMode}
          />

          <AnimatePresence>
            {openPin && (
              <PinDetail
                key="detail"
                pin={openPin}
                related={related}
                saved={saved.has(openIdentity ?? openPin.id)}
                onToggleSaved={() => { if (openIdentity) toggleSaved(openIdentity) }}
                onOpen={setOpenId}
                onClose={close}
                onOpenCreator={setCreatorId}
                xp={xp}
                onXp={addXp}
                gatekeeperApproved={approved.has(openIdentity ?? openPin.id)}
                onGatekeeperApprove={() => {
                  if (!openIdentity) return
                  setApproved((previous) => new Set(previous).add(openIdentity))
                  addXp(30)
                }}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {creator && <CreatorModal
              creator={creator}
              pins={pins.filter((pin) => pin.creatorId === creator.id)}
              followed={followed.has(creator.id)}
              onToggleFollow={() => toggleFollow(creator.id)}
              onOpenPin={(id) => { setCreatorId(null); setOpenId(id) }}
              onClose={closeCreator}
            />}
          </AnimatePresence>

          <SubmitModal
            open={submitOpen}
            onClose={() => setSubmitOpen(false)}
            onSubmit={(pin) => {
              setCustomPins((previous) => [pin, ...previous])
              addXp(100)
              setMode('grid')
              setFilter('all')
              setSource('All sources')
              setQuery('')
              setSubmitOpen(false)
            }}
          />
        </div>
      </LayoutGroup>
    </MotionConfig>
  )
}
