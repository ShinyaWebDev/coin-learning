// Subject-agnostic progress engine for Homework Helper modules.
// A subject binds it to concrete types via createProgressStore — see
// components/coin-quest/progress.ts for the reference binding.

export interface TallyStat {
  correct: number
  total: number
}

// `Skill` is whatever a subject drills per-item: coin denominations for
// coin-quest, fact keys like "7x8" for a future times-tables module.
export interface Progress<Mode extends string = string, Skill extends PropertyKey = string> {
  score: number
  streak: number
  bestStreak: number
  totalAnswered: number
  modes: Partial<Record<Mode, TallyStat>>
  skills: Partial<Record<Skill, TallyStat>>
}

export function emptyProgress<M extends string, S extends PropertyKey>(): Progress<M, S> {
  return {
    score: 0,
    streak: 0,
    bestStreak: 0,
    totalAnswered: 0,
    modes: {},
    skills: {},
  }
}

export function pointsForStreak(streak: number): number {
  return streak >= 4 ? 3 : streak >= 2 ? 2 : 1
}

export function applyAnswer<M extends string, S extends PropertyKey>(
  p: Progress<M, S>,
  mode: M,
  correct: boolean,
  skills: S[] = []
): Progress<M, S> {
  const streak = correct ? p.streak + 1 : 0
  const modeStat = p.modes[mode] ?? { correct: 0, total: 0 }
  const newSkills = { ...p.skills }
  for (const s of new Set(skills)) {
    const stat = newSkills[s] ?? { correct: 0, total: 0 }
    newSkills[s] = { correct: stat.correct + (correct ? 1 : 0), total: stat.total + 1 }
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
    skills: newSkills,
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

export function parseProgress<M extends string, S extends PropertyKey>(
  raw: string
): Progress<M, S> {
  const empty = emptyProgress<M, S>()
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return empty
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return empty
  const p = parsed as Record<string, unknown>
  for (const key of ['score', 'streak', 'bestStreak', 'totalAnswered'] as const) {
    const v = p[key]
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return empty
  }
  const modes: Progress<M, S>['modes'] = {}
  if (typeof p.modes === 'object' && p.modes !== null) {
    for (const [k, v] of Object.entries(p.modes)) {
      if (isTally(v)) modes[k as M] = v
    }
  }
  const skills: Progress<M, S>['skills'] = {}
  // `denoms` is the legacy field name from before the engine was generic
  const skillSource = p.skills ?? p.denoms
  if (typeof skillSource === 'object' && skillSource !== null) {
    for (const [k, v] of Object.entries(skillSource)) {
      if (isTally(v)) skills[k as S] = v
    }
  }
  return {
    score: p.score as number,
    streak: p.streak as number,
    bestStreak: p.bestStreak as number,
    totalAnswered: p.totalAnswered as number,
    modes,
    skills,
  }
}

export interface ProgressStore<M extends string, S extends PropertyKey> {
  load: () => Progress<M, S>
  save: (p: Progress<M, S>) => void
  clear: () => void
}

export function createProgressStore<M extends string, S extends PropertyKey>(
  storageKey: string
): ProgressStore<M, S> {
  return {
    load() {
      if (typeof window === 'undefined') return emptyProgress<M, S>()
      try {
        const raw = window.localStorage.getItem(storageKey)
        if (!raw) return emptyProgress<M, S>()
        return parseProgress<M, S>(raw)
      } catch {
        return emptyProgress<M, S>()
      }
    },
    save(p) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(p))
      } catch {
        // storage full or unavailable — progress just won't persist
      }
    },
    clear() {
      try {
        window.localStorage.removeItem(storageKey)
      } catch {
        // ignore
      }
    },
  }
}
