'use client'

import { useRef, useEffect, useState } from 'react'
import gsap from 'gsap'
import type { GameMode, Difficulty } from './types'
import type { PlayableMode, Progress } from './progress'

interface Props {
  onSelect: (mode: GameMode, difficulty: Difficulty) => void
  progress: Progress
  onReset: () => void
}

const MODES: Array<{ mode: GameMode; emoji: string; title: string; desc: string; color: string }> = [
  {
    mode: 'make-amount',
    emoji: '🪙',
    title: 'Make the Amount',
    desc: 'Use coins and notes to build an exact dollar amount',
    color: '#fbbf24',
  },
  {
    mode: 'change-please',
    emoji: '🛍️',
    title: 'Change Please',
    desc: 'Solve word problems about buying things and getting change',
    color: '#34d399',
  },
  {
    mode: 'count-coins',
    emoji: '🔢',
    title: 'Count My Coins',
    desc: 'Add up a pile of coins and notes to find the total',
    color: '#60a5fa',
  },
]

const DIFFICULTIES: Array<{ value: Difficulty; label: string; desc: string }> = [
  { value: 'easy', label: '🌱 Easy', desc: 'Whole dollars, simple coins' },
  { value: 'medium', label: '⭐ Medium', desc: 'Mixed coins with cents' },
  { value: 'hard', label: '🔥 Hard', desc: 'Multi-step word problems' },
]

export default function GameModeSelector({ onSelect, progress, onReset }: Props) {
  const { score, streak, bestStreak, totalAnswered } = progress
  const containerRef = useRef<HTMLDivElement>(null)
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null)
  const [selectedDiff, setSelectedDiff] = useState<Difficulty>('easy')

  useEffect(() => {
    if (!containerRef.current) return
    gsap.fromTo(
      containerRef.current.querySelectorAll('.mode-card'),
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.12, ease: 'power3.out' }
    )
  }, [])

  function handleGo() {
    if (!selectedMode) return
    onSelect(selectedMode, selectedDiff)
  }

  return (
    <div
      ref={containerRef}
      style={{
        maxWidth: 520,
        margin: '0 auto',
        padding: '24px 16px',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontSize: 48 }}>🦘</div>
        <h1 style={{ fontSize: 28, fontWeight: 900, color: '#1e293b', margin: '8px 0 4px' }}>
          Aussie Coin Quest
        </h1>
        <p style={{ color: '#64748b', fontSize: 15 }}>
          Learn Australian money the fun way!
        </p>
        {totalAnswered > 0 && (
          <div
            style={{
              display: 'inline-flex',
              gap: 16,
              marginTop: 12,
              background: '#f1f5f9',
              borderRadius: 12,
              padding: '8px 20px',
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <span style={{ fontWeight: 700, color: '#7c3aed' }}>⭐ {score} pts</span>
            <span style={{ fontWeight: 700, color: '#f59e0b' }}>🔥 {streak} streak</span>
            <span style={{ fontWeight: 700, color: '#0891b2' }}>🏆 best {bestStreak}</span>
          </div>
        )}
        {totalAnswered > 0 && (
          <div style={{ marginTop: 10 }}>
            <div
              style={{
                display: 'inline-flex',
                gap: 12,
                flexWrap: 'wrap',
                justifyContent: 'center',
                fontSize: 12,
                color: '#64748b',
                fontWeight: 600,
              }}
            >
              {MODES.map(({ mode, emoji, title }) => {
                const stat = progress.modes[mode as PlayableMode]
                if (!stat || stat.total === 0) return null
                return (
                  <span key={mode}>
                    {emoji} {title}: {stat.correct}/{stat.total} (
                    {Math.round((stat.correct / stat.total) * 100)}%)
                  </span>
                )
              })}
            </div>
            <div>
              <button
                onClick={onReset}
                style={{
                  marginTop: 8,
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                Reset progress
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mode cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
        {MODES.map(({ mode, emoji, title, desc, color }) => (
          <button
            key={mode}
            type="button"
            className="mode-card"
            onClick={() => setSelectedMode(mode)}
            aria-pressed={selectedMode === mode}
            style={{
              background: '#fff',
              border: '2px solid #e2e8f0',
              outline: selectedMode === mode ? '3px solid #7c3aed' : undefined,
              borderRadius: 16,
              padding: '16px 20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              width: '100%',
              textAlign: 'left',
              fontFamily: 'inherit',
              transition: 'transform 0.15s, box-shadow 0.15s',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.12)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'
            }}
          >
            <div
              aria-hidden="true"
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: color + '30',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 26,
                flexShrink: 0,
              }}
            >
              {emoji}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 17, color: '#1e293b' }}>{title}</div>
              <div style={{ fontSize: 13, color: '#64748b' }}>{desc}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Difficulty */}
      <div style={{ marginBottom: 20 }}>
        <p style={{ fontWeight: 700, fontSize: 14, color: '#374151', marginBottom: 8 }}>
          DIFFICULTY
        </p>
        <div style={{ display: 'flex', gap: 8 }}>
          {DIFFICULTIES.map(({ value, label, desc }) => (
            <button
              key={value}
              type="button"
              className="diff-btn"
              onClick={() => setSelectedDiff(value)}
              aria-pressed={selectedDiff === value}
              title={desc}
              style={{
                flex: 1,
                padding: '10px 4px',
                borderRadius: 12,
                border: '2px solid #e2e8f0',
                background: selectedDiff === value ? '#7c3aed' : '#f1f5f9',
                color: selectedDiff === value ? '#fff' : '#374151',
                fontWeight: 700,
                fontSize: 13,
                fontFamily: 'inherit',
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Go button */}
      <button
        type="button"
        onClick={handleGo}
        disabled={!selectedMode}
        style={{
          width: '100%',
          padding: '16px',
          borderRadius: 16,
          border: 'none',
          background: selectedMode
            ? 'linear-gradient(135deg, #7c3aed, #4f46e5)'
            : '#e2e8f0',
          color: selectedMode ? '#fff' : '#94a3b8',
          fontSize: 18,
          fontWeight: 800,
          fontFamily: 'inherit',
          cursor: selectedMode ? 'pointer' : 'not-allowed',
          boxShadow: selectedMode ? '0 4px 16px rgba(124,58,237,0.4)' : 'none',
          letterSpacing: 0.5,
        }}
      >
        {selectedMode ? "Let's Go! 🚀" : 'Pick a game first ↑'}
      </button>
    </div>
  )
}
