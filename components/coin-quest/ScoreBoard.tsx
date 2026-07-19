'use client'

import { useRef, useEffect } from 'react'
import gsap from 'gsap'

interface Props {
  score: number
  streak: number
  bestStreak: number
  totalAnswered: number
  onHome: () => void
}

export default function ScoreBoard({ score, streak, bestStreak, totalAnswered, onHome }: Props) {
  const streakRef = useRef<HTMLSpanElement>(null)
  const scoreRef = useRef<HTMLSpanElement>(null)
  const prevStreak = useRef(streak)
  const prevScore = useRef(score)

  useEffect(() => {
    if (streak !== prevStreak.current && streakRef.current) {
      gsap.fromTo(streakRef.current, { scale: 1.6 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1.2, 0.4)' })
      prevStreak.current = streak
    }
  }, [streak])

  useEffect(() => {
    if (score !== prevScore.current && scoreRef.current) {
      gsap.fromTo(scoreRef.current, { scale: 1.4, color: '#16a34a' }, { scale: 1, color: '#7c3aed', duration: 0.35, ease: 'back.out(1.5)' })
      prevScore.current = score
    }
  }, [score])

  const badgeEvery = 5
  const nextBadge = badgeEvery - (streak % badgeEvery)
  const showBadge = streak > 0 && streak % badgeEvery === 0

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#fff',
        borderRadius: 16,
        padding: '10px 16px',
        border: '2px solid #e2e8f0',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        marginBottom: 16,
        flexWrap: 'wrap',
        gap: 8,
      }}
    >
      <button
        onClick={onHome}
        style={{
          background: '#f1f5f9',
          border: 'none',
          borderRadius: 10,
          padding: '6px 12px',
          cursor: 'pointer',
          fontSize: 18,
          fontWeight: 700,
        }}
        title="Back to menu"
      >
        🏠
      </button>

      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', letterSpacing: 0.5 }}>SCORE</div>
          <span ref={scoreRef} style={{ fontSize: 20, fontWeight: 800, color: '#7c3aed' }}>
            ⭐ {score}
          </span>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', letterSpacing: 0.5 }}>STREAK</div>
          <span ref={streakRef} style={{ fontSize: 20, fontWeight: 800, color: '#f59e0b' }}>
            🔥 {streak}
          </span>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', letterSpacing: 0.5 }}>BEST</div>
          <span style={{ fontSize: 20, fontWeight: 800, color: '#0891b2' }}>
            🏆 {bestStreak}
          </span>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', letterSpacing: 0.5 }}>DONE</div>
          <span style={{ fontSize: 20, fontWeight: 800, color: '#64748b' }}>
            ✅ {totalAnswered}
          </span>
        </div>
      </div>

      {showBadge && (
        <div
          style={{
            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            color: '#fff',
            borderRadius: 12,
            padding: '6px 12px',
            fontWeight: 800,
            fontSize: 13,
            animation: 'none',
          }}
        >
          🏅 {streak} streak!
        </div>
      )}

      {!showBadge && streak > 0 && (
        <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>
          {nextBadge} more for badge!
        </div>
      )}
    </div>
  )
}
