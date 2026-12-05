import type { Pin } from '@/lib/archive'
import { cn } from '@/lib/utils'

export function TileFace({ pin, size }: { pin: Pin; size: 'tile' | 'detail' }) {
  if (pin.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={pin.image}
        alt={size === 'detail' ? (pin.imageAlt ?? pin.title) : ''}
        draggable={false}
        loading={size === 'tile' ? 'lazy' : 'eager'}
        className="size-full select-none object-cover"
      />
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
