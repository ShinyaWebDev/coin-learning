'use client'

import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import CoinPiece from './CoinPiece'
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
    <div ref={ref} className="mb-4">
      <div className="mb-3 rounded-[20px] border-2 border-amber-200 bg-amber-50 px-6 py-5 text-[17px] font-semibold leading-relaxed text-slate-800">
        📖 {text}
      </div>

      {/* Visual coin reference */}
      <div className="mb-2.5 rounded-[14px] bg-slate-50 px-4 py-3">
        <p className="mb-2 text-xs font-bold text-slate-400">AVAILABLE COINS &amp; NOTES</p>
        <div className="flex flex-wrap gap-2">
          {relevantCoins.map((d) => (
            <CoinPiece key={d} denom={d} size="sm" animate={false} disabled />
          ))}
        </div>
      </div>

      {showHint && (
        <div className="rounded-[14px] border-2 border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
          💡 Hint: {hint}
        </div>
      )}
    </div>
  )
}
