
import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Bookmark, BookmarkCheck, X } from 'lucide-react'
import { CATEGORY_LABEL, type Pin } from '@/lib/archive'
import { IOS_SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { TileFace } from './tile-face'

export function PinDetail({
  pin,
  related,
  saved,
  onToggleSaved,
  onOpen,
  onClose,
}: {
  pin: Pin
  related: Pin[]
  saved: boolean
  onToggleSaved: () => void
  onOpen: (id: string) => void
  onClose: () => void
}) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus({ preventScroll: true })
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-8">
      <motion.div
        aria-hidden="true"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="absolute inset-0 bg-background/75 backdrop-blur-md"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pin-title"
        className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-y-auto rounded-3xl border border-foreground/10 bg-surface/85 shadow-[0_40px_120px_-30px_rgb(0_0_0)] backdrop-blur-2xl md:flex-row md:overflow-hidden"
      >
        <div className="shrink-0 p-3 md:w-1/2">
          <motion.div
            layoutId={`pin-${pin.id}`}
            transition={IOS_SPRING}
            className="aspect-square w-full overflow-hidden rounded-2xl bg-background"
          >
            <TileFace pin={pin} size="detail" />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ ...IOS_SPRING, delay: 0.06 }}
          className="flex min-w-0 flex-1 flex-col md:overflow-y-auto"
        >
          <div className="flex items-center justify-between gap-4 px-6 pt-6 md:px-8">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-safelight">
              {CATEGORY_LABEL[pin.category]}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex size-9 items-center justify-center rounded-full bg-foreground/5 text-foreground transition-colors hover:bg-foreground/10"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col gap-5 px-6 pb-6 pt-4 md:px-8">
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                {pin.tag}
              </span>
              <h2 id="pin-title" className="font-display text-4xl uppercase leading-none text-balance md:text-5xl">
                {pin.title}
              </h2>
            </div>
            <p className="text-pretty text-[15px] leading-relaxed text-foreground/80">{pin.note}</p>

            {pin.credit && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {'Photo: '}
                {pin.credit.author} · {pin.credit.license} ·{' '}
                <a
                  href={pin.credit.source}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-foreground/30 underline-offset-2 hover:text-foreground"
                >
                  Wikimedia Commons
                </a>
              </p>
            )}

            <button
              type="button"
              onClick={onToggleSaved}
              aria-pressed={saved}
              className={cn(
                'flex h-12 items-center justify-center gap-2 rounded-full text-xs font-semibold uppercase tracking-[0.2em] transition-colors',
                saved ? 'bg-safelight text-background' : 'bg-foreground text-background hover:opacity-90',
              )}
            >
              {saved ? (
                <BookmarkCheck className="size-4" aria-hidden="true" />
              ) : (
                <Bookmark className="size-4" aria-hidden="true" />
              )}
              {saved ? 'Pinned to board' : 'Pin to board'}
            </button>
          </div>

          {related.length > 0 && (
            <section aria-labelledby="related-title" className="mt-auto border-t border-foreground/10 px-6 py-5 md:px-8">
              <h3
                id="related-title"
                className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground"
              >
                More like this
              </h3>
              <ul className="grid grid-cols-4 gap-2.5">
                {related.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => onOpen(r.id)}
                      aria-label={`Open ${r.title}`}
                      className="group block aspect-square w-full overflow-hidden rounded-lg bg-background outline-none focus-visible:ring-2 focus-visible:ring-safelight"
                    >
                      <div className="size-full opacity-70 grayscale transition duration-300 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0">
                        <TileFace pin={r} size="tile" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </motion.div>
      </div>
    </div>
  )
}
