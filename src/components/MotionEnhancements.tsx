import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

const revealGroups = [
  '.hero-copy > *',
  '.hero-image-frame',
  '.hero-bottom > *',
  '.hero-terminal-dock',
  '.section-heading',
  '.intro-grid > *',
  '.focus-heading',
  '.focus-loop',
  '.drift-card',
  '.swap-card',
  '.recognition-card',
  '.home-bottom > *',
  '.page-hero > *',
  '.about-grid > *',
  '.about-copy > *',
  '.principle',
  '.skill-card',
  '.experience-row',
  '.asset-prompt',
  '.detail-layout > *',
  '.detail-main > *',
  '.detail-aside > *',
  '.project-cover',
  '.project-meta > *',
  '.detail-section > *',
  '.credential-card',
  '.achievement-row',
  '.event-row',
  '.education-card',
  '.contact-aside > *',
  '.contact-form > .eyebrow',
  '.contact-form label',
  '.contact-form button',
  '.contact-form .form-note',
  '.admin-notice',
  '.setup-grid > *',
  '.asset-guide > *',
  '.asset-guide-row',
  '.site-footer > *',
]

const magneticSelector = '.button, .card-nav__cta, .card-nav__menu, .text-link, .contact-link, .social-links a, .footer-links a, .back-link'
const tiltSelector = '.hero-image-frame, .about-image .halftone-reveal, .project-cover, .credential-card'

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export default function MotionEnhancements({ routeKey }: { routeKey: string }) {
  const cursorRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const [progress, setProgress] = useState(0)
  const [loaderVisible, setLoaderVisible] = useState(() =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  useEffect(() => {
    if (reduceMotion) return

    let startedAt: number | undefined
    let frameId = 0
    let finishTimer: number | undefined

    const updateProgress = (now: number) => {
      startedAt ??= now
      const progressRatio = Math.min((now - startedAt) / 850, 1)
      const easedProgress = 1 - Math.pow(1 - progressRatio, 2.2)
      setProgress(Math.round(easedProgress * 100))

      if (progressRatio < 1) {
        frameId = window.requestAnimationFrame(updateProgress)
      } else {
        finishTimer = window.setTimeout(() => setLoaderVisible(false), 160)
      }
    }

    frameId = window.requestAnimationFrame(updateProgress)
    return () => {
      window.cancelAnimationFrame(frameId)
      if (finishTimer !== undefined) window.clearTimeout(finishTimer)
    }
  }, [reduceMotion])

  useEffect(() => {
    if (reduceMotion) return

    const targets = new Set<HTMLElement>()
    revealGroups.forEach((selector) => {
      document.querySelectorAll<HTMLElement>(selector).forEach((element, index) => {
        if (targets.has(element)) return
        targets.add(element)
        element.classList.add('motion-reveal')
        element.style.setProperty('--motion-reveal-delay', `${Math.min(index, 4) * 65}ms`)
      })
    })

    if (!targets.size) return
    if (!('IntersectionObserver' in window)) {
      targets.forEach((element) => element.classList.add('motion-reveal--visible'))
      return () => targets.forEach((element) => {
        element.classList.remove('motion-reveal', 'motion-reveal--visible')
        element.style.removeProperty('--motion-reveal-delay')
      })
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('motion-reveal--visible', entry.isIntersecting)
      })
    }, { threshold: 0.01 })

    targets.forEach((element) => observer.observe(element))
    return () => {
      observer.disconnect()
      targets.forEach((element) => {
        element.classList.remove('motion-reveal', 'motion-reveal--visible')
        element.style.removeProperty('--motion-reveal-delay')
      })
    }
  }, [routeKey, reduceMotion])

  useEffect(() => {
    if (typeof window.matchMedia !== 'function' || !window.matchMedia('(pointer: fine)').matches) return
    const cursor = cursorRef.current
    if (!cursor) return

    const root = document.documentElement
    root.classList.add('motion-cursor-enabled')
    let magneticElement: HTMLElement | null = null
    let tiltElement: HTMLElement | null = null

    const clearMagnetic = () => {
      if (!magneticElement) return
      magneticElement.classList.remove('motion-magnetic')
      magneticElement.style.removeProperty('--motion-magnetic-x')
      magneticElement.style.removeProperty('--motion-magnetic-y')
      magneticElement = null
    }

    const clearTilt = () => {
      if (!tiltElement) return
      tiltElement.classList.remove('motion-tilt')
      tiltElement.style.removeProperty('--motion-tilt-x')
      tiltElement.style.removeProperty('--motion-tilt-y')
      tiltElement = null
    }

    const handlePointerMove = (event: PointerEvent) => {
      cursor.style.setProperty('--cursor-x', `${event.clientX}px`)
      cursor.style.setProperty('--cursor-y', `${event.clientY}px`)
      cursor.setAttribute('data-visible', '')

      const target = event.target instanceof Element ? event.target : null
      const nextMagnetic = target?.closest<HTMLElement>(magneticSelector) ?? null
      if (nextMagnetic !== magneticElement) {
        clearMagnetic()
        magneticElement = nextMagnetic
        magneticElement?.classList.add('motion-magnetic')
      }
      if (magneticElement) {
        const bounds = magneticElement.getBoundingClientRect()
        const offsetX = (event.clientX - bounds.left - bounds.width / 2) * 0.12
        const offsetY = (event.clientY - bounds.top - bounds.height / 2) * 0.12
        magneticElement.style.setProperty('--motion-magnetic-x', `${clamp(offsetX, -7, 7)}px`)
        magneticElement.style.setProperty('--motion-magnetic-y', `${clamp(offsetY, -7, 7)}px`)
      }

      const nextTilt = target?.closest<HTMLElement>(tiltSelector) ?? null
      if (nextTilt !== tiltElement) {
        clearTilt()
        tiltElement = nextTilt
        tiltElement?.classList.add('motion-tilt')
      }
      if (tiltElement) {
        const bounds = tiltElement.getBoundingClientRect()
        const normalizedX = (event.clientX - bounds.left) / bounds.width - 0.5
        const normalizedY = (event.clientY - bounds.top) / bounds.height - 0.5
        tiltElement.style.setProperty('--motion-tilt-x', `${clamp(-normalizedY * 5, -4, 4)}deg`)
        tiltElement.style.setProperty('--motion-tilt-y', `${clamp(normalizedX * 5, -4, 4)}deg`)
      }
    }

    const handlePointerOver = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest('a, button, input, textarea, select, [role="button"]')) {
        cursor.setAttribute('data-interactive', '')
      } else {
        cursor.removeAttribute('data-interactive')
      }
    }
    const handlePointerDown = () => cursor.setAttribute('data-pressed', '')
    const handlePointerUp = () => cursor.removeAttribute('data-pressed')
    const handlePointerOut = (event: PointerEvent) => {
      if (event.relatedTarget !== null) return
      cursor.removeAttribute('data-visible')
      cursor.removeAttribute('data-interactive')
      clearMagnetic()
      clearTilt()
    }
    const handleBlur = () => {
      cursor.removeAttribute('data-visible')
      cursor.removeAttribute('data-interactive')
      clearMagnetic()
      clearTilt()
    }

    document.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('pointerover', handlePointerOver, { passive: true })
    document.addEventListener('pointerdown', handlePointerDown, { passive: true })
    window.addEventListener('pointerup', handlePointerUp, { passive: true })
    window.addEventListener('pointerout', handlePointerOut, { passive: true })
    window.addEventListener('blur', handleBlur)

    return () => {
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerover', handlePointerOver)
      document.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointerout', handlePointerOut)
      window.removeEventListener('blur', handleBlur)
      clearMagnetic()
      clearTilt()
      root.classList.remove('motion-cursor-enabled')
    }
  }, [])

  return (
    <>
      <AnimatePresence initial={false}>
        {loaderVisible && !reduceMotion && (
          <motion.div
            className="cinematic-loader"
            aria-hidden="true"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
          >
            <span className="cinematic-loader__scan" />
            <div className="cinematic-loader__panel">
              <span className="cinematic-loader__eyebrow">PORTFOLIO / INITIALIZING</span>
              <strong className="cinematic-loader__mark" data-text="AKASH M">AKASH M</strong>
              <div className="cinematic-loader__status">
                <span>CYBERSECURITY PORTFOLIO</span>
                <span>{String(progress).padStart(3, '0')}%</span>
              </div>
              <div className="cinematic-loader__track"><span style={{ width: `${progress}%` }} /></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="motion-cursor" ref={cursorRef} aria-hidden="true">
        <span className="motion-cursor__glow" />
        <span className="motion-cursor__ring" />
        <span className="motion-cursor__dot" />
      </div>
    </>
  )
}
