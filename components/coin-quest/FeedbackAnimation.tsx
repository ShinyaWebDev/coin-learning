'use client'

import { useRef, useEffect } from 'react'
import gsap from 'gsap'

interface Props {
  type: 'correct' | 'wrong' | null
  message?: string
  onDone?: () => void
}

const CONFETTI_COLORS = ['#f59e0b', '#ef4444', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899']

export default function FeedbackAnimation({ type, message, onDone }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const msgRef = useRef<HTMLDivElement>(null)
  const particlesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!type || !overlayRef.current || !msgRef.current) return

    if (type === 'correct') {
      const tl = gsap.timeline({ onComplete: onDone })

      tl.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.2 }
      )
      tl.fromTo(
        msgRef.current,
        { scale: 0.4, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' },
        '<'
      )

      // Confetti burst
      if (particlesRef.current) {
        const container = particlesRef.current
        container.innerHTML = ''
        for (let i = 0; i < 28; i++) {
          const p = document.createElement('div')
          const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length]
          const size = 8 + Math.random() * 10
          p.style.cssText = `position:absolute;width:${size}px;height:${size}px;background:${color};border-radius:${Math.random() > 0.5 ? '50%' : '2px'};top:50%;left:50%;`
          container.appendChild(p)
          const angle = (i / 28) * 360 + Math.random() * 20
          const dist = 80 + Math.random() * 100
          const rad = (angle * Math.PI) / 180
          tl.fromTo(
            p,
            { x: 0, y: 0, opacity: 1, scale: 1 },
            {
              x: Math.cos(rad) * dist,
              y: Math.sin(rad) * dist,
              opacity: 0,
              scale: 0,
              duration: 0.9 + Math.random() * 0.4,
              ease: 'power2.out',
            },
            '<0.1'
          )
        }
      }

      tl.to(overlayRef.current, { opacity: 0, duration: 0.3 }, '+=0.6')
    }

    if (type === 'wrong') {
      const tl = gsap.timeline({ onComplete: onDone })
      tl.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.15 }
      )
      tl.fromTo(
        msgRef.current,
        { scale: 0.7, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.3, ease: 'power2.out' },
        '<'
      )
      // keyframe shake via repeated tweens
      tl.to(msgRef.current, { x: -10, duration: 0.06 })
        .to(msgRef.current, { x: 10, duration: 0.06 })
        .to(msgRef.current, { x: -8, duration: 0.06 })
        .to(msgRef.current, { x: 8, duration: 0.06 })
        .to(msgRef.current, { x: -4, duration: 0.06 })
        .to(msgRef.current, { x: 4, duration: 0.06 })
        .to(msgRef.current, { x: 0, duration: 0.06 })
      tl.to(overlayRef.current, { opacity: 0, duration: 0.3 }, '+=0.5')
    }
  }, [type, onDone])

  if (!type) return null

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="assertive"
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: type === 'correct' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
        zIndex: 50,
        pointerEvents: 'none',
        opacity: 0,
      }}
    >
      <div ref={particlesRef} style={{ position: 'absolute', inset: 0, overflow: 'hidden' }} />
      <div
        ref={msgRef}
        style={{
          background: type === 'correct' ? '#10b981' : '#ef4444',
          color: '#fff',
          borderRadius: 24,
          padding: '24px 40px',
          fontSize: 26,
          fontWeight: 900,
          textAlign: 'center',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          opacity: 0,
          maxWidth: 320,
        }}
      >
        {type === 'correct' ? '🎉 ' : '😅 '}
        {message || (type === 'correct' ? 'Correct! Ripper!' : 'Not quite — try again!')}
      </div>
    </div>
  )
}
