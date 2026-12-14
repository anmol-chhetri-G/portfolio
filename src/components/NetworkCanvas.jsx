import { useEffect, useRef } from 'react'

/**
 * Subtle cursor-reactive telemetry mesh rendered inside the hero backdrop.
 * Automatically pauses/skips animation under prefers-reduced-motion.
 */
export default function NetworkCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let nodes = []
    let rafId = 0
    const mouse = { x: -999, y: -999 }

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect()
      width = canvas.width = Math.max(1, Math.floor(rect.width))
      height = canvas.height = Math.max(1, Math.floor(rect.height))
      const count = Math.min(32, Math.max(14, Math.floor(width / 44)))
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        amber: i % 5 === 0,
      }))
    }

    const drawFrame = () => {
      const styles = getComputedStyle(document.documentElement)
      const nodeColor = styles.getPropertyValue('--canvas-node').trim()
      const lineColor = styles.getPropertyValue('--canvas-line').trim()
      const pulseColor = styles.getPropertyValue('--canvas-pulse').trim()

      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        if (!reducedMotion) {
          n.x += n.vx
          n.y += n.vy
          if (n.x < 0 || n.x > width) n.vx *= -1
          if (n.y < 0 || n.y > height) n.vy *= -1
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j]
          const dist = Math.hypot(n.x - m.x, n.y - m.y)
          if (dist < 145) {
            ctx.beginPath()
            ctx.moveTo(n.x, n.y)
            ctx.lineTo(m.x, m.y)
            ctx.strokeStyle = lineColor
            ctx.lineWidth = 1
            ctx.stroke()
          }
        }

        const mouseDist = Math.hypot(n.x - mouse.x, n.y - mouse.y)
        if (mouseDist < 140) {
          ctx.beginPath()
          ctx.moveTo(n.x, n.y)
          ctx.lineTo(mouse.x, mouse.y)
          ctx.strokeStyle = pulseColor
          ctx.globalAlpha = 0.28
          ctx.stroke()
          ctx.globalAlpha = 1
        }

        ctx.beginPath()
        ctx.arc(n.x, n.y, n.amber ? 2.5 : 1.7, 0, Math.PI * 2)
        ctx.fillStyle = n.amber ? pulseColor : nodeColor
        ctx.fill()
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    const parent = canvas.parentElement
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
    }
    const onLeave = () => {
      mouse.x = -999
      mouse.y = -999
    }

    window.addEventListener('resize', resize)
    parent.addEventListener('mousemove', onMove)
    parent.addEventListener('mouseleave', onLeave)

    resize()
    drawFrame()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      parent.removeEventListener('mousemove', onMove)
      parent.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="network-canvas" aria-hidden="true" />
}
