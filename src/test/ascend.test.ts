import { describe, expect, it } from 'vitest'
import { tierFor, tradeFee } from '@/lib/ascend'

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
