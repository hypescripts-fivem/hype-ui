export const MAX_STEP = 50

export function startTicker(fn: (dt: number, elapsed: number) => boolean | void): () => void {
  let last = performance.now()
  let elapsed = 0
  let stopped = false

  const loop = () => {
    if (stopped) return
    const now = performance.now()
    const dt = Math.min(MAX_STEP, Math.max(0, now - last))
    last = now
    elapsed += dt
    if (fn(dt, elapsed) === false) { stopped = true; return }
    requestAnimationFrame(loop)
  }

  requestAnimationFrame(loop)
  return () => { stopped = true }
}
