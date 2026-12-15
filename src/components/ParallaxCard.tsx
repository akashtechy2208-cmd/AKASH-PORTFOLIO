import type { PointerEvent, ReactNode } from 'react'

type ParallaxCardProps = {
  children: ReactNode
  className?: string
}

export default function ParallaxCard({ children, className = '' }: ParallaxCardProps) {
  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return

    const card = event.currentTarget
    const bounds = card.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return

    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    card.style.setProperty('--parallax-rotate-x', `${-y * 4}deg`)
    card.style.setProperty('--parallax-rotate-y', `${x * 4}deg`)
  }

  function resetPointer(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.setProperty('--parallax-rotate-x', '0deg')
    event.currentTarget.style.setProperty('--parallax-rotate-y', '0deg')
  }

  return (
    <div
      className={`parallax-card ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      {children}
    </div>
  )
}
