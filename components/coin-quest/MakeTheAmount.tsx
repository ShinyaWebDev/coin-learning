'use client'

import { useState, useCallback } from 'react'
import CoinTray from './CoinTray'
import TargetDisplay from './TargetDisplay'
import FeedbackAnimation from '@/components/shared/FeedbackAnimation'
import { EASY_DENOMS, ALL_DENOMS, formatCents, DENOM_MAP } from './constants'
import { generateTarget, makeChangeBreakdown, type DenomStats } from './generators'
import type { Denomination, Difficulty, CoinInstance } from './types'

interface Props {
  difficulty: Difficulty
  onCorrect: (denoms?: Denomination[]) => void
  onWrong: (denoms?: Denomination[]) => void
  denomStats?: DenomStats
}

let instanceCounter = 0

export default function MakeTheAmount({ difficulty, onCorrect, onWrong, denomStats }: Props) {
  const [targetCents, setTargetCents] = useState(() => generateTarget(difficulty, denomStats))
  const [selectedCoins, setSelectedCoins] = useState<CoinInstance[]>([])
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [feedbackMsg, setFeedbackMsg] = useState('')
  const [checked, setChecked] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)

  const runningTotal = selectedCoins.reduce((sum, c) => sum + c.denom, 0)
  const availableDenoms = difficulty === 'easy' ? EASY_DENOMS : ALL_DENOMS

  const handleAdd = useCallback(
    (denom: Denomination) => {
      if (checked) return
      setSelectedCoins((prev) => [...prev, { id: `coin-${++instanceCounter}`, denom }])
    },
    [checked]
  )

  const handleRemove = useCallback(
    (id: string) => {
      if (checked) return
      setSelectedCoins((prev) => prev.filter((c) => c.id !== id))
    },
    [checked]
  )

  function handleCheck() {
    if (checked) return
    setChecked(true)
    if (runningTotal === targetCents) {
      setFeedbackMsg('Spot on! 🎊')
      setFeedback('correct')
    } else {
      const diff = runningTotal - targetCents
      const hint =
        diff > 0
          ? `You're ${formatCents(diff)} over. Remove some coins!`
          : `You need ${formatCents(Math.abs(diff))} more.`
      setFeedbackMsg(hint)
      setFeedback('wrong')
    }
  }

  function handleFeedbackDone() {
    setFeedback(null)
    const usedDenoms = selectedCoins.map((c) => c.denom)
    if (runningTotal === targetCents) {
      onCorrect(usedDenoms)
      nextQuestion()
    } else {
      onWrong(usedDenoms)
      setChecked(false)
      setShowAnswer(true)
    }
  }

  function nextQuestion() {
    setSelectedCoins([])
    setTargetCents(generateTarget(difficulty, denomStats))
    setChecked(false)
    setShowAnswer(false)
  }

  const secondaryBtn =
    'flex-1 cursor-pointer rounded-[14px] border-2 border-slate-200 bg-slate-50 p-3.5 text-[15px] font-bold text-slate-500'

  return (
    <div className="mx-auto max-w-130 px-4">
      <TargetDisplay targetCents={targetCents} label="Make this amount:" />

      {showAnswer && (
        <div className="mb-3.5 rounded-[14px] border-2 border-blue-200 bg-blue-50 px-4 py-3 text-center text-sm font-semibold text-blue-700">
          💡 One way to make {formatCents(targetCents)}:{' '}
          <strong>
            {makeChangeBreakdown(targetCents, availableDenoms)
              .map((d) => DENOM_MAP.get(d)?.label)
              .join(' + ')}
          </strong>
        </div>
      )}

      <CoinTray
        availableDenoms={availableDenoms}
        selectedCoins={selectedCoins}
        onAdd={handleAdd}
        onRemove={handleRemove}
        runningTotal={runningTotal}
        targetCents={targetCents}
      />

      <div className="mt-4 flex gap-2.5">
        <button
          type="button"
          onClick={() => {
            setSelectedCoins([])
            setChecked(false)
          }}
          className={secondaryBtn}
        >
          🗑️ Clear
        </button>
        <button
          type="button"
          onClick={handleCheck}
          disabled={selectedCoins.length === 0 || checked}
          className={`flex-2 rounded-[14px] border-none p-3.5 text-base font-extrabold ${
            selectedCoins.length === 0 || checked
              ? 'cursor-not-allowed bg-slate-200 text-slate-400'
              : 'cursor-pointer bg-linear-to-br from-primary to-primary-deep text-white shadow-cta'
          }`}
        >
          ✅ Check Answer
        </button>
        <button type="button" onClick={nextQuestion} className={secondaryBtn}>
          ⏭️ Skip
        </button>
      </div>

      <FeedbackAnimation type={feedback} message={feedbackMsg} onDone={handleFeedbackDone} />
    </div>
  )
}
