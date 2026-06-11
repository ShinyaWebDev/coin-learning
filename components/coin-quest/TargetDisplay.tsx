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
      style={{
        textAlign: 'center',
        background: 'linear-gradient(135deg, #7c3aed15, #4f46e515)',
        border: '2px solid #7c3aed40',
        borderRadius: 20,
        padding: '20px 24px',
        marginBottom: 16,
      }}
    >
      <p style={{ fontSize: 13, fontWeight: 700, color: '#7c3aed', letterSpacing: 1, marginBottom: 8 }}>
        {label.toUpperCase()}
      </p>
      <div style={{ fontSize: 48, fontWeight: 900, color: '#1e293b', lineHeight: 1 }}>
        {formatCents(targetCents)}
      </div>
    </div>
  )
}
