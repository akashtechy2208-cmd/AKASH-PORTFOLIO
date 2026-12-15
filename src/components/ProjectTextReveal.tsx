import { useEffect, useRef } from 'react'

function splitIntoLines(text: string, maxLength = 24) {
  const lines: string[] = []
  let line = ''

  for (const word of text.trim().split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (line && next.length > maxLength) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }

  if (line) lines.push(line)
  return lines
}

export default function ProjectTextReveal({ text }: { text: string }) {
  const rootRef = useRef<HTMLHeadingElement>(null)
  const cylinderRef = useRef<HTMLSpanElement>(null)
  const lines = splitIntoLines(text)

  useEffect(() => {
    const root = rootRef.current
    const cylinder = cylinderRef.current
    if (!root || !cylinder) return undefined

    let frame = 0

    const update = () => {
      frame = 0
      const top = root.getBoundingClientRect().top
      const start = window.innerHeight * 0.85
      const end = window.innerHeight * 0.45
      const progress = Math.min(1, Math.max(0, (start - top) / (start - end)))
      cylinder.style.transform = `rotateX(${-72 * (1 - progress)}deg)`
      cylinder.style.opacity = `${0.35 + progress * 0.65}`
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  const center = (lines.length - 1) / 2

  return (
    <h3 ref={rootRef} className="project-text-reveal" aria-label={text}>
      <span ref={cylinderRef} className="project-text-reveal__cylinder" aria-hidden="true">
        {lines.map((line, index) => (
          <span
            className="project-text-reveal__line"
            key={`${index}-${line}`}
            style={{ transform: `rotateX(${(index - center) * 16}deg) translateZ(10px)` }}
          >
            {line}
          </span>
        ))}
      </span>
    </h3>
  )
}
