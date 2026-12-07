import { motion } from 'framer-motion'
import type { Pin } from '@/lib/archive'
import { TileFace } from './tile-face'

export function DarkroomTile({
  pin,
  saved,
  onOpen,
  onFocusTile,
}: {
  pin: Pin
  saved: boolean
  onOpen: (id: string) => void
  onFocusTile: (el: HTMLElement | null) => void
}) {
  return (
    <button
      data-tile
      type="button"
      onClick={() => onOpen(pin.id)}
      onFocus={(e) => onFocusTile(e.currentTarget)}
      onBlur={() => onFocusTile(null)}
      style={{ transform: 'scale(0.92)', opacity: 0.16 }}
      aria-label={`${pin.title} — ${pin.tag}${saved ? ' (saved)' : ''}`}
      className="group relative block aspect-square w-full cursor-pointer outline-hidden will-change-transform focus-visible:ring-2 focus-visible:ring-safelight focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      <motion.div
        layoutId={`pin-${pin.id}`}
        className="size-full overflow-hidden bg-surface shadow-[0_12px_40px_-12px_rgb(0_0_0/0.9)]"
      >
        <TileFace pin={pin} size="tile" />
      </motion.div>
      {saved && <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-safelight" />}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 -translate-y-1 whitespace-nowrap rounded-full border border-foreground/15 bg-background/80 px-2 py-0.5 text-[7px] font-semibold uppercase tracking-[0.22em] text-foreground opacity-0 backdrop-blur-md transition duration-300 group-data-[lit=true]:translate-y-0 group-data-[lit=true]:opacity-100"
      >
        {pin.source ? `${pin.source.label} · ` : ''}{pin.tag}
      </span>
    </button>
  )
}
