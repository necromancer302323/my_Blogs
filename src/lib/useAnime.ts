import { animate, stagger } from 'animejs'
import { useEffect, type DependencyList, type RefObject } from 'react'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Fades + lifts the children matching `selector` inside `ref`, staggered. */
export function useStaggerIn(
  ref: RefObject<HTMLElement | null>,
  selector = '[data-animate]',
  deps: DependencyList = [],
) {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const targets = root.querySelectorAll<HTMLElement>(selector)
    if (!targets.length || reducedMotion()) return
    const anim = animate(targets, {
      opacity: [0, 1],
      translateY: [12, 0],
      duration: 600,
      delay: stagger(70),
      ease: 'outCubic',
    })
    return () => {
      anim.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
