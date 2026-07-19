'use client'

import { useState, useCallback } from 'react'
import CoinTray from './CoinTray'
import TargetDisplay from './TargetDisplay'
import FeedbackAnimation from './FeedbackAnimation'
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

  const handleAdd = useCallback((denom: Denomination) => {
    if (checked) return
    setSelectedCoins((prev) => [
      ...prev,
      { id: `coin-${++instanceCounter}`, denom },
    ])
  }, [checked])

  const handleRemove = useCallback((id: string) => {
    if (checked) return
    setSelectedCoins((prev) => prev.filter((c) => c.id !== id))
  }, [checked])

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

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '0 16px' }}>
      <TargetDisplay targetCents={targetCents} label="Make this amount:" />

      {showAnswer && (
        <div
          style={{
            background: '#eff6ff',
            border: '2px solid #bfdbfe',
            borderRadius: 14,
            padding: '12px 16px',
            marginBottom: 14,
            fontSize: 14,
            fontWeight: 600,
            color: '#1d4ed8',
            textAlign: 'center',
          }}
        >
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

      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <button
          onClick={() => {
            setSelectedCoins([])
            setChecked(false)
          }}
          style={{
            flex: 1,
            padding: '14px',
            borderRadius: 14,
            border: '2px solid #e2e8f0',
            background: '#f8fafc',
            fontWeight: 700,
            fontSize: 15,
            cursor: 'pointer',
            color: '#64748b',
          }}
        >
          🗑️ Clear
        </button>
        <button
          onClick={handleCheck}
          disabled={selectedCoins.length === 0 || checked}
          style={{
            flex: 2,
            padding: '14px',
            borderRadius: 14,
            border: 'none',
            background:
              selectedCoins.length === 0 || checked
                ? '#e2e8f0'
                : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
            color: selectedCoins.length === 0 || checked ? '#94a3b8' : '#fff',
            fontWeight: 800,
            fontSize: 16,
            cursor: selectedCoins.length === 0 || checked ? 'not-allowed' : 'pointer',
            boxShadow:
              selectedCoins.length === 0 || checked
                ? 'none'
                : '0 4px 14px rgba(124,58,237,0.35)',
          }}
        >
          ✅ Check Answer
        </button>
        <button
          onClick={nextQuestion}
          style={{
            flex: 1,
            padding: '14px',
            borderRadius: 14,
            border: '2px solid #e2e8f0',
            background: '#f8fafc',
            fontWeight: 700,
            fontSize: 15,
            cursor: 'pointer',
            color: '#64748b',
          }}
        >
          ⏭️ Skip
        </button>
      </div>

      <FeedbackAnimation
        type={feedback}
        message={feedbackMsg}
        onDone={handleFeedbackDone}
      />
    </div>
  )
}
