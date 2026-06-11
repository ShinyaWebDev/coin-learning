'use client'

import { useState, useCallback } from 'react'
import GameModeSelector from './GameModeSelector'
import ScoreBoard from './ScoreBoard'
import MakeTheAmount from './MakeTheAmount'
import ChangePlease from './ChangePlease'
import CountMyCoins from './CountMyCoins'
import type { GameMode, Difficulty, GameState } from './types'

const INITIAL_STATE: GameState = {
  mode: 'menu',
  difficulty: 'easy',
  score: 0,
  streak: 0,
  totalAnswered: 0,
}

export default function AussieCoinQuest() {
  const [state, setState] = useState<GameState>(INITIAL_STATE)

  const handleSelect = useCallback((mode: GameMode, difficulty: Difficulty) => {
    setState((s) => ({ ...s, mode, difficulty }))
  }, [])

  const handleCorrect = useCallback(() => {
    setState((s) => ({
      ...s,
      score: s.score + (s.streak >= 4 ? 3 : s.streak >= 2 ? 2 : 1),
      streak: s.streak + 1,
      totalAnswered: s.totalAnswered + 1,
    }))
  }, [])

  const handleWrong = useCallback(() => {
    setState((s) => ({
      ...s,
      streak: 0,
      totalAnswered: s.totalAnswered + 1,
    }))
  }, [])

  const handleHome = useCallback(() => {
    setState((s) => ({ ...s, mode: 'menu' }))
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
          score={state.score}
          streak={state.streak}
        />
      ) : (
        <div style={{ maxWidth: 560, margin: '0 auto', padding: '0 8px' }}>
          <ScoreBoard
            score={state.score}
            streak={state.streak}
            totalAnswered={state.totalAnswered}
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
            />
          )}
        </div>
      )}
    </div>
  )
}
