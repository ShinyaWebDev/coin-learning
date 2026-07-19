'use client'

import { useState, useRef, useEffect } from 'react'
import gsap from 'gsap'
import CoinPiece from './CoinPiece'
import FeedbackAnimation from '@/components/shared/FeedbackAnimation'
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
    <div className="mx-auto max-w-130 px-4">
      <div className="mb-4 rounded-[20px] border-2 border-primary/25 bg-linear-to-br from-primary/8 to-primary-deep/8 px-6 py-4 text-center">
        <p className="text-[13px] font-bold tracking-[1px] text-primary">
          COUNT ALL THE COINS &amp; NOTES BELOW
        </p>
        <p className="mt-1 text-sm text-slate-500">What is the total value?</p>
      </div>

      {/* Scattered pile */}
      <div
        ref={pileRef}
        role="img"
        aria-label={`A pile of ${coins.length} pieces: ${coins
          .map((c) => denomName(c.denom))
          .join(', ')}`}
        className="relative mb-4 w-full overflow-hidden rounded-[20px] border-2 border-slate-200 bg-slate-50 pb-[55%]"
      >
        {coins.map((coin) => (
          <div
            key={coin.id}
            className="scatter-coin absolute"
            style={{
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
        <div className="mb-3.5 rounded-[14px] border-2 border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
          <p className="mb-1.5 font-extrabold">💡 Let&apos;s count it together:</p>
          {groupDenoms(coins.map((c) => c.denom)).map(({ denom, count, subtotal }) => (
            <div key={denom} className="flex justify-between">
              <span>
                {count} × {DENOM_MAP.get(denom)?.label}
              </span>
              <span>{formatCents(subtotal)}</span>
            </div>
          ))}
          <div className="mt-1.5 flex justify-between border-t-2 border-blue-200 pt-1.5 font-extrabold">
            <span>Total</span>
            <span>{formatCents(total)}</span>
          </div>
        </div>
      )}

      <div className="mb-3">
        <MoneyKeypad onValue={setKeypadCents} disabled={checked} resetSignal={resetSignal} />
      </div>

      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={handleCheck}
          disabled={keypadCents === 0 || checked}
          className={`flex-2 rounded-[14px] border-none p-3.5 text-base font-extrabold ${
            keypadCents === 0 || checked
              ? 'cursor-not-allowed bg-slate-200 text-slate-400'
              : 'cursor-pointer bg-linear-to-br from-primary to-primary-deep text-white shadow-cta'
          }`}
        >
          ✅ Check Answer
        </button>
        <button
          type="button"
          onClick={nextQuestion}
          className="flex-1 cursor-pointer rounded-[14px] border-2 border-slate-200 bg-slate-50 p-3.5 text-[15px] font-bold text-slate-500"
        >
          ⏭️ Skip
        </button>
      </div>

      <FeedbackAnimation type={feedback} message={feedbackMsg} onDone={handleFeedbackDone} />
    </div>
  )
}
