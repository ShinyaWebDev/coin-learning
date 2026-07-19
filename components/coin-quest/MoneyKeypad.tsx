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

  const btnBase = `flex aspect-square min-h-16 w-full items-center justify-center rounded-2xl border-2 border-slate-200 text-2xl font-bold shadow-[0_2px_6px_rgba(0,0,0,0.07)] transition-[background,transform] duration-100 ${
    disabled ? 'cursor-not-allowed bg-slate-100 text-slate-400' : 'cursor-pointer bg-white text-slate-800'
  }`

  const KEYS = [
    ['7', '8', '9'],
    ['4', '5', '6'],
    ['1', '2', '3'],
    ['clear', '0', 'back'],
  ]

  return (
    <div className="flex flex-col gap-2.5">
      {/* Display */}
      <div
        ref={displayRef}
        className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-5 py-3.5 ${
          digits === '' ? 'border-slate-200 bg-slate-50' : 'border-primary bg-white'
        }`}
      >
        <span className="text-[13px] font-bold text-slate-400">YOUR ANSWER</span>
        <span
          role="status"
          aria-live="polite"
          aria-label={digits === '' ? 'No answer entered' : `Your answer: ${display}`}
          className={`text-[32px] font-black tracking-[-1px] ${
            digits === '' ? 'text-slate-300' : 'text-slate-800'
          }`}
        >
          {display}
        </span>
      </div>

      {/* Numpad grid */}
      <div className="grid grid-cols-3 gap-2">
        {KEYS.flat().map((key) => {
          if (key === 'clear') {
            return (
              <button
                key="clear"
                type="button"
                onClick={pressClear}
                disabled={disabled}
                aria-label="Clear answer"
                className={`${btnBase} text-lg ${disabled ? '' : 'bg-yellow-100! text-amber-800!'}`}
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
                className={`${btnBase} text-[22px] ${disabled ? '' : 'bg-red-100! text-red-700!'}`}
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
              className={btnBase}
            >
              {key}
            </button>
          )
        })}
      </div>

      <p className="m-0 text-center text-xs text-slate-400">
        Tap digits — they fill in from the right&nbsp;&nbsp;·&nbsp;&nbsp;e.g. 1 → 5 → 0 ={' '}
        <strong>$1.50</strong>
      </p>
    </div>
  )
}
