import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export default function FadeContent({
  children,
  className = '',
  style = {},
  effect = 'fade',
  duration = 0.8,
  ease = 'power2.out',
  delay = 0,
  threshold = 0.15,
  initialOpacity = 0,
  stagger = 0,
}) {
  const ref = useRef(null)

  useIsomorphicLayoutEffect(() => {
    const element = ref.current
    if (!element) return undefined

    const targets = stagger > 0 && element.children.length ? Array.from(element.children) : [element]
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    const context = gsap.context(() => {
      gsap.set(element, { visibility: 'visible' })
      if (reducedMotion) {
        gsap.set(targets, { autoAlpha: 1, clearProps: 'filter,transform' })
        return
      }

      const start = effect === 'develop'
        ? { autoAlpha: initialOpacity, filter: 'grayscale(1) contrast(0.55) brightness(1.3) blur(8px)' }
        : { autoAlpha: initialOpacity, filter: 'blur(8px)' }

      gsap.fromTo(
        targets,
        start,
        {
          autoAlpha: 1,
          filter: 'grayscale(0) contrast(1) brightness(1) blur(0px)',
          duration,
          ease,
          delay,
          stagger,
          clearProps: 'filter,transform',
          scrollTrigger: {
            trigger: element,
            start: `top ${Math.round((1 - threshold) * 100)}%`,
            once: true,
          },
        },
      )
    }, element)

    return () => context.revert()
  }, [delay, duration, ease, effect, initialOpacity, stagger, threshold])

  return (
    <div ref={ref} className={className} style={{ visibility: 'hidden', ...style }}>
      {children}
    </div>
  )
}
