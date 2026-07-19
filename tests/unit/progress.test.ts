import { describe, it, expect } from 'vitest'
import { applyAnswer, emptyProgress, parseProgress, pointsForStreak } from '../../components/coin-quest/progress'

describe('pointsForStreak', () => {
  it('awards 1 point below streak 2, 2 points at 2-3, 3 points at 4+', () => {
    expect(pointsForStreak(0)).toBe(1)
    expect(pointsForStreak(1)).toBe(1)
    expect(pointsForStreak(2)).toBe(2)
    expect(pointsForStreak(3)).toBe(2)
    expect(pointsForStreak(4)).toBe(3)
    expect(pointsForStreak(10)).toBe(3)
  })
})

describe('applyAnswer', () => {
  it('accumulates score with streak multiplier over consecutive corrects', () => {
    let p = emptyProgress()
    // streaks before each answer: 0,1,2,3,4,5 → points 1,1,2,2,3,3
    for (let i = 0; i < 6; i++) p = applyAnswer(p, 'count-coins', true)
    expect(p.score).toBe(12)
    expect(p.streak).toBe(6)
    expect(p.bestStreak).toBe(6)
    expect(p.totalAnswered).toBe(6)
  })

  it('resets streak on wrong but preserves bestStreak and score', () => {
    let p = emptyProgress()
    for (let i = 0; i < 3; i++) p = applyAnswer(p, 'make-amount', true)
    const scoreBefore = p.score
    p = applyAnswer(p, 'make-amount', false)
    expect(p.streak).toBe(0)
    expect(p.bestStreak).toBe(3)
    expect(p.score).toBe(scoreBefore)
    expect(p.totalAnswered).toBe(4)
  })

  it('tracks per-mode accuracy independently', () => {
    let p = emptyProgress()
    p = applyAnswer(p, 'count-coins', true)
    p = applyAnswer(p, 'count-coins', false)
    p = applyAnswer(p, 'change-please', true)
    expect(p.modes['count-coins']).toEqual({ correct: 1, total: 2 })
    expect(p.modes['change-please']).toEqual({ correct: 1, total: 1 })
    expect(p.modes['make-amount']).toBeUndefined()
  })

  it('tallies each denomination once per question even when repeated in the pile', () => {
    let p = emptyProgress()
    p = applyAnswer(p, 'count-coins', false, [20, 20, 20, 100])
    expect(p.skills[20]).toEqual({ correct: 0, total: 1 })
    expect(p.skills[100]).toEqual({ correct: 0, total: 1 })
    p = applyAnswer(p, 'count-coins', true, [20])
    expect(p.skills[20]).toEqual({ correct: 1, total: 2 })
  })

  it('does not mutate the input progress', () => {
    const p = emptyProgress()
    applyAnswer(p, 'count-coins', true, [5])
    expect(p).toEqual(emptyProgress())
  })
})

describe('parseProgress', () => {
  it('round-trips a real progress object', () => {
    let p = emptyProgress()
    p = applyAnswer(p, 'count-coins', true, [5, 100])
    p = applyAnswer(p, 'count-coins', false, [50])
    expect(parseProgress(JSON.stringify(p))).toEqual(p)
  })

  it.each([
    ['garbage', 'not json {'],
    ['null', 'null'],
    ['array', '[1,2,3]'],
    ['string score', '{"score":"9","streak":0,"bestStreak":0,"totalAnswered":0}'],
    ['negative score', '{"score":-5,"streak":0,"bestStreak":0,"totalAnswered":0}'],
    ['missing fields', '{"score":1}'],
    ['infinity', '{"score":null,"streak":0,"bestStreak":0,"totalAnswered":0}'],
  ])('falls back to empty progress on corrupt input: %s', (_label, raw) => {
    expect(parseProgress(raw)).toEqual(emptyProgress())
  })

  it('drops malformed tally entries but keeps valid ones', () => {
    const raw = JSON.stringify({
      score: 3,
      streak: 1,
      bestStreak: 2,
      totalAnswered: 3,
      modes: { 'count-coins': { correct: 1, total: 2 }, 'make-amount': 'bogus' },
      skills: { '20': { correct: 1, total: 1 }, '50': null },
    })
    const p = parseProgress(raw)
    expect(p.modes['count-coins']).toEqual({ correct: 1, total: 2 })
    expect(p.modes['make-amount']).toBeUndefined()
    expect(p.skills[20]).toEqual({ correct: 1, total: 1 })
    expect(p.skills[50]).toBeUndefined()
  })

  it('migrates the legacy denoms field into skills', () => {
    const legacy = JSON.stringify({
      score: 4,
      streak: 2,
      bestStreak: 3,
      totalAnswered: 5,
      modes: { 'count-coins': { correct: 3, total: 5 } },
      denoms: { '100': { correct: 2, total: 3 } },
    })
    const p = parseProgress(legacy)
    expect(p.skills[100]).toEqual({ correct: 2, total: 3 })
  })

  it('tolerates missing modes/skills maps', () => {
    const p = parseProgress('{"score":2,"streak":1,"bestStreak":1,"totalAnswered":2}')
    expect(p.score).toBe(2)
    expect(p.modes).toEqual({})
    expect(p.skills).toEqual({})
  })
})
