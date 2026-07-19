import { describe, it, expect } from 'vitest'
import {
  generatePile,
  generateTarget,
  denomWeights,
  makeChangeBreakdown,
  groupDenoms,
  type DenomStats,
} from '../../components/coin-quest/generators'
import { EASY_DENOMS, ALL_DENOMS } from '../../components/coin-quest/constants'
import type { Difficulty } from '../../components/coin-quest/types'

const RUNS = 200

describe('generatePile', () => {
  const cases: Array<[Difficulty, number, number, readonly number[]]> = [
    ['easy', 3, 5, EASY_DENOMS],
    ['medium', 4, 7, ALL_DENOMS],
    ['hard', 5, 9, ALL_DENOMS],
  ]

  it.each(cases)(
    '%s piles have the right size, pool, and total',
    (difficulty, minCount, maxCount, pool) => {
      for (let run = 0; run < RUNS; run++) {
        const { coins, total } = generatePile(difficulty)
        expect(coins.length).toBeGreaterThanOrEqual(minCount)
        expect(coins.length).toBeLessThanOrEqual(maxCount)
        expect(total).toBe(coins.reduce((sum, c) => sum + c.denom, 0))
        for (const coin of coins) {
          expect(pool).toContain(coin.denom)
        }
      }
    }
  )

  it('places every coin inside the container bounds', () => {
    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      for (let run = 0; run < RUNS; run++) {
        for (const coin of generatePile(difficulty).coins) {
          expect(coin.x).toBeGreaterThanOrEqual(8)
          expect(coin.x).toBeLessThanOrEqual(92)
          expect(coin.y).toBeGreaterThanOrEqual(10)
          expect(coin.y).toBeLessThanOrEqual(90)
          expect(coin.rotation).toBeGreaterThanOrEqual(-20)
          expect(coin.rotation).toBeLessThanOrEqual(20)
        }
      }
    }
  })

  it('never stacks two coins near the same spot (the overlap regression)', () => {
    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      for (let run = 0; run < RUNS; run++) {
        const { coins } = generatePile(difficulty)
        for (let i = 0; i < coins.length; i++) {
          for (let j = i + 1; j < coins.length; j++) {
            const chebyshev = Math.max(
              Math.abs(coins[i].x - coins[j].x),
              Math.abs(coins[i].y - coins[j].y)
            )
            // Jittered-grid placement guarantees ≥14% separation on the
            // densest (9-coin) board; 12 leaves a little slack.
            expect(chebyshev).toBeGreaterThanOrEqual(12)
          }
        }
      }
    }
  })
})

describe('denomWeights', () => {
  it('defaults to weight 1 with no stats', () => {
    expect(denomWeights([5, 10, 20])).toEqual([1, 1, 1])
    expect(denomWeights([5, 10], { 5: { correct: 0, total: 0 } })).toEqual([1, 1])
  })

  it('scales up to 3 for a denomination the learner always misses', () => {
    const stats: DenomStats = {
      5: { correct: 10, total: 10 }, // always right → 1
      10: { correct: 5, total: 10 }, // half wrong → 2
      20: { correct: 0, total: 10 }, // always wrong → 3
    }
    expect(denomWeights([5, 10, 20], stats)).toEqual([1, 2, 3])
  })
})

describe('adaptive pile generation', () => {
  it('surfaces a struggling denomination more often than uniform', () => {
    const stats: DenomStats = { 50: { correct: 0, total: 10 } }
    let with50 = 0
    let picks = 0
    for (let run = 0; run < 300; run++) {
      const { coins } = generatePile('easy', stats)
      picks += coins.length
      with50 += coins.filter((c) => c.denom === 50).length
    }
    // Weighted probability is 3/8 = 37.5% vs uniform 16.7%
    expect(with50 / picks).toBeGreaterThan(0.25)
  })
})

describe('makeChangeBreakdown', () => {
  it('composes amounts greedily from the largest denomination', () => {
    expect(makeChangeBreakdown(375, EASY_DENOMS)).toEqual([200, 100, 50, 20, 5])
    expect(makeChangeBreakdown(5, EASY_DENOMS)).toEqual([5])
    expect(makeChangeBreakdown(0, EASY_DENOMS)).toEqual([])
  })

  it('always sums to the requested amount', () => {
    for (let cents = 5; cents <= 1000; cents += 5) {
      const parts = makeChangeBreakdown(cents, ALL_DENOMS)
      expect(parts.reduce((a, b) => a + b, 0)).toBe(cents)
    }
  })
})

describe('groupDenoms', () => {
  it('groups repeats with subtotals, largest denomination first', () => {
    expect(groupDenoms([5, 200, 5, 5, 100])).toEqual([
      { denom: 200, count: 1, subtotal: 200 },
      { denom: 100, count: 1, subtotal: 100 },
      { denom: 5, count: 3, subtotal: 15 },
    ])
  })
})

describe('generateTarget', () => {
  it('easy targets are reachable coin sums between 10c and $5', () => {
    for (let run = 0; run < RUNS; run++) {
      const t = generateTarget('easy')
      expect(t).toBeGreaterThanOrEqual(10)
      expect(t).toBeLessThanOrEqual(500)
      expect(t % 5).toBe(0)
    }
  })

  it('medium targets are 50c–$5 in 5c steps', () => {
    for (let run = 0; run < RUNS; run++) {
      const t = generateTarget('medium')
      expect(t).toBeGreaterThanOrEqual(50)
      expect(t).toBeLessThanOrEqual(500)
      expect(t % 5).toBe(0)
    }
  })

  it('hard targets are $1–$50 in 5c steps', () => {
    for (let run = 0; run < RUNS; run++) {
      const t = generateTarget('hard')
      expect(t).toBeGreaterThanOrEqual(100)
      expect(t).toBeLessThanOrEqual(5000)
      expect(t % 5).toBe(0)
    }
  })
})
