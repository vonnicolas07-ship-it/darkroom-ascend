import { useEffect, useMemo, useState } from 'react'
import { Archive, FolderPlus, Move, X } from 'lucide-react'
import type { Pin } from '@/lib/archive'

const DEFAULT_BOARDS: Record<string, string[]> = {
  'Late-night sound': [],
  'Concrete poetry': [],
  'Visual references': [],
}

export function VaultView({ pins, onOpen, onRemove }: { pins: Pin[]; onOpen: (id: string) => void; onRemove: (id: string) => void }) {
  const [boards, setBoards] = useState<Record<string, string[]>>(DEFAULT_BOARDS)
  const [name, setName] = useState('')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try {
      const stored = localStorage.getItem('ascend:boards')
      if (stored) setBoards(JSON.parse(stored) as Record<string, string[]>)
    } catch {}
    setReady(true)
  }, [])
  useEffect(() => { if (ready) localStorage.setItem('ascend:boards', JSON.stringify(boards)) }, [boards, ready])

  const names = Object.keys(boards)
  const unfiled = useMemo(() => pins.filter((pin) => !names.some((board) => boards[board]?.includes(pin.id))), [pins, boards, names])

  function createBoard(event: React.FormEvent) {
    event.preventDefault()
    const clean = name.trim().slice(0, 40)
    if (!clean || boards[clean]) return
    setBoards((previous) => ({ ...previous, [clean]: [] }))
    setName('')
  }

  function assign(pinId: string, destination: string) {
    setBoards((previous) => {
      const next = Object.fromEntries(Object.entries(previous).map(([board, ids]) => [board, ids.filter((id) => id !== pinId)]))
      if (destination) next[destination] = [...(next[destination] ?? []), pinId]
      return next
    })
  }

  return (
    <section aria-labelledby="vault-boards-title" className="mb-12 rounded-3xl border border-foreground/10 bg-surface/45 p-5 md:p-7">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-safelight">Your curated archive</p>
          <h2 id="vault-boards-title" className="mt-1 font-display text-4xl uppercase">Vault boards</h2>
          <p className="mt-2 text-sm text-muted-foreground">{pins.length} saved artifacts · {unfiled.length} waiting to be filed</p>
        </div>
        <form onSubmit={createBoard} className="flex gap-2">
          <label className="sr-only" htmlFor="new-board">New board name</label>
          <input id="new-board" value={name} onChange={(event) => setName(event.target.value)} maxLength={40} placeholder="Name a new board"
            className="h-10 min-w-0 flex-1 rounded-full border border-foreground/15 bg-background/60 px-4 text-sm outline-none placeholder:text-muted-foreground focus:border-safelight/60 lg:w-56" />
          <button type="submit" disabled={!name.trim()} className="flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-background disabled:opacity-40"><FolderPlus className="size-4" />Create</button>
        </form>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {names.map((board) => {
          const items = (boards[board] ?? []).map((id) => pins.find((pin) => pin.id === id)).filter((pin): pin is Pin => Boolean(pin))
          return <article key={board} className="rounded-2xl border border-foreground/10 bg-background/45 p-4">
            <div className="flex items-center justify-between gap-2"><h3 className="truncate text-sm font-semibold">{board}</h3><span className="text-xs tabular-nums text-muted-foreground">{items.length}</span></div>
            <div className="mt-3 grid grid-cols-4 gap-1">
              {Array.from({ length: 4 }, (_, index) => {
                const pin = items[index]
                return <div key={index} className="aspect-square overflow-hidden rounded-md bg-surface">
                  {pin?.image && <img src={pin.image} alt="" className="size-full object-cover opacity-70" />}
                </div>
              })}
            </div>
          </article>
        })}
      </div>

      {pins.length > 0 && <div className="mt-6">
        <h3 className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground"><Move className="size-3.5" />File saved artifacts</h3>
        <ul className="divide-y divide-foreground/10 border-y border-foreground/10">
          {pins.map((pin) => {
            const current = names.find((board) => boards[board]?.includes(pin.id)) ?? ''
            return <li key={pin.id} className="flex items-center gap-3 py-3">
              <button type="button" onClick={() => onOpen(pin.id)} className="size-11 shrink-0 overflow-hidden rounded-lg bg-background">
                {pin.image ? <img src={pin.image} alt="" className="size-full object-cover" /> : <span className="flex size-full items-center justify-center bg-foreground text-background"><Archive className="size-4" /></span>}
              </button>
              <button type="button" onClick={() => onOpen(pin.id)} className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-medium">{pin.title}</span><span className="block truncate text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{pin.tag}</span></button>
              <label className="sr-only" htmlFor={`board-${pin.id}`}>Board for {pin.title}</label>
              <select id={`board-${pin.id}`} value={current} onChange={(event) => assign(pin.id, event.target.value)} className="h-9 max-w-36 rounded-full border border-foreground/15 bg-background px-3 text-xs text-foreground">
                <option value="">Unfiled</option>{names.map((board) => <option key={board} value={board}>{board}</option>)}
              </select>
              <button type="button" aria-label={`Remove ${pin.title} from Vault`} onClick={() => { onRemove(pin.id); assign(pin.id, '') }} className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/5 hover:text-foreground"><X className="size-4" /></button>
            </li>
          })}
        </ul>
      </div>}
    </section>
  )
}
