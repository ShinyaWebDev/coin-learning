// Coin-quest's binding of the shared progress engine (lib/progress.ts):
// modes are the three games, skills are AUD denominations. The storage key
// predates the generic engine, so existing saved progress keeps working.
import {
  createProgressStore,
  applyAnswer,
  emptyProgress as genericEmptyProgress,
  parseProgress as genericParseProgress,
  pointsForStreak,
  type Progress as GenericProgress,
  type TallyStat,
} from '@/lib/progress'
import type { Denomination, GameMode } from './types'

export type PlayableMode = Exclude<GameMode, 'menu'>
export type Progress = GenericProgress<PlayableMode, Denomination>
export type { TallyStat }
export { applyAnswer, pointsForStreak }

const store = createProgressStore<PlayableMode, Denomination>('aussie-coin-quest:progress:v1')

export const loadProgress = store.load
export const saveProgress = store.save
export const clearProgress = store.clear

export function emptyProgress(): Progress {
  return genericEmptyProgress<PlayableMode, Denomination>()
}

export function parseProgress(raw: string): Progress {
  return genericParseProgress<PlayableMode, Denomination>(raw)
}
