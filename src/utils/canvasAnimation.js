// From the LLLab platform (shared/frontend/canvasAnimation.mjs), so both sites pace their canvases alike.
// Decorative canvases share a bounded playback policy. Draw receives elapsed
// time in 60 Hz frame units, preserving the original artwork's motion speed.
export function createCanvasAnimation({ getCanvas, resize, draw, fps = 30 }) {
  // A getter can change the target rate without restarting the animation clock.
  const frameInterval = () => 1000 / (typeof fps === 'function' ? fps() : fps)
  let canvas = null
  let observer = null
  let sizeObserver = null
  let motionQuery = null
  let visible = false
  let timer = null
  let frame = null
  let lastTime = null
  let nextTime = null

  const cancel = () => {
    clearTimeout(timer)
    if (frame !== null) cancelAnimationFrame(frame)
    timer = frame = null
    lastTime = nextTime = null
  }

  const canPlay = () => canvas && visible && !document.hidden && !motionQuery.matches

  const schedule = () => {
    // Full-rate animation follows display refreshes. Lower rates sleep until
    // just before their deadline, leaving a little time to request a paint.
    const delay = nextTime - performance.now()
    if (frameInterval() <= 1000 / 60 || delay <= 4) {
      frame = requestAnimationFrame(tick)
      return
    }
    timer = setTimeout(() => {
      timer = null
      frame = requestAnimationFrame(tick)
    }, Math.max(0, delay - 4))
  }

  const tick = (now) => {
    frame = null
    if (!canPlay()) return
    // Keep 60 FPS bounded on displays with faster refresh rates, and avoid
    // accumulating drift when a refresh lands slightly after its deadline.
    if (now + 0.5 < nextTime) {
      schedule()
      return
    }
    // A stalled or resumed tab must not jump ahead by seconds of animation.
    draw(Math.min(now - lastTime, 100) / (1000 / 60))
    lastTime = now
    const interval = frameInterval()
    nextTime += interval
    if (nextTime < now) nextTime = now + interval
    schedule()
  }

  const sync = () => {
    if (!canPlay()) {
      cancel()
    } else if (timer === null && frame === null) {
      lastTime = performance.now()
      nextTime = lastTime + frameInterval()
      schedule()
    }
  }

  const redraw = () => {
    resize()
    draw(0)
  }

  const start = () => {
    const target = getCanvas()
    // Async content may finish after Vue has cached or unmounted its page.
    if (canvas || !target?.isConnected) return
    canvas = target
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    redraw()
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0
      sync()
    })
    observer.observe(canvas)
    sizeObserver = new ResizeObserver(redraw)
    sizeObserver.observe(canvas)
    window.addEventListener('resize', redraw)
    document.addEventListener('visibilitychange', sync)
    motionQuery.addEventListener('change', sync)
  }

  const stop = () => {
    cancel()
    observer?.disconnect()
    sizeObserver?.disconnect()
    window.removeEventListener('resize', redraw)
    document.removeEventListener('visibilitychange', sync)
    motionQuery?.removeEventListener('change', sync)
    canvas = observer = sizeObserver = motionQuery = null
    visible = false
  }

  return { start, stop }
}
