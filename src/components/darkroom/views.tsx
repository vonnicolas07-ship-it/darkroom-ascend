import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Lock, MapPin, MessageSquare, Navigation, Plus, QrCode, Send, Users, X, Zap } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { BATTLES, CREWS, CREW_FEED, DROPS, GEO_DROPS, IMG, distanceMeters, type Battle, type Crew, type GeoDrop } from '@/lib/ascend'
import { CATEGORY_LABEL, type Category } from '@/lib/archive'
import { cn } from '@/lib/utils'

const eyebrow = 'text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground'
const field = 'h-11 w-full rounded-xl border border-foreground/10 bg-background/60 px-3.5 text-sm outline-none placeholder:text-muted-foreground focus:border-safelight/60'
const worldImages: Record<Category, string> = { sound: IMG.vinyl, writings: IMG.library, spaces: IMG.barbican, objects: IMG.leica, cinema: IMG.film }

type ChatMessage = { id: string; who: string; tier: string; text: string }
const initialMessages: ChatMessage[] = CREW_FEED.map((message, index) => ({ ...message, id: `seed-${index}` }))

function BattleCard({ battle, onXp }: { battle: Battle; onXp: (n: number) => void }) {
  const [pick, setPick] = useState<number | null>(null)
  const votes = battle.sides.map((side, index) => side.votes + (pick === index ? 1 : 0))
  const total = votes[0]! + votes[1]!
  return (
    <article className="rounded-3xl border border-foreground/10 bg-surface/60 p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0"><p className={eyebrow}>Weekly battle · ends in {battle.endsIn}</p><h3 className="mt-1 font-display text-2xl uppercase leading-tight">{battle.prompt}</h3></div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-safelight/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-safelight"><Zap className="size-3" />{battle.multiplier}</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {battle.sides.map((side, index) => {
          const pct = Math.round((votes[index]! / total) * 100)
          return <button key={side.crew + side.title} type="button" disabled={pick !== null} onClick={() => { setPick(index); onXp(25) }} aria-label={`Vote for ${side.title} by ${side.crew}`}
            className={cn('group relative overflow-hidden rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-safelight', pick === index && 'ring-2 ring-safelight')}>
            <img src={side.image} alt="" loading="lazy" className={cn('aspect-[4/5] w-full object-cover transition duration-500', pick === null ? 'grayscale group-hover:grayscale-0' : pick === index ? '' : 'opacity-40 grayscale')} />
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background via-background/70 to-transparent p-3">
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{side.crew}</p><p className="text-sm font-medium leading-snug">{side.title}</p>
              {pick !== null && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2"><div className="h-1 overflow-hidden rounded-full bg-foreground/10"><motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} className="h-full bg-safelight" /></div><p className="mt-1 text-[11px] tabular-nums text-foreground/80">{pct}% · {votes[index]!.toLocaleString()} votes</p></motion.div>}
            </div>
          </button>
        })}
      </div>
      {pick !== null && <p className="mt-3 text-xs text-verified">Vote counted · +25 XP</p>}
    </article>
  )
}

function CreateCrewModal({ onClose, onCreate }: { onClose: () => void; onCreate: (crew: Crew) => void }) {
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim().slice(0, 40)
    const world = String(data.get('world') ?? 'sound') as Category
    if (!name) return
    onCreate({ id: `crew-${Date.now()}`, name, world: CATEGORY_LABEL[world], members: 1, rep: 0, image: worldImages[world], invite: data.get('privacy') === 'apply' })
  }
  return <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <motion.button type="button" aria-label="Close create crew" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-background/75 backdrop-blur-md" />
    <motion.form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="create-crew-title" initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} className="relative w-full max-w-md rounded-3xl border border-foreground/10 bg-surface p-6 shadow-2xl">
      <div className="flex items-center justify-between"><div><p className={eyebrow}>Start a subculture</p><h2 id="create-crew-title" className="mt-1 font-display text-3xl uppercase">Create a Crew</h2></div><button type="button" aria-label="Close" onClick={onClose} className="flex size-9 items-center justify-center rounded-full bg-foreground/5"><X className="size-4" /></button></div>
      <div className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Crew name<input required name="name" autoFocus maxLength={40} className={field} placeholder="e.g. Lagos Sound Archive" /></label>
        <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Home World<select name="world" className={field}>{(Object.keys(CATEGORY_LABEL) as Category[]).map((category) => <option key={category} value={category}>{CATEGORY_LABEL[category]}</option>)}</select></label>
        <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Membership<select name="privacy" className={field}><option value="open">Open to join</option><option value="apply">Apply to join</option></select></label>
      </div>
      <button type="submit" className="mt-6 h-12 w-full rounded-full bg-foreground text-xs font-semibold uppercase tracking-[0.2em] text-background">Create Crew · +100 XP</button>
    </motion.form>
  </div>
}

