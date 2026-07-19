'use client'

import { useState, useCallback } from 'react'
import CoinTray from './CoinTray'
import TargetDisplay from './TargetDisplay'
import FeedbackAnimation from './FeedbackAnimation'
import {
  EASY_DENOMS,
  ALL_DENOMS,
  roundToNearest5,
  formatCents,
} from './constants'
import type { Denomination, Difficulty, CoinInstance } from './types'

interface Props {
  difficulty: Difficulty
  onCorrect: (denoms?: Denomination[]) => void
  onWrong: (denoms?: Denomination[]) => void
}

function generateTarget(difficulty: Difficulty): number {
  if (difficulty === 'easy') {
    const denoms: Denomination[] = [5, 10, 20, 50, 100, 200]
    const count = 2 + Math.floor(Math.random() * 3)
    let total = 0
    for (let i = 0; i < count; i++) {
      total += denoms[Math.floor(Math.random() * denoms.length)]
    }
    return Math.min(total, 500)
  }
  if (difficulty === 'medium') {
    return roundToNearest5(50 + Math.floor(Math.random() * 451))
  }
  return roundToNearest5(100 + Math.floor(Math.random() * 4901))
}

let instanceCounter = 0

export default function MakeTheAmount({ difficulty, onCorrect, onWrong }: Props) {
  const [targetCents, setTargetCents] = useState(() => generateTarget(difficulty))
  const [selectedCoins, setSelectedCoins] = useState<CoinInstance[]>([])
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [feedbackMsg, setFeedbackMsg] = useState('')
  const [checked, setChecked] = useState(false)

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
    }
  }

  function nextQuestion() {
    setSelectedCoins([])
    setTargetCents(generateTarget(difficulty))
    setChecked(false)
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '0 16px' }}>
      <TargetDisplay targetCents={targetCents} label="Make this amount:" />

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
