import { describe, it, expect } from 'vitest'
import {
  formatCents,
  roundToNearest5,
  denomName,
  WORD_PROBLEM_TEMPLATES,
} from '../../components/coin-quest/constants'
import type { Difficulty } from '../../components/coin-quest/types'

describe('formatCents', () => {
  it.each([
    [5, '5c'],
    [95, '95c'],
    [100, '$1'],
    [105, '$1.05'],
    [150, '$1.50'],
    [2000, '$20'],
    [12345, '$123.45'],
  ])('%i cents → %s', (cents, expected) => {
    expect(formatCents(cents)).toBe(expected)
  })
})

describe('roundToNearest5', () => {
  it.each([
    [0, 0],
    [2, 0],
    [3, 5],
    [7, 5],
    [8, 10],
    [95, 95],
  ])('%i → %i', (input, expected) => {
    expect(roundToNearest5(input)).toBe(expected)
  })
})

describe('denomName', () => {
  it.each([
    [5, '5 cents coin'],
    [50, '50 cents coin'],
    [100, '1 dollar coin'],
    [200, '2 dollars coin'],
    [500, '5 dollars note'],
    [5000, '50 dollars note'],
  ] as const)('%i → %s', (denom, expected) => {
    expect(denomName(denom)).toBe(expected)
  })
})

describe('word problem templates', () => {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard']

  it('always produce a non-negative answer in 5c steps with text and hint', () => {
    for (const template of WORD_PROBLEM_TEMPLATES) {
      for (const d of difficulties) {
        for (let run = 0; run < 50; run++) {
          const problem = template(d)
          expect(problem.text.length).toBeGreaterThan(0)
          expect(problem.hint.length).toBeGreaterThan(0)
          expect(Number.isInteger(problem.answerCents)).toBe(true)
          expect(problem.answerCents).toBeGreaterThanOrEqual(0)
          expect(problem.answerCents % 5).toBe(0)
          expect(problem.relevantCoins.length).toBeGreaterThan(0)
        }
      }
    }
  })
})
