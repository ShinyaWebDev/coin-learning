import type { Denomination, GameMode } from './types'

export type PlayableMode = Exclude<GameMode, 'menu'>

export interface TallyStat {
  correct: number
  total: number
}

export interface Progress {
  score: number
  streak: number
  bestStreak: number
  totalAnswered: number
  modes: Partial<Record<PlayableMode, TallyStat>>
  denoms: Partial<Record<Denomination, TallyStat>>
}

const STORAGE_KEY = 'aussie-coin-quest:progress:v1'

export function emptyProgress(): Progress {
  return {
    score: 0,
    streak: 0,
    bestStreak: 0,
    totalAnswered: 0,
    modes: {},
    denoms: {},
  }
}

export function pointsForStreak(streak: number): number {
  return streak >= 4 ? 3 : streak >= 2 ? 2 : 1
}

export function applyAnswer(
  p: Progress,
  mode: PlayableMode,
  correct: boolean,
  denoms: Denomination[] = []
): Progress {
  const streak = correct ? p.streak + 1 : 0
  const modeStat = p.modes[mode] ?? { correct: 0, total: 0 }
  const newDenoms = { ...p.denoms }
  for (const d of new Set(denoms)) {
    const s = newDenoms[d] ?? { correct: 0, total: 0 }
    newDenoms[d] = { correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }
  }
  return {
    score: p.score + (correct ? pointsForStreak(p.streak) : 0),
    streak,
    bestStreak: Math.max(p.bestStreak, streak),
    totalAnswered: p.totalAnswered + 1,
    modes: {
      ...p.modes,
      [mode]: { correct: modeStat.correct + (correct ? 1 : 0), total: modeStat.total + 1 },
    },
    denoms: newDenoms,
  }
}

function isTally(v: unknown): v is TallyStat {
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof (v as TallyStat).correct === 'number' &&
    typeof (v as TallyStat).total === 'number'
  )
}

export function parseProgress(raw: string): Progress {
  const empty = emptyProgress()
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return empty
  }
  if (typeof parsed !== 'object' || parsed === null) return empty
  const p = parsed as Record<string, unknown>
  for (const key of ['score', 'streak', 'bestStreak', 'totalAnswered'] as const) {
    const v = p[key]
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return empty
  }
  const modes: Progress['modes'] = {}
  if (typeof p.modes === 'object' && p.modes !== null) {
    for (const [k, v] of Object.entries(p.modes)) {
      if (isTally(v)) modes[k as PlayableMode] = v
    }
  }
  const denoms: Progress['denoms'] = {}
  if (typeof p.denoms === 'object' && p.denoms !== null) {
    for (const [k, v] of Object.entries(p.denoms)) {
      if (isTally(v)) denoms[Number(k) as Denomination] = v
    }
  }
  return {
    score: p.score as number,
    streak: p.streak as number,
    bestStreak: p.bestStreak as number,
    totalAnswered: p.totalAnswered as number,
    modes,
    denoms,
  }
}

export function loadProgress(): Progress {
  if (typeof window === 'undefined') return emptyProgress()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyProgress()
    return parseProgress(raw)
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(p: Progress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p))
  } catch {
    // storage full or unavailable — progress just won't persist
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
