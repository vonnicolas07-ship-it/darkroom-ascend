
import { Plus, Search } from 'lucide-react'
import { TierBadge } from './tier-badge'

export function TopBar({
  query,
  onQuery,
  count,
  onPin,
  xp,
}: {
  query: string
  onQuery: (q: string) => void
  count: number
  onPin: () => void
  xp: number
}) {
  return (
    <header className="sticky top-0 z-40 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1500px] items-center gap-3 px-4 py-4 md:gap-6 md:px-10">
        <div className="flex shrink-0 items-baseline gap-3">
          <span className="font-display text-3xl leading-none tracking-tight">ascend</span>
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground md:inline">
            Darkroom · {count} pins
          </span>
        </div>
        <label className="relative ml-auto flex w-full max-w-md items-center">
          <span className="sr-only">Search the archive</span>
          <Search className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search Baldwin, brutalism, 35mm…"
            className="h-10 w-full rounded-full border border-foreground/10 bg-surface/70 pl-10 pr-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-safelight/60"
          />
        </label>
        <TierBadge xp={xp} />
        <button
          type="button"
          onClick={onPin}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-foreground px-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-background transition-opacity hover:opacity-85"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Pin artifact</span>
          <span className="sm:hidden">Pin</span>
        </button>
      </div>
    </header>
  )
}
