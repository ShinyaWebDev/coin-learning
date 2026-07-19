import { EASY_DENOMS, ALL_DENOMS, roundToNearest5, WORD_PROBLEM_TEMPLATES } from './constants'
import type { Denomination, Difficulty, WordProblemData } from './types'
import type { Progress } from './progress'

export type DenomStats = Progress['denoms']

export interface ScatteredCoin {
  id: string
  denom: Denomination
  x: number
  y: number
  rotation: number
}

// A denomination the learner always gets right keeps weight 1; one they
// always get wrong is 3× as likely to appear, pulling practice toward
// weak spots without ever excluding the rest.
export function denomWeights(pool: Denomination[], stats?: DenomStats): number[] {
  return pool.map((d) => {
    const s = stats?.[d]
    if (!s || s.total === 0) return 1
    const errorRate = (s.total - s.correct) / s.total
    return 1 + 2 * errorRate
  })
}

function weightedPick<T>(items: T[], weights: number[]): T {
  const totalWeight = weights.reduce((a, b) => a + b, 0)
  let r = Math.random() * totalWeight
  for (let i = 0; i < items.length; i++) {
    r -= weights[i]
    if (r <= 0) return items[i]
  }
  return items[items.length - 1]
}

// Greedy largest-first; AUD denominations are canonical, so this is optimal
export function makeChangeBreakdown(
  cents: number,
  pool: Denomination[] = ALL_DENOMS
): Denomination[] {
  const sorted = [...pool].sort((a, b) => b - a)
  const out: Denomination[] = []
  let left = cents
  for (const d of sorted) {
    while (left >= d) {
      out.push(d)
      left -= d
    }
  }
  return out
}

export function groupDenoms(
  denoms: Denomination[]
): Array<{ denom: Denomination; count: number; subtotal: number }> {
  const counts = new Map<Denomination, number>()
  for (const d of denoms) counts.set(d, (counts.get(d) ?? 0) + 1)
  return [...counts.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([denom, count]) => ({ denom, count, subtotal: denom * count }))
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Pile area is ~1 : 0.55 (width : height). Pick a grid so each coin gets its
// own roughly-square cell, then jitter within the cell — this keeps the
// scattered-pile look while guaranteeing coins can't stack directly on top
// of each other and hide the denomination underneath.
export function generatePile(
  difficulty: Difficulty,
  stats?: DenomStats
): { coins: ScatteredCoin[]; total: number } {
  const pool = difficulty === 'easy' ? EASY_DENOMS : ALL_DENOMS
  const weights = denomWeights(pool, stats)
  const count =
    difficulty === 'easy'
      ? 3 + Math.floor(Math.random() * 3)
      : difficulty === 'medium'
      ? 4 + Math.floor(Math.random() * 4)
      : 5 + Math.floor(Math.random() * 5)

  const containerAspect = 0.55
  const cols = Math.max(1, Math.ceil(Math.sqrt(count / containerAspect)))
  const rows = Math.max(1, Math.ceil(count / cols))
  const cells = shuffle(Array.from({ length: rows * cols }, (_, i) => i)).slice(0, count)

  const coins: ScatteredCoin[] = []
  let total = 0
  for (let i = 0; i < count; i++) {
    const denom = weightedPick(pool, weights)
    const row = Math.floor(cells[i] / cols)
    const col = cells[i] % cols
    const cellW = 100 / cols
    const cellH = 100 / rows
    const jitter = 0.3
    const x = Math.min(92, Math.max(8, (col + 0.5) * cellW + (Math.random() - 0.5) * cellW * jitter))
    const y = Math.min(90, Math.max(10, (row + 0.5) * cellH + (Math.random() - 0.5) * cellH * jitter))
    coins.push({
      id: `sc-${i}`,
      denom,
      x,
      y,
      rotation: Math.random() * 40 - 20,
    })
    total += denom
  }
  return { coins, total }
}

export function generateTarget(difficulty: Difficulty, stats?: DenomStats): number {
  if (difficulty === 'easy') {
    const denoms: Denomination[] = [5, 10, 20, 50, 100, 200]
    const weights = denomWeights(denoms, stats)
    const count = 2 + Math.floor(Math.random() * 3)
    let total = 0
    for (let i = 0; i < count; i++) {
      total += weightedPick(denoms, weights)
    }
    return Math.min(total, 500)
  }
  if (difficulty === 'medium') {
    return roundToNearest5(50 + Math.floor(Math.random() * 451))
  }
  return roundToNearest5(100 + Math.floor(Math.random() * 4901))
}

export function generateProblem(difficulty: Difficulty): WordProblemData {
  const template =
    WORD_PROBLEM_TEMPLATES[Math.floor(Math.random() * WORD_PROBLEM_TEMPLATES.length)]
  return template(difficulty)
}
