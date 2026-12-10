import { useEffect, useRef } from 'react'
import type { Pin } from '@/lib/archive'
import { DarkroomTile } from './darkroom-tile'

// Lens tuning: idle tiles sit dim and small; tiles under the light spring forward.
const IDLE_SCALE = 0.92
const IDLE_OPACITY = 0.16
const PEAK_SCALE = 1.4
const PEAK_OPACITY = 1
const STIFFNESS = 260
const DAMPING = 26

type TileState = { el: HTMLElement; cx: number; cy: number; w: number; s: number; vs: number; o: number; vo: number }

export function DarkroomGrid({
  pins,
  saved,
  spotlight,
  onOpen,
}: {
  pins: Pin[]
  saved: Set<string>
  spotlight: boolean
  onOpen: (id: string) => void
}) {
  const gridRef = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null) // client coords
  const focusPoint = useRef<{ x: number; y: number } | null>(null) // grid coords
  const spotRef = useRef(spotlight)
  spotRef.current = spotlight

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    let tiles: TileState[] = []
    const measure = () => {
      const prev = new Map(tiles.map((t) => [t.el, t]))
      tiles = Array.from(grid.querySelectorAll<HTMLElement>('[data-tile]')).map((el) => {
        const p = prev.get(el)
        return {
          el,
          cx: el.offsetLeft + el.offsetWidth / 2,
          cy: el.offsetTop + el.offsetHeight / 2,
          w: el.offsetWidth,
          s: p?.s ?? IDLE_SCALE,
          vs: p?.vs ?? 0,
          o: p?.o ?? IDLE_OPACITY,
          vo: p?.vo ?? 0,
        }
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(grid)

    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      const rect = grid.getBoundingClientRect()
      const lx = pointer.current ? pointer.current.x - rect.left : focusPoint.current?.x
      const ly = pointer.current ? pointer.current.y - rect.top : focusPoint.current?.y
      const spot = spotRef.current
      for (const t of tiles) {
        let ts = IDLE_SCALE
        let to = IDLE_OPACITY
        if (!spot) {
          ts = 1
          to = 1
        } else if (lx !== undefined && ly !== undefined) {
          const d = Math.hypot(lx - t.cx, ly - t.cy) / (t.w * 2.2)
          const k = Math.min(1, Math.max(0, 1 - (d - 0.2) / 0.8))
          const e = k * k * (3 - 2 * k) // smoothstep falloff
          ts = IDLE_SCALE + (PEAK_SCALE - IDLE_SCALE) * e
          to = IDLE_OPACITY + (PEAK_OPACITY - IDLE_OPACITY) * e
        }
        t.vs += (STIFFNESS * (ts - t.s) - DAMPING * t.vs) * dt
        t.s += t.vs * dt
        t.vo += (STIFFNESS * (to - t.o) - DAMPING * t.vo) * dt
        t.o += t.vo * dt
        t.el.style.transform = `scale(${t.s.toFixed(4)})`
        t.el.style.opacity = Math.min(1, Math.max(0, t.o)).toFixed(3)
        t.el.style.zIndex = String(Math.round(t.s * 100))
        t.el.dataset['lit'] = t.o > 0.8 ? 'true' : 'false'
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [pins])

  return (
    <div
      ref={gridRef}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch') return
        pointer.current = { x: e.clientX, y: e.clientY }
      }}
      onPointerLeave={() => {
        pointer.current = null
      }}
      className="relative isolate grid grid-cols-3 gap-5 sm:grid-cols-4 sm:gap-7 md:grid-cols-6 lg:grid-cols-7 lg:gap-9 xl:grid-cols-8"
    >
      {pins.map((pin) => (
        <DarkroomTile
          key={pin.id}
          pin={pin}
          saved={saved.has(pin.sourceId ?? pin.id)}
          onOpen={onOpen}
          onFocusTile={(el) => {
            focusPoint.current = el ? { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 } : null
          }}
        />
      ))}
    </div>
  )
}
