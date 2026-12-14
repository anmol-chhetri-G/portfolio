import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

const WHEEL_DAMPING = 11.5
const SETTLE_EPSILON = 0.5
const LINE_HEIGHT_PX = 36
const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
])

function clampScrollY(y) {
  const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  return Math.min(Math.max(0, y), maxY)
}

function normalizeWheelDelta(e) {
  if (e.deltaMode === 1) return e.deltaY * LINE_HEIGHT_PX
  if (e.deltaMode === 2) return e.deltaY * window.innerHeight * 0.85
  return e.deltaY
}

function hasScrollableAncestor(node, deltaY) {
  let el = node instanceof Element ? node : node?.parentElement
  while (el && el !== document.body && el !== document.documentElement) {
    const { overflowY } = getComputedStyle(el)
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
      const canUp = deltaY < 0 && el.scrollTop > 0
      const canDown = deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1
      if (canUp || canDown) return true
    }
    el = el.parentElement
  }
  return false
}

/**
 * Provides smooth inertial wheel scrolling (respecting reduced-motion and
 * nested scroll containers), hash/top anchor scrolling, and one-shot
 * IntersectionObserver section reveals.
 */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  const stopWheelRef = useRef(() => {})

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement

    let rafId = 0
    let currentY = window.scrollY
    let targetY = window.scrollY
    let lastAppliedY = window.scrollY
    let lastTime = 0

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      root.style.scrollBehavior = ''
      currentY = window.scrollY
      targetY = window.scrollY
      lastAppliedY = window.scrollY
    }

    stopWheelRef.current = stop

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const alpha = 1 - Math.exp(-WHEEL_DAMPING * dt)
      currentY += (targetY - currentY) * alpha

      if (Math.abs(targetY - currentY) <= SETTLE_EPSILON) {
        currentY = targetY
        lastAppliedY = targetY
        window.scrollTo({ top: targetY, behavior: 'instant' })
        rafId = 0
        root.style.scrollBehavior = ''
        return
      }

      lastAppliedY = currentY
      window.scrollTo({ top: currentY, behavior: 'instant' })
      rafId = window.requestAnimationFrame(step)
    }

    const onWheel = (e) => {
      if (motionQuery.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) {
        return
      }
      if (e.deltaY === 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return

      const delta = normalizeWheelDelta(e)
      if (hasScrollableAncestor(e.target, delta)) return

      e.preventDefault()
      root.style.scrollBehavior = 'auto'

      if (!rafId) {
        currentY = window.scrollY
        targetY = clampScrollY(window.scrollY + delta)
        lastTime = performance.now()
        lastAppliedY = currentY
        rafId = window.requestAnimationFrame(step)
      } else {
        targetY = clampScrollY(targetY + delta)
      }
    }

    const onScroll = () => {
      if (rafId && Math.abs(window.scrollY - lastAppliedY) > 6) {
        stop()
      }
    }

    const onKeyDown = (e) => {
      if (SCROLL_KEYS.has(e.key)) stop()
    }

    const onMotionChange = () => {
      if (motionQuery.matches) stop()
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('pointerdown', stop, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    motionQuery.addEventListener('change', onMotionChange)

    return () => {
      stop()
      stopWheelRef.current = () => {}
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('pointerdown', stop)
      window.removeEventListener('keydown', onKeyDown)
      motionQuery.removeEventListener('change', onMotionChange)
    }
  }, [])

  useEffect(() => {
    stopWheelRef.current()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }

    const id = decodeURIComponent(hash.slice(1))
    const frameId = window.requestAnimationFrame(() => {
      if (!id || id === 'top') {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })
        return
      }
      const target = document.getElementById(id)
      if (target) {
        target.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        })
      }
    })

    return () => window.cancelAnimationFrame(frameId)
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
