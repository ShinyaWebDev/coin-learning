'use client'

import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import { formatCents } from './constants'

interface Props {
  targetCents: number
  label?: string
}

export default function TargetDisplay({ targetCents, label = 'Make this amount:' }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(
      ref.current,
      { y: -20, opacity: 0, scale: 0.9 },
      { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.5)' }
    )
  }, [targetCents])

  return (
    <div
      ref={ref}
      className="mb-4 rounded-[20px] border-2 border-primary/25 bg-linear-to-br from-primary/8 to-primary-deep/8 px-6 py-5 text-center"
    >
      <p className="mb-2 text-[13px] font-bold tracking-[1px] text-primary">{label.toUpperCase()}</p>
      <div className="text-5xl font-black leading-none text-slate-800">{formatCents(targetCents)}</div>
    </div>
  )
}
