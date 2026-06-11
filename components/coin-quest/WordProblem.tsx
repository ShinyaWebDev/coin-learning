'use client'

import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import CoinPiece from './CoinPiece'
import { DENOM_MAP, formatCents } from './constants'
import type { Denomination } from './types'

interface Props {
  text: string
  hint: string
  showHint: boolean
  relevantCoins: Denomination[]
}

export default function WordProblem({ text, hint, showHint, relevantCoins }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(ref.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' })
  }, [text])

  return (
    <div ref={ref} style={{ marginBottom: 16 }}>
      <div
        style={{
          background: '#fffbeb',
          border: '2px solid #fde68a',
          borderRadius: 20,
          padding: '20px 24px',
          fontSize: 17,
          fontWeight: 600,
          color: '#1e293b',
          lineHeight: 1.6,
          marginBottom: 12,
        }}
      >
        📖 {text}
      </div>

      {/* Visual coin reference */}
      <div
        style={{
          background: '#f8fafc',
          borderRadius: 14,
          padding: '12px 16px',
          marginBottom: 10,
        }}
      >
        <p style={{ fontSize: 12, color: '#94a3b8', fontWeight: 700, marginBottom: 8 }}>
          AVAILABLE COINS &amp; NOTES
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {relevantCoins.map((d) => (
            <CoinPiece
              key={d}
              denom={d}
              size="sm"
              animate={false}
              disabled
            />
          ))}
        </div>
      </div>

      {showHint && (
        <div
          style={{
            background: '#eff6ff',
            border: '2px solid #bfdbfe',
            borderRadius: 14,
            padding: '12px 16px',
            fontSize: 14,
            color: '#1d4ed8',
            fontWeight: 600,
          }}
        >
          💡 Hint: {hint}
        </div>
      )}
    </div>
  )
}
