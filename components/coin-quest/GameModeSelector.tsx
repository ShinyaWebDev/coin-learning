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
    <div ref={containerRef} className="mx-auto max-w-130 px-4 py-6">
      <div className="mb-6 text-center">
        <div className="text-5xl">🦘</div>
        <h1 className="mb-1 mt-2 text-[28px] font-black text-slate-800">Aussie Coin Quest</h1>
        <p className="text-[15px] text-slate-500">Learn Australian money the fun way!</p>
        {totalAnswered > 0 && (
          <div className="mt-3 inline-flex flex-wrap justify-center gap-4 rounded-xl bg-slate-100 px-5 py-2">
            <span className="font-bold text-primary">⭐ {score} pts</span>
            <span className="font-bold text-amber-500">🔥 {streak} streak</span>
            <span className="font-bold text-cyan-600">🏆 best {bestStreak}</span>
          </div>
        )}
        {totalAnswered > 0 && (
          <div className="mt-2.5">
            <div className="inline-flex flex-wrap justify-center gap-3 text-xs font-semibold text-slate-500">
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
                type="button"
                onClick={onReset}
                className="mt-2 cursor-pointer border-none bg-transparent text-xs font-semibold text-slate-400 underline"
              >
                Reset progress
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mode cards */}
      <div className="mb-5 flex flex-col gap-3">
        {MODES.map(({ mode, emoji, title, desc, color }) => (
          <button
            key={mode}
            type="button"
            className={`mode-card flex w-full cursor-pointer items-center gap-4 rounded-2xl border-2 border-slate-200 bg-white px-5 py-4 text-left shadow-card transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-card-hover ${
              selectedMode === mode ? 'outline-3 outline-solid outline-primary' : ''
            }`}
            onClick={() => setSelectedMode(mode)}
            aria-pressed={selectedMode === mode}
          >
            <div
              aria-hidden="true"
              className="flex h-13 w-13 shrink-0 items-center justify-center rounded-[14px] text-[26px]"
              style={{ background: color + '30' }}
            >
              {emoji}
            </div>
            <div>
              <div className="text-[17px] font-bold text-slate-800">{title}</div>
              <div className="text-[13px] text-slate-500">{desc}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Difficulty */}
      <div className="mb-5">
        <p className="mb-2 text-sm font-bold text-slate-700">DIFFICULTY</p>
        <div className="flex gap-2">
          {DIFFICULTIES.map(({ value, label, desc }) => (
            <button
              key={value}
              type="button"
              className={`flex-1 cursor-pointer rounded-xl border-2 border-slate-200 px-1 py-2.5 text-[13px] font-bold ${
                selectedDiff === value ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700'
              }`}
              onClick={() => setSelectedDiff(value)}
              aria-pressed={selectedDiff === value}
              title={desc}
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
        className={`w-full rounded-2xl border-none p-4 text-lg font-extrabold tracking-[0.5px] ${
          selectedMode
            ? 'cursor-pointer bg-linear-to-br from-primary to-primary-deep text-white shadow-[0_4px_16px_rgba(124,58,237,0.4)]'
            : 'cursor-not-allowed bg-slate-200 text-slate-400'
        }`}
      >
        {selectedMode ? "Let's Go! 🚀" : 'Pick a game first ↑'}
      </button>
    </div>
  )
}
