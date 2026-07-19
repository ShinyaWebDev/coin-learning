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
  sm: { coin: 52, note: { w: 80, h: 40 }, text: 'text-[11px]' },
  md: { coin: 68, note: { w: 104, h: 52 }, text: 'text-[13px]' },
  lg: { coin: 84, note: { w: 128, h: 64 }, text: 'text-[15px]' },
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

  const shapeClass = `relative flex shrink-0 select-none items-center justify-center border-[3px] p-0 font-bold shadow-piece transition-shadow ${sz.text} ${
    isNote ? 'rounded-lg' : 'rounded-full'
  } ${disabled ? 'cursor-default' : 'cursor-pointer'}`

  // Denomination visuals are data, not design — they stay inline
  const shapeStyle: React.CSSProperties = {
    background: info.color,
    borderColor: info.borderColor,
    color: info.textColor,
    width: isNote ? sz.note.w : sz.coin,
    height: isNote ? sz.note.h : sz.coin,
  }

  // Display-only pieces (scattered piles, reference rows) are images to a
  // screen reader, not dimmed buttons.
  if (disabled) {
    return (
      <div
        ref={ref as React.RefObject<HTMLDivElement>}
        className={shapeClass}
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
      className={shapeClass}
      style={shapeStyle}
      onClick={handleClick}
      aria-label={actionLabel}
      title={actionLabel}
    >
      <span aria-hidden="true">{info.label}</span>
      {removable && (
        <span
          aria-hidden="true"
          className="absolute -right-2 -top-2 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-500 text-[11px] font-bold leading-none text-white"
        >
          ×
        </span>
      )}
    </button>
  )
}
