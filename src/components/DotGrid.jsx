import { useEffect, useState } from 'react'

const COLUMNS = 13
const ROWS = 13

/**
 * Hero-scoped radial-faded dot field. Fades out smoothly once scrolled past
 * the hero so lower sections breathe on a clean solid background.
 */
export default function DotGrid() {
  const [faded, setFaded] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('top')
    if (!hero) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setFaded(!entry.isIntersecting)
      },
      { threshold: 0.15 },
    )

    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      className={`dot-grid${faded ? ' is-faded' : ''}`}
      style={{ '--dot-cols': COLUMNS, '--dot-rows': ROWS }}
      aria-hidden="true"
    >
      {Array.from({ length: COLUMNS * ROWS }, (_, i) => (
        <span className="dot" key={i} />
      ))}
    </div>
  )
}