export function CrewsView({ onXp }: { onXp: (n: number) => void }) {
  const [joined, setJoined] = useState<Set<string>>(new Set())
  const [customCrews, setCustomCrews] = useState<Crew[]>([])
  const [chat, setChat] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [message, setMessage] = useState('')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try {
      const stored = localStorage.getItem('ascend:crews')
      if (stored) setCustomCrews(JSON.parse(stored) as Crew[])
      const storedMessages = localStorage.getItem('ascend:crew-messages')
      if (storedMessages) setMessages(JSON.parse(storedMessages) as ChatMessage[])
    } catch {}
    setReady(true)
  }, [])
  useEffect(() => { if (ready) localStorage.setItem('ascend:crews', JSON.stringify(customCrews)) }, [customCrews, ready])
  useEffect(() => { if (ready) localStorage.setItem('ascend:crew-messages', JSON.stringify(messages)) }, [messages, ready])

  function sendMessage(event: React.FormEvent) {
    event.preventDefault()
    const text = message.trim().slice(0, 280)
    if (!text) return
    setMessages((previous) => [...previous, { id: `message-${Date.now()}`, who: 'you', tier: 'Gold', text }])
    setMessage('')
  }

  return <div className="flex flex-col gap-12">
    <section aria-labelledby="battles-h"><h2 id="battles-h" className="mb-5 font-display text-4xl uppercase">Crew battles</h2><div className="grid gap-5 lg:grid-cols-2">{BATTLES.map((battle) => <BattleCard key={battle.id} battle={battle} onXp={onXp} />)}</div></section>
    <section aria-labelledby="crews-h">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><h2 id="crews-h" className="font-display text-4xl uppercase">Crews</h2><div className="flex gap-2">
        <button type="button" onClick={() => setChat(true)} className="flex h-10 items-center gap-2 rounded-full border border-foreground/15 px-4 text-[10px] font-semibold uppercase tracking-[0.18em] hover:bg-foreground/5"><MessageSquare className="size-3.5" />Crew chat</button>
        <button type="button" onClick={() => setCreateOpen(true)} className="flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-background"><Plus className="size-3.5" />Create Crew</button>
      </div></div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[...customCrews, ...CREWS].map((crew, index) => {
        const isIn = joined.has(crew.id)
        return <li key={crew.id} className="group overflow-hidden rounded-3xl border border-foreground/10 bg-surface/60">
          <div className="relative h-36 overflow-hidden"><img src={crew.image} alt="" loading="lazy" className="size-full object-cover opacity-60 grayscale transition duration-700 group-hover:scale-105 group-hover:opacity-90 group-hover:grayscale-0" /><span className="absolute left-4 top-4 font-display text-5xl text-foreground/90">#{index + 1}</span></div>
          <div className="flex items-center justify-between gap-3 p-4"><div className="min-w-0"><p className={eyebrow}>{crew.world}</p><h3 className="truncate text-base font-semibold">{crew.name}</h3><p className="mt-1 flex items-center gap-3 text-xs text-muted-foreground tabular-nums"><span className="flex items-center gap-1"><Users className="size-3" />{crew.members + (isIn && crew.id.startsWith('crew-') ? 0 : isIn ? 1 : 0)}</span><span>{crew.rep.toLocaleString()} rep</span></p></div>
            <button type="button" aria-pressed={isIn} onClick={() => setJoined((previous) => { const next = new Set(previous); if (next.has(crew.id)) next.delete(crew.id); else { next.add(crew.id); onXp(10) } return next })} className={cn('flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-[10px] font-semibold uppercase tracking-[0.18em]', isIn ? 'bg-verified/15 text-verified' : 'bg-foreground text-background')}>
              {crew.invite && !isIn && <Lock className="size-3" />}{isIn ? (crew.invite ? 'Applied' : 'Joined') : crew.invite ? 'Apply' : 'Join'}
            </button></div>
        </li>
      })}</ul>
    </section>
    <AnimatePresence>{chat && <div className="fixed inset-0 z-50 flex justify-end">
      <motion.div aria-hidden="true" onClick={() => setChat(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-background/60 backdrop-blur-sm" />
      <motion.aside role="dialog" aria-modal="true" aria-label="Crew chat" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="relative flex h-full w-full max-w-sm flex-col border-l border-foreground/10 bg-surface/90 backdrop-blur-2xl">
        <div className="flex items-center justify-between border-b border-foreground/10 p-5"><div><h2 className="font-display text-2xl uppercase">Crew chat</h2><p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-verified">Prototype room · messages saved on this device</p></div><button type="button" aria-label="Close" onClick={() => setChat(false)} className="flex size-9 items-center justify-center rounded-full bg-foreground/5"><X className="size-4" /></button></div>
        <ul className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">{messages.map((item) => <li key={item.id} className={cn('rounded-2xl bg-background/60 p-3.5', item.who === 'you' && 'ml-8 bg-safelight/10')}><p className="mb-1 text-xs"><span className="font-semibold">{item.who}</span><span className={cn('ml-2 text-[10px] uppercase tracking-[0.18em]', item.tier === 'Gatekeeper' ? 'text-safelight' : 'text-muted-foreground')}>{item.tier}</span></p><p className="text-sm leading-relaxed text-foreground/80">{item.text}</p></li>)}</ul>
        <form onSubmit={sendMessage} className="flex gap-2 border-t border-foreground/10 p-4"><label htmlFor="crew-message" className="sr-only">Message your Crew</label><input id="crew-message" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={280} placeholder="Share a find…" className={cn(field, 'rounded-full')} /><button type="submit" aria-label="Send message" disabled={!message.trim()} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background disabled:opacity-40"><Send className="size-4" /></button></form>
      </motion.aside>
    </div>}</AnimatePresence>
    <AnimatePresence>{createOpen && <CreateCrewModal onClose={() => setCreateOpen(false)} onCreate={(crew) => { setCustomCrews((previous) => [crew, ...previous]); setJoined((previous) => new Set(previous).add(crew.id)); setCreateOpen(false); onXp(100) }} />}</AnimatePresence>
  </div>
}

type LocationState = 'locked' | 'checking' | 'nearby' | 'away' | 'error'

function GeoDropCard({ drop, claimed, onClaim }: { drop: GeoDrop; claimed: boolean; onClaim: () => void }) {
  const [location, setLocation] = useState<LocationState>('locked')
  const [distance, setDistance] = useState<number | null>(null)
  function checkLocation() {
    if (!navigator.geolocation) { setLocation('error'); return }
    setLocation('checking')
    navigator.geolocation.getCurrentPosition((position) => {
      const meters = distanceMeters({ lat: position.coords.latitude, lng: position.coords.longitude }, drop)
      setDistance(Math.round(meters))
      setLocation(meters <= drop.radius ? 'nearby' : 'away')
    }, () => setLocation('error'), { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 })
  }
  return <article className="overflow-hidden rounded-3xl border border-safelight/25 bg-surface/60">
    <div className="grid md:grid-cols-[1fr_1.1fr]">
      <div className="relative min-h-64 overflow-hidden"><img src={drop.image} alt={`${drop.venue}, ${drop.city}`} className="absolute inset-0 size-full object-cover opacity-50 grayscale" /><div className="absolute inset-0 bg-linear-to-t from-surface to-transparent" /><div className="absolute bottom-5 left-5"><p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-safelight"><MapPin className="size-3.5" />IRL ↔ URL geo-drop</p><h3 className="mt-2 font-display text-4xl uppercase">{drop.city}</h3></div></div>
      <div className="p-6">
        <p className={eyebrow}>{drop.venue} · {drop.city}</p><h4 className="mt-2 text-xl font-semibold">{drop.name}</h4><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Find the QR sticker at the venue, then verify you are within {drop.radius} metres to claim one of {drop.edition} field kits.</p>
        <div className="mt-5 flex items-center gap-4 rounded-2xl border border-foreground/10 bg-background/45 p-4"><div className="rounded-lg bg-foreground p-2 text-background"><QRCodeSVG value={`ascend:geo-drop:${drop.id}`} size={88} fgColor="currentColor" bgColor="transparent" /></div><div><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]"><QrCode className="size-4" />Prototype venue pass</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">Scan payload: ascend:geo-drop:{drop.id}</p><p className="mt-1 text-xs text-muted-foreground">{drop.left - (claimed ? 1 : 0)} of {drop.edition} remaining</p></div></div>
        {distance !== null && location === 'away' && <p role="status" className="mt-3 text-xs text-safelight">You are {distance.toLocaleString()} m away. Move within {drop.radius} m to unlock.</p>}
        {location === 'error' && <p role="alert" className="mt-3 text-xs text-safelight">Location was unavailable. Allow access, or use the clearly marked demo preview.</p>}
        {location === 'nearby' && <p role="status" className="mt-3 flex items-center gap-2 text-xs text-verified"><Check className="size-3.5" />Location verified · drop unlocked</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={checkLocation} disabled={location === 'checking'} className="flex h-10 items-center gap-2 rounded-full border border-foreground/15 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] disabled:opacity-50"><Navigation className="size-3.5" />{location === 'checking' ? 'Checking…' : 'Use my location'}</button>
          {location !== 'nearby' && <button type="button" onClick={() => { setDistance(0); setLocation('nearby') }} className="h-10 rounded-full border border-foreground/15 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Preview nearby</button>}
          <button type="button" disabled={location !== 'nearby' || claimed} onClick={onClaim} className="h-10 rounded-full bg-foreground px-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-background disabled:bg-foreground/10 disabled:text-muted-foreground">{claimed ? 'Claimed · +75 XP' : 'Claim field kit'}</button>
        </div>
      </div>
    </div>
  </article>
}

export function DropsView({ onXp }: { onXp: (n: number) => void }) {
  const [claimed, setClaimed] = useState<Set<string>>(new Set())
  const [notified, setNotified] = useState<Set<string>>(new Set())
  return <div className="flex flex-col gap-12">
    <section aria-labelledby="drops-h"><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><h2 id="drops-h" className="font-display text-4xl uppercase">This week's drops</h2><p className="text-xs text-muted-foreground">Limited runs. Tier-gated. Prototype claims only.</p></div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{DROPS.map((drop) => {
        const has = claimed.has(drop.id)
        const isNotified = notified.has(drop.id)
        const left = drop.left - (has ? 1 : 0)
        const soldOut = drop.left === 0
        const live = drop.at === 'Live now'
        return <li key={drop.id} className="group relative overflow-hidden rounded-3xl border border-foreground/10 bg-surface/60">
          <div className="relative aspect-square overflow-hidden"><img src={drop.image} alt="" loading="lazy" className={cn('size-full object-cover transition duration-700 group-hover:scale-105', soldOut && 'opacity-30 grayscale')} /><span className={cn('absolute left-4 top-4 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md', live ? 'bg-verified/20 text-verified' : 'bg-background/70 text-foreground')}>{live && <span className="mr-1.5 inline-block size-1.5 animate-pulse rounded-full bg-verified align-middle" />}{drop.at}</span><span className="absolute right-4 top-4 rounded-full bg-background/70 px-3 py-1 text-[10px] uppercase tracking-[0.18em] backdrop-blur-md">{drop.tier}+</span></div>
          <div className="p-4"><p className={eyebrow}>{drop.kind} · edition of {drop.edition}</p><h3 className="mt-1 text-base font-semibold">{drop.name}</h3><div className="mt-3 h-1 overflow-hidden rounded-full bg-foreground/10"><div className="h-full bg-safelight" style={{ width: `${((drop.edition - left) / drop.edition) * 100}%` }} /></div><div className="mt-4 flex items-center justify-between gap-3"><span className="text-sm tabular-nums">${drop.price} · <span className="text-muted-foreground">{left} left</span></span>
            <button type="button" disabled={soldOut || has || (!live && isNotified)} onClick={() => { if (live) { setClaimed((previous) => new Set(previous).add(drop.id)); onXp(50) } else { setNotified((previous) => new Set(previous).add(drop.id)) } }} className="h-9 rounded-full bg-foreground px-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-background disabled:bg-foreground/10 disabled:text-muted-foreground">{has ? 'Claimed' : soldOut ? 'Sold out' : live ? 'Claim' : isNotified ? 'Reminder set' : 'Notify me'}</button>
          </div></div>
        </li>
      })}</ul>
    </section>
    <section aria-labelledby="irl-title"><div className="mb-5"><p className={eyebrow}>Beyond the feed</p><h2 id="irl-title" className="mt-1 font-display text-4xl uppercase">Real-world unlocks</h2></div><div className="flex flex-col gap-5">{GEO_DROPS.map((drop) => <GeoDropCard key={drop.id} drop={drop} claimed={claimed.has(drop.id)} onClaim={() => { setClaimed((previous) => new Set(previous).add(drop.id)); onXp(75) }} />)}</div></section>
  </div>
}
