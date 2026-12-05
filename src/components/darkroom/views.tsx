import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Lock, MessageSquare, Users, X, Zap } from 'lucide-react'
import { BATTLES, CREWS, CREW_FEED, DROPS, type Battle } from '@/lib/ascend'
import { cn } from '@/lib/utils'

const eyebrow = 'text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground'

function BattleCard({ battle, onXp }: { battle: Battle; onXp: (n: number) => void }) {
  const [pick, setPick] = useState<number | null>(null)
  const votes = battle.sides.map((s, i) => s.votes + (pick === i ? 1 : 0))
  const total = votes[0]! + votes[1]!
  return (
    <article className="rounded-3xl border border-foreground/10 bg-surface/60 p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className={eyebrow}>Weekly battle · ends in {battle.endsIn}</p>
          <h3 className="mt-1 font-display text-2xl uppercase leading-tight">{battle.prompt}</h3>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-safelight/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-safelight">
          <Zap className="size-3" aria-hidden="true" />{battle.multiplier}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {battle.sides.map((s, i) => {
          const pct = Math.round((votes[i]! / total) * 100)
          return (
            <button key={s.crew + s.title} type="button" disabled={pick !== null}
              onClick={() => { setPick(i); onXp(25) }}
              aria-label={`Vote for ${s.title} by ${s.crew}`}
              className={cn('group relative overflow-hidden rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-safelight',
                pick === i && 'ring-2 ring-safelight')}>
              <img src={s.image} alt="" loading="lazy" className={cn('aspect-[4/5] w-full object-cover transition duration-500',
                pick === null ? 'grayscale group-hover:grayscale-0' : pick === i ? '' : 'opacity-40 grayscale')} />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background via-background/70 to-transparent p-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{s.crew}</p>
                <p className="text-sm font-medium leading-snug">{s.title}</p>
                {pick !== null && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2">
                    <div className="h-1 overflow-hidden rounded-full bg-foreground/10">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} className="h-full bg-safelight" />
                    </div>
                    <p className="mt-1 text-[11px] tabular-nums text-foreground/80">{pct}% · {votes[i]!.toLocaleString()} votes</p>
                  </motion.div>
                )}
              </div>
            </button>
          )
        })}
      </div>
      {pick !== null && <p className="mt-3 text-xs text-verified">Vote counted · +25 XP</p>}
    </article>
  )
}

