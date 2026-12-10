import { describe, expect, it } from 'vitest'
import { distanceMeters, metaFor, tierFor, tradeFee, verificationStage } from '@/lib/ascend'
import { CATALOG_PINS, endlessPins, filterArchive } from '@/lib/catalog'

describe('ascension tiers', () => {
  it('2,450 XP is Gold heading to Platinum', () => {
    const t = tierFor(2450)
    expect(t.tier.name).toBe('Gold')
    expect(t.next?.name).toBe('Platinum')
  })
  it('25,000 XP is Gatekeeper with no next tier', () => {
    expect(tierFor(25000).tier.name).toBe('Gatekeeper')
    expect(tierFor(25000).next).toBeUndefined()
  })
  it('high-rep tiers trade with zero fees', () => {
    expect(tradeFee(2450)).toBe(0)
    expect(tradeFee(100)).toBeGreaterThan(0)
  })
})

describe('curator-supplied artifact metadata', () => {
  it('keeps the submitted year and edition instead of replacing them', () => {
    const meta = metaFor({ id: 'custom', category: 'sound', title: 'Test', tag: '', note: '', year: 1975, edition: '1 of 300' })
    expect(meta.year).toBe(1975)
    expect(meta.edition).toBe('1 of 300')
  })
})

describe('verification pipeline', () => {
  it('requires 20 votes before Gatekeeper review', () => {
    expect(verificationStage(19, false)).toBe('community')
    expect(verificationStage(20, false)).toBe('review')
  })
  it('requires Gatekeeper approval before trade verification', () => {
    expect(verificationStage(20, false)).not.toBe('verified')
    expect(verificationStage(20, true)).toBe('verified')
  })
})

describe('mixed endless catalog', () => {
  it('combines category and Pinterest source filters', () => {
    const result = filterArchive(CATALOG_PINS, { filter: 'sound', source: 'Pinterest', query: '', saved: new Set() })
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((pin) => pin.category === 'sound' && pin.source?.label === 'Pinterest')).toBe(true)
  })
  it('extends the catalog with unique recirculated identities', () => {
    const result = endlessPins(CATALOG_PINS.slice(0, 3), 8)
    expect(result).toHaveLength(8)
    expect(new Set(result.map((pin) => pin.id)).size).toBe(8)
    expect(result[3]?.sourceId).toBe(CATALOG_PINS[0]?.id)
  })
})

describe('IRL geo-drop radius', () => {
  it('unlocks at the venue and remains locked 1 km away', () => {
    const venue = { lat: 6.4761, lng: 3.3678 }
    expect(distanceMeters(venue, venue)).toBe(0)
    expect(distanceMeters(venue, { lat: 6.4851, lng: 3.3678 })).toBeGreaterThan(900)
  })
})
