'use client'

import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { formatCents } from './constants'

interface Props {
  onValue: (cents: number) => void
  disabled?: boolean
  resetSignal?: number
}

const MAX_DIGITS = 5 // up to $999.99

export default function MoneyKeypad({ onValue, disabled = false, resetSignal }: Props) {
  const [digits, setDigits] = useState('')
  const [prevResetSignal, setPrevResetSignal] = useState(resetSignal)
  const displayRef = useRef<HTMLDivElement>(null)

  // Reset when the parent bumps resetSignal — adjust-state-during-render
  // pattern, so no effect and no extra committed render with stale digits.
  if (resetSignal !== prevResetSignal) {
    setPrevResetSignal(resetSignal)
    setDigits('')
  }

  const cents = digits === '' ? 0 : parseInt(digits, 10)

  useEffect(() => {
    onValue(cents)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify parent only when the value changes
  }, [cents])

  function pulse() {
    if (!displayRef.current) return
    gsap.fromTo(displayRef.current, { scale: 1.08 }, { scale: 1, duration: 0.18, ease: 'back.out(2)' })
  }

  function pressDigit(d: string) {
    if (disabled) return
    setDigits((prev) => {
      if (prev.length >= MAX_DIGITS) return prev
      const next = prev === '' && d === '0' ? '' : prev + d
      return next
    })
    pulse()
  }

  function pressBackspace() {
    if (disabled) return
    setDigits((prev) => prev.slice(0, -1))
    pulse()
  }

  function pressClear() {
    if (disabled) return
    setDigits('')
    pulse()
  }

  const display = digits === '' ? '—' : formatCents(cents)

  const btnBase: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    border: '2px solid #e2e8f0',
    fontSize: 24,
    fontWeight: 700,
    fontFamily: 'inherit',
    cursor: disabled ? 'not-allowed' : 'pointer',
    userSelect: 'none',
    background: disabled ? '#f1f5f9' : '#fff',
    color: disabled ? '#94a3b8' : '#1e293b',
    boxShadow: '0 2px 6px rgba(0,0,0,0.07)',
    transition: 'background 0.1s, transform 0.08s',
    aspectRatio: '1',
    width: '100%',
    minHeight: 64,
  }

  const KEYS = [
    ['7', '8', '9'],
    ['4', '5', '6'],
    ['1', '2', '3'],
    ['clear', '0', 'back'],
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Display */}
      <div
        ref={displayRef}
        style={{
          background: digits === '' ? '#f8fafc' : '#fff',
          border: '2px solid ' + (digits === '' ? '#e2e8f0' : '#7c3aed'),
          borderRadius: 16,
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 700, color: '#94a3b8' }}>YOUR ANSWER</span>
        <span
          role="status"
          aria-live="polite"
          aria-label={digits === '' ? 'No answer entered' : `Your answer: ${display}`}
          style={{
            fontSize: 32,
            fontWeight: 900,
            color: digits === '' ? '#cbd5e1' : '#1e293b',
            letterSpacing: -1,
          }}
        >
          {display}
        </span>
      </div>

      {/* Numpad grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {KEYS.flat().map((key) => {
          if (key === 'clear') {
            return (
              <button
                key="clear"
                type="button"
                onClick={pressClear}
                disabled={disabled}
                aria-label="Clear answer"
                style={{ ...btnBase, background: disabled ? '#f1f5f9' : '#fef9c3', color: '#92400e', fontSize: 18 }}
              >
                CLR
              </button>
            )
          }
          if (key === 'back') {
            return (
              <button
                key="back"
                type="button"
                onClick={pressBackspace}
                disabled={disabled}
                aria-label="Delete last digit"
                style={{ ...btnBase, background: disabled ? '#f1f5f9' : '#fee2e2', color: '#b91c1c', fontSize: 22 }}
              >
                ⌫
              </button>
            )
          }
          return (
            <button
              key={key}
              type="button"
              onClick={() => pressDigit(key)}
              disabled={disabled}
              style={btnBase}
            >
              {key}
            </button>
          )
        })}
      </div>

      <p style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center', margin: 0 }}>
        Tap digits — they fill in from the right&nbsp;&nbsp;·&nbsp;&nbsp;e.g. 1 → 5 → 0 = <strong>$1.50</strong>
      </p>
    </div>
  )
}