export function CrewsView({ onXp }: { onXp: (n: number) => void }) {
  const [joined, setJoined] = useState<Set<string>>(new Set())
  const [chat, setChat] = useState(false)
  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="battles-h">
        <h2 id="battles-h" className="mb-5 font-display text-4xl uppercase">Crew battles</h2>
        <div className="grid gap-5 lg:grid-cols-2">
          {BATTLES.map((b) => <BattleCard key={b.id} battle={b} onXp={onXp} />)}
        </div>
      </section>
      <section aria-labelledby="crews-h">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 id="crews-h" className="font-display text-4xl uppercase">Crews</h2>
          <button type="button" onClick={() => setChat(true)}
            className="flex h-10 items-center gap-2 rounded-full border border-foreground/15 px-4 text-[10px] font-semibold uppercase tracking-[0.18em] hover:bg-foreground/5">
            <MessageSquare className="size-3.5" aria-hidden="true" />Crew feed
          </button>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CREWS.map((c, rank) => {
            const isIn = joined.has(c.id)
            return (
              <li key={c.id} className="group overflow-hidden rounded-3xl border border-foreground/10 bg-surface/60">
                <div className="relative h-36 overflow-hidden">
                  <img src={c.image} alt="" loading="lazy" className="size-full object-cover opacity-60 grayscale transition duration-700 group-hover:scale-105 group-hover:opacity-90 group-hover:grayscale-0" />
                  <span className="absolute left-4 top-4 font-display text-5xl text-foreground/90">#{rank + 1}</span>
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className={eyebrow}>{c.world}</p>
                    <h3 className="truncate text-base font-semibold">{c.name}</h3>
                    <p className="mt-1 flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
                      <span className="flex items-center gap-1"><Users className="size-3" aria-hidden="true" />{c.members + (isIn ? 1 : 0)}</span>
                      <span>{c.rep.toLocaleString()} rep</span>
                    </p>
                  </div>
                  <button type="button" aria-pressed={isIn}
                    onClick={() => setJoined((p) => { const n = new Set(p); if (n.has(c.id)) n.delete(c.id); else { n.add(c.id); onXp(10) } return n })}
                    className={cn('flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-[10px] font-semibold uppercase tracking-[0.18em]',
                      isIn ? 'bg-verified/15 text-verified' : 'bg-foreground text-background')}>
                    {c.invite && !isIn && <Lock className="size-3" aria-hidden="true" />}
                    {isIn ? (c.invite ? 'Applied' : 'Joined') : c.invite ? 'Apply' : 'Join'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
      <AnimatePresence>
        {chat && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div aria-hidden="true" onClick={() => setChat(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-background/60 backdrop-blur-sm" />
            <motion.aside role="dialog" aria-modal="true" aria-label="Crew feed" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              className="relative flex h-full w-full max-w-sm flex-col border-l border-foreground/10 bg-surface/90 backdrop-blur-2xl">
              <div className="flex items-center justify-between border-b border-foreground/10 p-5">
                <h2 className="font-display text-2xl uppercase">Crew feed</h2>
                <button type="button" aria-label="Close" onClick={() => setChat(false)} className="flex size-9 items-center justify-center rounded-full bg-foreground/5"><X className="size-4" aria-hidden="true" /></button>
              </div>
              <ul className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
                {CREW_FEED.map((m) => (
                  <li key={m.who} className="rounded-2xl bg-background/60 p-3.5">
                    <p className="mb-1 text-xs"><span className="font-semibold">{m.who}</span> <span className={cn('ml-1 text-[10px] uppercase tracking-[0.18em]', m.tier === 'Gatekeeper' ? 'text-safelight' : 'text-muted-foreground')}>{m.tier}</span></p>
                    <p className="text-sm text-foreground/80">{m.text}</p>
                  </li>
                ))}
              </ul>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function DropsView({ onXp }: { onXp: (n: number) => void }) {
  const [claimed, setClaimed] = useState<Set<string>>(new Set())
  return (
    <section aria-labelledby="drops-h">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h2 id="drops-h" className="font-display text-4xl uppercase">This week's drops</h2>
        <p className="text-xs text-muted-foreground">Limited runs. Tier-gated. Gone when they're gone.</p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DROPS.map((d) => {
          const has = claimed.has(d.id)
          const left = d.left - (has ? 1 : 0)
          const soldOut = d.left === 0
          const live = d.at === 'Live now'
          return (
            <li key={d.id} className="group relative overflow-hidden rounded-3xl border border-foreground/10 bg-surface/60">
              <div className="relative aspect-square overflow-hidden">
                <img src={d.image} alt="" loading="lazy" className={cn('size-full object-cover transition duration-700 group-hover:scale-105', soldOut && 'opacity-30 grayscale')} />
                <span className={cn('absolute left-4 top-4 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md',
                  live ? 'bg-verified/20 text-verified' : 'bg-background/70 text-foreground')}>
                  {live && <span className="mr-1.5 inline-block size-1.5 animate-pulse rounded-full bg-verified align-middle" />}{d.at}
                </span>
                <span className="absolute right-4 top-4 rounded-full bg-background/70 px-3 py-1 text-[10px] uppercase tracking-[0.18em] backdrop-blur-md">{d.tier}+</span>
              </div>
              <div className="p-4">
                <p className={eyebrow}>{d.kind} · edition of {d.edition}</p>
                <h3 className="mt-1 text-base font-semibold">{d.name}</h3>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-foreground/10">
                  <div className="h-full bg-safelight" style={{ width: `${((d.edition - left) / d.edition) * 100}%` }} />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm tabular-nums">${d.price} · <span className="text-muted-foreground">{left} left</span></span>
                  <button type="button" disabled={soldOut || !live || has} onClick={() => { setClaimed((p) => new Set(p).add(d.id)); onXp(50) }}
                    className="h-9 rounded-full bg-foreground px-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-background disabled:bg-foreground/10 disabled:text-muted-foreground">
                    {has ? 'Claimed' : soldOut ? 'Sold out' : live ? 'Claim' : 'Notify me'}
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
