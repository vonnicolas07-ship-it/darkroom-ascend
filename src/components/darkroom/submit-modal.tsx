
import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { CATEGORY_LABEL, type Category, type Pin } from '@/lib/archive'
import { metaFor } from '@/lib/ascend'
import { cn } from '@/lib/utils'

const fieldClass =
  'h-11 w-full rounded-xl border border-foreground/10 bg-background/60 px-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-safelight/60'
const labelClass = 'text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground'

function safeImageUrl(raw: string) {
  if (!raw) return undefined
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

export function SubmitModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (pin: Pin) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [category, setCategory] = useState<Category>('sound')
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const scarcity = metaFor({ id: `draft-${draft}`, category, title: 'Draft', tag: '', note: '' }).scarcity

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      setError(null)
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const title = String(data.get('title') ?? '').trim().slice(0, 80)
    const tag = String(data.get('tag') ?? '').trim().slice(0, 40)
    const text = String(data.get('text') ?? '').trim().slice(0, 600)
    const image = safeImageUrl(String(data.get('image') ?? '').trim())
    const yearValue = Number(data.get('year'))
    const year = Number.isInteger(yearValue) && yearValue >= 1800 && yearValue <= 2026 ? yearValue : undefined
    const edition = String(data.get('edition') ?? '').trim().slice(0, 80) || undefined
    const provenance = String(data.get('provenance') ?? '').trim().slice(0, 160) || undefined
    if (!title || !text) return
    if (image === null) {
      setError('Image links must start with https://')
      return
    }
    if (!image && category !== 'writings') {
      setError('Add an image link, or pin it under Writings as a quote.')
      return
    }
    setError(null)
    onSubmit({
      id: `pin-${Date.now()}`,
      category,
      title,
      tag: tag || CATEGORY_LABEL[category],
      note: image ? text : 'Pinned by a reader.',
      image,
      imageAlt: image ? title : undefined,
      quote: image ? undefined : text,
      attribution: image ? undefined : title,
      source: { label: 'Community' },
      year,
      edition,
      provenance,
    })
    e.currentTarget.reset()
    setDraft('')
  }

  const options = Object.entries(CATEGORY_LABEL) as [Category, string][]

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      aria-labelledby="submit-title"
      className="m-auto w-[min(520px,94vw)] rounded-3xl border border-foreground/10 bg-surface/90 p-0 text-foreground shadow-[0_40px_120px_-30px_rgb(0_0_0)] backdrop-blur-2xl"
    >
      <form onSubmit={handleSubmit} onInput={(event) => {
        const data = new FormData(event.currentTarget)
        setDraft(`${data.get('title') ?? ''}${data.get('tag') ?? ''}${data.get('text') ?? ''}`)
      }} className="flex flex-col">
        <div className="flex items-center justify-between px-6 pb-2 pt-6">
          <h2 id="submit-title" className="font-display text-3xl uppercase leading-none">
            Pin to the darkroom
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full bg-foreground/5 hover:bg-foreground/10"
            aria-label="Close pin form"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-5 px-6 py-5">
          <fieldset className="flex flex-col gap-2">
            <legend className={cn(labelClass, 'mb-2')}>Section</legend>
            <div className="flex flex-wrap gap-1.5">
              {options.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCategory(id)}
                  aria-pressed={category === id}
                  className={cn(
                    'h-8 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors',
                    category === id
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-foreground/15 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-2">
            <span className={labelClass}>{category === 'writings' ? 'Title or author' : 'Title'}</span>
            <input name="title" required maxLength={80} className={fieldClass} placeholder="e.g. Toni Morrison" />
          </label>
          <label className="flex flex-col gap-2">
            <span className={labelClass}>Tag</span>
            <input name="tag" maxLength={40} className={fieldClass} placeholder="e.g. Architecture · Accra" />
          </label>
          <label className="flex flex-col gap-2">
            <span className={labelClass}>Image link {category === 'writings' && '(optional)'}</span>
            <input name="image" type="url" inputMode="url" className={fieldClass} placeholder="https://…" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-2"><span className={labelClass}>Year</span><input name="year" type="number" min={1800} max={2026} inputMode="numeric" className={fieldClass} placeholder="1975" /></label>
            <label className="flex flex-col gap-2"><span className={labelClass}>Edition</span><input name="edition" maxLength={80} className={fieldClass} placeholder="1 of 300" /></label>
          </div>
          <label className="flex flex-col gap-2"><span className={labelClass}>Provenance notes</span><input name="provenance" maxLength={160} className={fieldClass} placeholder="Pressing plant, owners, markings…" /></label>
          <label className="flex flex-col gap-2">
            <span className={labelClass}>Quote or curator note</span>
            <textarea
              name="text"
              required
              maxLength={600}
              rows={3}
              className="w-full resize-none rounded-xl border border-foreground/10 bg-background/60 p-3.5 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus:border-safelight/60"
            />
          </label>
          <div className="rounded-2xl border border-foreground/10 bg-background/40 p-4" aria-live="polite">
            <div className="flex items-center justify-between gap-3"><span className={labelClass}>Niche scarcity check · demo</span><span className="font-display text-2xl text-safelight">{scarcity}/100</span></div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-foreground/10"><div className="h-full bg-safelight transition-all" style={{ width: `${scarcity}%` }} /></div>
            <p className="mt-2 text-xs text-muted-foreground">Simulated from your draft. Community votes and Gatekeeper review still follow.</p>
          </div>
          {error && (
            <p role="alert" className="text-xs text-safelight">
              {error}
            </p>
          )}
        </div>

        <div className="px-6 pb-6">
          <button
            type="submit"
            className="h-12 w-full rounded-full bg-foreground text-xs font-semibold uppercase tracking-[0.2em] text-background hover:opacity-90"
          >
            Add to the board
          </button>
        </div>
      </form>
    </dialog>
  )
}
