'use client'

import { useState, useRef, useEffect } from 'react'
import gsap from 'gsap'
import CoinPiece from './CoinPiece'
import FeedbackAnimation from './FeedbackAnimation'
import MoneyKeypad from './MoneyKeypad'
import { EASY_DENOMS, ALL_DENOMS, formatCents } from './constants'
import type { Denomination, Difficulty } from './types'

interface Props {
  difficulty: Difficulty
  onCorrect: () => void
  onWrong: () => void
}

interface ScatteredCoin {
  id: string
  denom: Denomination
  x: number
  y: number
  rotation: number
}

function generatePile(difficulty: Difficulty): { coins: ScatteredCoin[]; total: number } {
  const pool = difficulty === 'easy' ? EASY_DENOMS : ALL_DENOMS
  const count =
    difficulty === 'easy'
      ? 3 + Math.floor(Math.random() * 3)
      : difficulty === 'medium'
      ? 4 + Math.floor(Math.random() * 4)
      : 5 + Math.floor(Math.random() * 5)

  const coins: ScatteredCoin[] = []
  let total = 0
  for (let i = 0; i < count; i++) {
    const denom = pool[Math.floor(Math.random() * pool.length)]
    coins.push({
      id: `sc-${i}`,
      denom,
      x: 10 + Math.random() * 80,
      y: 10 + Math.random() * 80,
      rotation: Math.random() * 40 - 20,
    })
    total += denom
  }
  return { coins, total }
}

export default function CountMyCoins({ difficulty, onCorrect, onWrong }: Props) {
  const [{ coins, total }, setPile] = useState(() => generatePile(difficulty))
  const [keypadCents, setKeypadCents] = useState(0)
  const [resetSignal, setResetSignal] = useState(0)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [feedbackMsg, setFeedbackMsg] = useState('')
  const [checked, setChecked] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)
  const pileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pileRef.current) return
    const items = pileRef.current.querySelectorAll('.scatter-coin')
    gsap.fromTo(
      items,
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.4, stagger: 0.07, ease: 'back.out(1.5)' }
    )
  }, [coins])

  function handleCheck() {
    if (checked) return
    setChecked(true)
    if (keypadCents === total) {
      setFeedbackMsg(`Correct! Total is ${formatCents(total)} 🎊`)
      setFeedback('correct')
    } else {
      setFeedbackMsg(`You said ${formatCents(keypadCents)} — the answer is ${formatCents(total)}.`)
      setFeedback('wrong')
    }
  }

  function handleFeedbackDone() {
    setFeedback(null)
    if (keypadCents === total) {
      onCorrect()
      nextQuestion()
    } else {
      onWrong()
      setChecked(false)
      setShowAnswer(true)
    }
  }

  function nextQuestion() {
    setPile(generatePile(difficulty))
    setKeypadCents(0)
    setResetSignal((n) => n + 1)
    setChecked(false)
    setShowAnswer(false)
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '0 16px' }}>
      <div
        style={{
          textAlign: 'center',
          background: 'linear-gradient(135deg, #7c3aed15, #4f46e515)',
          border: '2px solid #7c3aed40',
          borderRadius: 20,
          padding: '16px 24px',
          marginBottom: 16,
        }}
      >
        <p style={{ fontSize: 13, fontWeight: 700, color: '#7c3aed', letterSpacing: 1 }}>
          COUNT ALL THE COINS &amp; NOTES BELOW
        </p>
        <p style={{ fontSize: 14, color: '#64748b', marginTop: 4 }}>
          What is the total value?
        </p>
      </div>

      {/* Scattered pile */}
      <div
        ref={pileRef}
        style={{
          position: 'relative',
          width: '100%',
          paddingBottom: '55%',
          background: '#f8fafc',
          borderRadius: 20,
          border: '2px solid #e2e8f0',
          marginBottom: 16,
          overflow: 'hidden',
        }}
      >
        {coins.map((coin) => (
          <div
            key={coin.id}
            className="scatter-coin"
            style={{
              position: 'absolute',
              left: `${coin.x}%`,
              top: `${coin.y}%`,
              transform: `translate(-50%, -50%) rotate(${coin.rotation}deg)`,
            }}
          >
            <CoinPiece denom={coin.denom} size="md" animate={false} disabled />
          </div>
        ))}
      </div>

      {showAnswer && (
        <div
          style={{
            background: '#eff6ff',
            border: '2px solid #bfdbfe',
            borderRadius: 14,
            padding: '12px 16px',
            marginBottom: 14,
            fontSize: 15,
            fontWeight: 700,
            color: '#1d4ed8',
            textAlign: 'center',
          }}
        >
          💡 The total is {formatCents(total)}
        </div>
      )}

      <div style={{ marginBottom: 12 }}>
        <MoneyKeypad
          onValue={setKeypadCents}
          disabled={checked}
          resetSignal={resetSignal}
        />
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button
          onClick={handleCheck}
          disabled={keypadCents === 0 || checked}
          style={{
            flex: 2,
            padding: '14px',
            borderRadius: 14,
            border: 'none',
            background:
              keypadCents === 0 || checked
                ? '#e2e8f0'
                : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
            color: keypadCents === 0 || checked ? '#94a3b8' : '#fff',
            fontWeight: 800,
            fontSize: 16,
            cursor: keypadCents === 0 || checked ? 'not-allowed' : 'pointer',
            boxShadow:
              keypadCents === 0 || checked ? 'none' : '0 4px 14px rgba(124,58,237,0.35)',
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

      <FeedbackAnimation type={feedback} message={feedbackMsg} onDone={handleFeedbackDone} />
    </div>
  )
}
