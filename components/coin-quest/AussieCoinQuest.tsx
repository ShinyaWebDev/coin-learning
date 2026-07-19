'use client'

import { useState, useEffect, useCallback } from 'react'
import GameModeSelector from './GameModeSelector'
import ScoreBoard from './ScoreBoard'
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
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #f0f9ff 0%, #faf5ff 50%, #fef9c3 100%)',
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        paddingTop: 16,
        paddingBottom: 40,
      }}
    >
      {state.mode === 'menu' ? (
        <GameModeSelector
          onSelect={handleSelect}
          progress={progress}
          onReset={handleReset}
        />
      ) : (
        <div style={{ maxWidth: 560, margin: '0 auto', padding: '0 8px' }}>
          <ScoreBoard
            score={progress.score}
            streak={progress.streak}
            bestStreak={progress.bestStreak}
            totalAnswered={progress.totalAnswered}
            onHome={handleHome}
          />

          {/* Mode title */}
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <span
              style={{
                display: 'inline-block',
                background: '#7c3aed',
                color: '#fff',
                borderRadius: 20,
                padding: '6px 18px',
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: 0.5,
              }}
            >
              {state.mode === 'make-amount'
                ? '🪙 Make the Amount'
                : state.mode === 'change-please'
                ? '🛍️ Change Please'
                : '🔢 Count My Coins'}{' '}
              — {state.difficulty.charAt(0).toUpperCase() + state.difficulty.slice(1)}
            </span>
          </div>

          {state.mode === 'make-amount' && (
            <MakeTheAmount
              difficulty={state.difficulty}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
              denomStats={progress.denoms}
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
              denomStats={progress.denoms}
            />
          )}
        </div>
      )}
    </div>
  )
}
