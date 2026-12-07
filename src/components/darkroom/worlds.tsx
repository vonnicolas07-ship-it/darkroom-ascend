import { useEffect, useState } from 'react'
import { ArrowRight, Check, Globe2, Plus, Users } from 'lucide-react'
import { CATEGORY_LABEL, type Category, type Pin } from '@/lib/archive'
import { CREATORS } from '@/lib/catalog'
import { cn } from '@/lib/utils'

const WORLD_COPY: Record<Category, string> = {
  sound: 'Pressings, live recordings, listening spaces and the physical culture of sound.',
  writings: 'Essays, marginalia, first editions and sentences that become personal canon.',
  spaces: 'Brutalism, tropical modernism, civic rooms and architecture in use.',
  objects: 'Archive fashion, industrial design, analog tools and honest patina.',
  cinema: 'Film stills, projection, nocturnal photography and visual essays.',
}

export function WorldsView({ pins, onEnter }: { pins: Pin[]; onEnter: (category: Category) => void }) {
  const [joined, setJoined] = useState<Set<Category>>(new Set())
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try { setJoined(new Set(JSON.parse(localStorage.getItem('ascend:worlds') ?? '[]') as Category[])) } catch {}
    setReady(true)
  }, [])
  useEffect(() => { if (ready) localStorage.setItem('ascend:worlds', JSON.stringify([...joined])) }, [joined, ready])

  return (
    <section aria-labelledby="worlds-title" className="flex flex-col gap-8">
      <div className="max-w-xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-safelight">Choose your frequencies</p>
        <h2 id="worlds-title" className="mt-2 font-display text-5xl uppercase">Worlds</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Join the subcultures you care about, meet their curators, or enter a World to focus the mixed feed.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(Object.keys(CATEGORY_LABEL) as Category[]).map((category, index) => {
          const isJoined = joined.has(category)
          const worldPins = pins.filter((pin) => pin.category === category)
          const curator = CREATORS.find((person) => person.world === category)
          return (
            <article key={category} className="overflow-hidden rounded-3xl border border-foreground/10 bg-surface/60">
              <div className="grid grid-cols-4 gap-1 p-1">
                {worldPins.slice(0, 4).map((pin) => <div key={pin.id} className="aspect-square overflow-hidden rounded-lg bg-background">
                  {pin.image && <img src={pin.image} alt="" loading="lazy" className="size-full object-cover opacity-65 grayscale" />}
                </div>)}
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl text-foreground/15">0{index + 1}</span>
                  <Globe2 className="size-4 text-safelight" />
                </div>
                <h3 className="mt-3 font-display text-3xl uppercase">{CATEGORY_LABEL[category]}</h3>
                <p className="mt-2 min-h-16 text-sm leading-relaxed text-muted-foreground">{WORLD_COPY[category]}</p>
                <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5"><Users className="size-3.5" />{(worldPins.length * 173 + 640 + (isJoined ? 1 : 0)).toLocaleString()} members</span>
                  <span>{worldPins.length} artifacts</span>
                </div>
                {curator && <p className="mt-2 text-xs text-muted-foreground">Curator on duty · <span className="text-foreground/75">{curator.handle}</span></p>}
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button type="button" aria-pressed={isJoined} onClick={() => setJoined((previous) => { const next = new Set(previous); if (next.has(category)) next.delete(category); else next.add(category); return next })}
                    className={cn('flex h-10 items-center justify-center gap-2 rounded-full text-[10px] font-semibold uppercase tracking-[0.16em]', isJoined ? 'bg-verified/15 text-verified' : 'bg-foreground text-background')}>
                    {isJoined ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}{isJoined ? 'Joined' : 'Join World'}
                  </button>
                  <button type="button" onClick={() => onEnter(category)} className="flex h-10 items-center justify-center gap-2 rounded-full border border-foreground/15 text-[10px] font-semibold uppercase tracking-[0.16em] hover:bg-foreground/5">
                    Enter <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
