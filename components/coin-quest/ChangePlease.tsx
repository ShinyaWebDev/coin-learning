'use client'

import { useState } from 'react'
import WordProblem from './WordProblem'
import FeedbackAnimation from '@/components/shared/FeedbackAnimation'
import CoinTray from './CoinTray'
import MoneyKeypad from './MoneyKeypad'
import { formatCents } from './constants'
import { generateProblem } from './generators'
import type { Difficulty, CoinInstance, WordProblemData, Denomination } from './types'

interface Props {
  difficulty: Difficulty
  onCorrect: () => void
  onWrong: () => void
}

let instanceCounter = 0

type InputMode = 'keypad' | 'coins'

export default function ChangePlease({ difficulty, onCorrect, onWrong }: Props) {
  const [problem, setProblem] = useState<WordProblemData>(() => generateProblem(difficulty))
  const [inputMode, setInputMode] = useState<InputMode>('keypad')
  const [keypadCents, setKeypadCents] = useState(0)
  const [selectedCoins, setSelectedCoins] = useState<CoinInstance[]>([])
  const [showHint, setShowHint] = useState(false)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [feedbackMsg, setFeedbackMsg] = useState('')
  const [checked, setChecked] = useState(false)
  const [resetSignal, setResetSignal] = useState(0)

  const runningTotal = selectedCoins.reduce((sum, c) => sum + c.denom, 0)

  function handleCheck() {
    if (checked) return
    setChecked(true)
    const answer = inputMode === 'keypad' ? keypadCents : runningTotal
    if (answer === problem.answerCents) {
      setFeedbackMsg(`Correct! The answer is ${formatCents(problem.answerCents)} 🎊`)
      setFeedback('correct')
    } else {
      setFeedbackMsg(
        `Not quite! You said ${formatCents(answer)}, but the answer is ${formatCents(problem.answerCents)}.`
      )
      setFeedback('wrong')
    }
  }

  function handleFeedbackDone() {
    const wasCorrect =
      inputMode === 'keypad'
        ? keypadCents === problem.answerCents
        : runningTotal === problem.answerCents
    setFeedback(null)
    if (wasCorrect) {
      onCorrect()
      nextQuestion()
    } else {
      onWrong()
      setChecked(false)
      setShowHint(true)
    }
  }

  function nextQuestion() {
    setProblem(generateProblem(difficulty))
    setKeypadCents(0)
    setResetSignal((n) => n + 1)
    setSelectedCoins([])
    setShowHint(false)
    setChecked(false)
  }

  const hasAnswer = inputMode === 'keypad' ? keypadCents > 0 : selectedCoins.length > 0

  return (
    <div className="mx-auto max-w-130 px-4">
      <WordProblem
        text={problem.text}
        hint={problem.hint}
        showHint={showHint}
        relevantCoins={problem.relevantCoins as Denomination[]}
      />

      {/* Input mode toggle */}
      <div className="mb-3.5 flex gap-2">
        {(['keypad', 'coins'] as InputMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setInputMode(m)}
            aria-pressed={inputMode === m}
            className={`flex-1 cursor-pointer rounded-xl border-2 p-2.5 text-sm font-bold ${
              inputMode === m
                ? 'border-primary bg-primary/6 text-primary'
                : 'border-slate-200 bg-slate-50 text-slate-500'
            }`}
          >
            {m === 'keypad' ? '🔢 Number pad' : '🪙 Build with coins'}
          </button>
        ))}
      </div>

      {inputMode === 'keypad' ? (
        <div className="mb-3.5">
          <MoneyKeypad onValue={setKeypadCents} disabled={checked} resetSignal={resetSignal} />
        </div>
      ) : (
        <CoinTray
          availableDenoms={problem.relevantCoins as Denomination[]}
          selectedCoins={selectedCoins}
          onAdd={(denom) => {
            if (checked) return
            setSelectedCoins((p) => [...p, { id: `c-${++instanceCounter}`, denom }])
          }}
          onRemove={(id) => {
            if (checked) return
            setSelectedCoins((p) => p.filter((c) => c.id !== id))
          }}
          runningTotal={runningTotal}
          targetCents={problem.answerCents}
        />
      )}

      <div className="mt-3 flex gap-2.5">
        <button
          type="button"
          onClick={() => setShowHint(true)}
          disabled={showHint}
          className={`flex-1 rounded-[14px] border-2 border-slate-200 bg-amber-50 p-3.5 text-sm font-bold text-amber-800 ${
            showHint ? 'cursor-not-allowed' : 'cursor-pointer'
          }`}
        >
          💡 Hint
        </button>
        <button
          type="button"
          onClick={handleCheck}
          disabled={checked || !hasAnswer}
          className={`flex-2 rounded-[14px] border-none p-3.5 text-base font-extrabold ${
            checked || !hasAnswer
              ? 'cursor-not-allowed bg-slate-200 text-slate-400'
              : 'cursor-pointer bg-linear-to-br from-primary to-primary-deep text-white shadow-cta'
          }`}
        >
          ✅ Check Answer
        </button>
        <button
          type="button"
          onClick={nextQuestion}
          className="flex-1 cursor-pointer rounded-[14px] border-2 border-slate-200 bg-slate-50 p-3.5 text-sm font-bold text-slate-500"
        >
          ⏭️ Skip
        </button>
      </div>

      <FeedbackAnimation type={feedback} message={feedbackMsg} onDone={handleFeedbackDone} />
    </div>
  )
}
