'use client'

import { useState } from 'react'
import WordProblem from './WordProblem'
import FeedbackAnimation from './FeedbackAnimation'
import CoinTray from './CoinTray'
import MoneyKeypad from './MoneyKeypad'
import { WORD_PROBLEM_TEMPLATES, formatCents } from './constants'
import type { Difficulty, CoinInstance, WordProblemData, Denomination } from './types'

interface Props {
  difficulty: Difficulty
  onCorrect: () => void
  onWrong: () => void
}

let instanceCounter = 0

function generateProblem(difficulty: Difficulty): WordProblemData {
  const template = WORD_PROBLEM_TEMPLATES[
    Math.floor(Math.random() * WORD_PROBLEM_TEMPLATES.length)
  ]
  return template(difficulty)
}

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
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '0 16px' }}>
      <WordProblem
        text={problem.text}
        hint={problem.hint}
        showHint={showHint}
        relevantCoins={problem.relevantCoins as Denomination[]}
      />

      {/* Input mode toggle */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        {(['keypad', 'coins'] as InputMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setInputMode(m)}
            aria-pressed={inputMode === m}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: 12,
              border: '2px solid ' + (inputMode === m ? '#7c3aed' : '#e2e8f0'),
              background: inputMode === m ? '#7c3aed10' : '#f8fafc',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              color: inputMode === m ? '#7c3aed' : '#64748b',
            }}
          >
            {m === 'keypad' ? '🔢 Number pad' : '🪙 Build with coins'}
          </button>
        ))}
      </div>

      {inputMode === 'keypad' ? (
        <div style={{ marginBottom: 14 }}>
          <MoneyKeypad
            onValue={setKeypadCents}
            disabled={checked}
            resetSignal={resetSignal}
          />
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

      <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
        <button
          onClick={() => setShowHint(true)}
          disabled={showHint}
          style={{
            flex: 1,
            padding: '14px',
            borderRadius: 14,
            border: '2px solid #e2e8f0',
            background: '#fffbeb',
            fontWeight: 700,
            fontSize: 14,
            cursor: showHint ? 'not-allowed' : 'pointer',
            color: '#92400e',
          }}
        >
          💡 Hint
        </button>
        <button
          onClick={handleCheck}
          disabled={checked || !hasAnswer}
          style={{
            flex: 2,
            padding: '14px',
            borderRadius: 14,
            border: 'none',
            background: checked || !hasAnswer ? '#e2e8f0' : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
            color: checked || !hasAnswer ? '#94a3b8' : '#fff',
            fontWeight: 800,
            fontSize: 16,
            cursor: checked || !hasAnswer ? 'not-allowed' : 'pointer',
            boxShadow: checked || !hasAnswer ? 'none' : '0 4px 14px rgba(124,58,237,0.35)',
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
            fontSize: 14,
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
