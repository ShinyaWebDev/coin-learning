'use client'

import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import { DENOM_MAP, denomName } from './constants'
import type { Denomination } from './types'

interface Props {
  denom: Denomination
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
  onRemove?: () => void
  animate?: boolean
  removable?: boolean
  disabled?: boolean
}

const SIZE_MAP = {
  sm: { coin: 52, note: { w: 80, h: 40 } },
  md: { coin: 68, note: { w: 104, h: 52 } },
  lg: { coin: 84, note: { w: 128, h: 64 } },
}

export default function CoinPiece({
  denom,
  size = 'md',
  onClick,
  onRemove,
  animate = true,
  removable = false,
  disabled = false,
}: Props) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!animate || !ref.current) return
    gsap.fromTo(
      ref.current,
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.7)' }
    )
  }, [animate])

  const info = DENOM_MAP.get(denom)
  if (!info) return null

  const sz = SIZE_MAP[size]
  const isNote = info.type === 'note'
  const name = denomName(denom)

  function handleClick() {
    if (disabled) return
    if (removable && onRemove && ref.current) {
      gsap.to(ref.current, {
        scale: 0,
        opacity: 0,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: onRemove,
      })
      return
    }
    if (onClick && ref.current) {
      gsap.timeline()
        .to(ref.current, { scale: 1.25, duration: 0.1, ease: 'power2.out' })
        .to(ref.current, { scale: 1, duration: 0.15, ease: 'elastic.out(1.2, 0.4)' })
      onClick()
    }
  }

  const commonStyle: React.CSSProperties = {
    background: info.color,
    border: `3px solid ${info.borderColor}`,
    color: info.textColor,
    cursor: disabled ? 'default' : 'pointer',
    userSelect: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontFamily: 'inherit',
    fontSize: size === 'sm' ? 11 : size === 'md' ? 13 : 15,
    position: 'relative',
    flexShrink: 0,
    padding: 0,
    boxShadow: '0 3px 6px rgba(0,0,0,0.25)',
    transition: 'box-shadow 0.15s',
  }

  const shapeStyle: React.CSSProperties = isNote
    ? {
        ...commonStyle,
        width: sz.note.w,
        height: sz.note.h,
        borderRadius: 8,
      }
    : {
        ...commonStyle,
        width: sz.coin,
        height: sz.coin,
        borderRadius: '50%',
      }

  // Display-only pieces (scattered piles, reference rows) are images to a
  // screen reader, not dimmed buttons.
  if (disabled) {
    return (
      <div
        ref={ref as React.RefObject<HTMLDivElement>}
        style={shapeStyle}
        role="img"
        aria-label={name}
      >
        <span aria-hidden="true">{info.label}</span>
      </div>
    )
  }

  const actionLabel = removable ? `Remove ${name} from selection` : `Add ${name}`

  return (
    <button
      type="button"
      ref={ref as React.RefObject<HTMLButtonElement>}
      style={shapeStyle}
      onClick={handleClick}
      aria-label={actionLabel}
      title={actionLabel}
    >
      <span aria-hidden="true">{info.label}</span>
      {removable && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: -8,
            right: -8,
            background: '#ef4444',
            color: '#fff',
            borderRadius: '50%',
            width: 18,
            height: 18,
            fontSize: 11,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          ×
        </span>
      )}
    </button>
  )
}
