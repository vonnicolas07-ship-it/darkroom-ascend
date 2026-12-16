import type { Pin } from '@/lib/archive'
import { cn } from '@/lib/utils'
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

function RevealingImage({ pin, size }: { pin: Pin; size: 'tile' | 'detail' }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const image = useRef<HTMLImageElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => { if (image.current?.complete && image.current.naturalWidth > 0) setLoaded(true) }, [])
  return <div className="relative size-full overflow-hidden bg-surface">
    <img ref={image} src={pin.image} alt={size === 'detail' ? (pin.imageAlt ?? pin.title) : ''} draggable={false} loading={size === 'tile' ? 'lazy' : 'eager'} fetchPriority={size === 'detail' ? 'high' : 'auto'} onLoad={() => setLoaded(true)} onError={() => { setFailed(true); setLoaded(true) }} className="size-full select-none object-cover" />
    {failed && <span className="absolute inset-0 flex items-center justify-center p-3 text-center text-xs text-muted-foreground">{pin.title}</span>}
    <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-surface" initial={false} animate={{ clipPath: loaded ? 'inset(0 0 0 100%)' : 'inset(0 0 0 0%)' }} transition={{ duration: reduced ? 0 : .65, ease: [.22, 1, .36, 1] }}>
      {!reduced && <motion.span className="absolute inset-y-0 -left-full w-full bg-linear-to-r from-transparent via-foreground/10 to-transparent" animate={loaded ? { x: '200%' } : { x: ['0%', '200%'] }} transition={loaded ? { duration: .65 } : { duration: 1.8, repeat: Infinity, ease: 'linear' }} />}
    </motion.div>
  </div>
}

export function TileFace({ pin, size }: { pin: Pin; size: 'tile' | 'detail' }) {
  if (pin.image) {
    return (
      <RevealingImage key={pin.image} pin={pin} size={size} />
    )
  }

  return (
    <div
      className={cn(
        'flex size-full flex-col justify-between bg-foreground text-background',
        size === 'tile' ? 'p-3' : 'p-8 md:p-10',
      )}
    >
      <span
        aria-hidden="true"
        className={cn('font-display leading-none', size === 'tile' ? 'text-5xl' : 'text-8xl')}
      >
        {'“'}
      </span>
      {size === 'detail' ? (
        <blockquote className="font-display text-3xl uppercase leading-tight text-balance md:text-4xl">
          {pin.quote}
        </blockquote>
      ) : (
        <p className="line-clamp-3 font-display text-sm uppercase leading-tight">{pin.quote}</p>
      )}
      <span
        className={cn(
          'font-semibold uppercase tracking-[0.2em]',
          size === 'tile' ? 'truncate text-[8px]' : 'text-xs',
        )}
      >
        {pin.attribution}
      </span>
    </div>
  )
}
