'use client'

import { useState, useEffect, useCallback } from 'react'
import GameModeSelector from './GameModeSelector'
import ScoreBoard from '@/components/shared/ScoreBoard'
import MakeTheAmount from './MakeTheAmount'
import ChangePlease from './ChangePlease'
import CountMyCoins from './CountMyCoins'
import {
  applyAnswer,
  clearProgress,
  emptyProgress,
  loadProgress,
  saveProgress,
  type PlayableMode,
  type Progress,
} from './progress'
import type { GameMode, Difficulty, GameState, Denomination } from './types'

const INITIAL_STATE: GameState = {
  mode: 'menu',
  difficulty: 'easy',
}

const MODE_TITLES: Record<PlayableMode, string> = {
  'make-amount': '🪙 Make the Amount',
  'change-please': '🛍️ Change Please',
  'count-coins': '🔢 Count My Coins',
}

export default function AussieCoinQuest() {
  const [state, setState] = useState<GameState>(INITIAL_STATE)
  const [progress, setProgress] = useState<Progress>(emptyProgress)
  const [loaded, setLoaded] = useState(false)

  // localStorage is browser-only; loading after mount avoids a hydration
  // mismatch with the server-rendered initial HTML.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage
    setProgress(loadProgress())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) saveProgress(progress)
  }, [progress, loaded])

  const handleSelect = useCallback((mode: GameMode, difficulty: Difficulty) => {
    setState({ mode, difficulty })
  }, [])

  const mode = state.mode
  const handleCorrect = useCallback(
    (denoms?: Denomination[]) => {
      setProgress((p) => applyAnswer(p, mode as PlayableMode, true, denoms))
    },
    [mode]
  )

  const handleWrong = useCallback(
    (denoms?: Denomination[]) => {
      setProgress((p) => applyAnswer(p, mode as PlayableMode, false, denoms))
    },
    [mode]
  )

  const handleHome = useCallback(() => {
    setState((s) => ({ ...s, mode: 'menu' }))
  }, [])

  const handleReset = useCallback(() => {
    clearProgress()
    setProgress(emptyProgress())
  }, [])

  return (
    <div className="min-h-screen bg-[linear-gradient(160deg,#f0f9ff_0%,#faf5ff_50%,#fef9c3_100%)] pb-10 pt-4 font-display">
      {state.mode === 'menu' ? (
        <GameModeSelector onSelect={handleSelect} progress={progress} onReset={handleReset} />
      ) : (
        <div className="mx-auto max-w-140 px-2">
          <ScoreBoard
            score={progress.score}
            streak={progress.streak}
            bestStreak={progress.bestStreak}
            totalAnswered={progress.totalAnswered}
            onHome={handleHome}
          />

          {/* Mode title */}
          <div className="mb-4 text-center">
            <span className="inline-block rounded-[20px] bg-primary px-4.5 py-1.5 text-[13px] font-bold tracking-[0.5px] text-white">
              {MODE_TITLES[state.mode as PlayableMode]} —{' '}
              {state.difficulty.charAt(0).toUpperCase() + state.difficulty.slice(1)}
            </span>
          </div>

          {state.mode === 'make-amount' && (
            <MakeTheAmount
              difficulty={state.difficulty}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
              denomStats={progress.skills}
            />
          )}
          {state.mode === 'change-please' && (
            <ChangePlease
              difficulty={state.difficulty}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
            />
          )}
          {state.mode === 'count-coins' && (
            <CountMyCoins
              difficulty={state.difficulty}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
              denomStats={progress.skills}
            />
          )}
        </div>
      )}
    </div>
  )
}
