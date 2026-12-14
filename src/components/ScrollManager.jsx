import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Handles hash/top scrolling (respecting reduced-motion) and one-shot
 * IntersectionObserver section reveals.
 */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      const target = id ? document.getElementById(id) : null
      if (target) {
        target.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash, key])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.05 },
    )
    document
      .querySelectorAll('[data-reveal]:not(.in)')
      .forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])

  return null
}
