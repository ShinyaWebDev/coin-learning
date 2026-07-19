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

  const statLabel = 'text-[11px] font-bold text-slate-400 tracking-[0.5px]'
  const statValue = 'text-xl font-extrabold'

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 shadow-card">
      <button
        type="button"
        onClick={onHome}
        className="cursor-pointer rounded-[10px] border-none bg-slate-100 px-3 py-1.5 text-lg font-bold"
        title="Back to menu"
      >
        🏠
      </button>

      <div className="flex items-center gap-4">
        <div className="text-center">
          <div className={statLabel}>SCORE</div>
          <span ref={scoreRef} className={`${statValue} text-primary`}>
            ⭐ {score}
          </span>
        </div>

        <div className="text-center">
          <div className={statLabel}>STREAK</div>
          <span ref={streakRef} className={`${statValue} text-amber-500`}>
            🔥 {streak}
          </span>
        </div>

        <div className="text-center">
          <div className={statLabel}>BEST</div>
          <span className={`${statValue} text-cyan-600`}>🏆 {bestStreak}</span>
        </div>

        <div className="text-center">
          <div className={statLabel}>DONE</div>
          <span className={`${statValue} text-slate-500`}>✅ {totalAnswered}</span>
        </div>
      </div>

      {showBadge && (
        <div className="rounded-xl bg-linear-to-br from-amber-500 to-red-500 px-3 py-1.5 text-[13px] font-extrabold text-white">
          🏅 {streak} streak!
        </div>
      )}

      {!showBadge && streak > 0 && (
        <div className="text-xs font-semibold text-slate-400">{nextBadge} more for badge!</div>
      )}
    </div>
  )
}
