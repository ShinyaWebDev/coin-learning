'use client'

import { useState, useRef, useEffect } from 'react'
import gsap from 'gsap'
import CoinPiece from './CoinPiece'
import FeedbackAnimation from './FeedbackAnimation'
import MoneyKeypad from './MoneyKeypad'
import { formatCents, denomName, DENOM_MAP } from './constants'
import { generatePile, groupDenoms, type DenomStats } from './generators'
import type { Denomination, Difficulty } from './types'

interface Props {
  difficulty: Difficulty
  onCorrect: (denoms?: Denomination[]) => void
  onWrong: (denoms?: Denomination[]) => void
  denomStats?: DenomStats
}

export default function CountMyCoins({ difficulty, onCorrect, onWrong, denomStats }: Props) {
  const [{ coins, total }, setPile] = useState(() => generatePile(difficulty, denomStats))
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
    const pileDenoms = coins.map((c) => c.denom)
    if (keypadCents === total) {
      onCorrect(pileDenoms)
      nextQuestion()
    } else {
      onWrong(pileDenoms)
      setChecked(false)
      setShowAnswer(true)
    }
  }

  function nextQuestion() {
    setPile(generatePile(difficulty, denomStats))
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
        role="img"
        aria-label={`A pile of ${coins.length} pieces: ${coins
          .map((c) => denomName(c.denom))
          .join(', ')}`}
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
            fontSize: 14,
            fontWeight: 600,
            color: '#1d4ed8',
          }}
        >
          <p style={{ fontWeight: 800, marginBottom: 6 }}>💡 Let&apos;s count it together:</p>
          {groupDenoms(coins.map((c) => c.denom)).map(({ denom, count, subtotal }) => (
            <div key={denom} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>
                {count} × {DENOM_MAP.get(denom)?.label}
              </span>
              <span>{formatCents(subtotal)}</span>
            </div>
          ))}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderTop: '2px solid #bfdbfe',
              marginTop: 6,
              paddingTop: 6,
              fontWeight: 800,
            }}
          >
            <span>Total</span>
            <span>{formatCents(total)}</span>
          </div>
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
