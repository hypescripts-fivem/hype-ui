
export interface Point { x: number; y: number }

export function inArc(angle: number, start: number, size: number): boolean {
  return angle >= start && angle <= start + size
}

export function spreadPoints(n: number, w: number, h: number, minGap: number, margin = 24, rand = Math.random): Point[] {
  let gap = minGap
  for (;;) {
    const points: Point[] = []
    for (let tries = 0; tries < 2000 && points.length < n; tries++) {
      const p = { x: margin + rand() * (w - 2 * margin), y: margin + rand() * (h - 2 * margin) }
      if (points.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > gap)) points.push(p)
    }
    if (points.length >= n) return points
    gap *= 0.9
  }
}

export function toggleLights(grid: number[], size: number, index: number): number[] {
  const out = [...grid]
  const row = Math.floor(index / size)
  const col = index % size
  for (const [dr, dc] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const r = row + dr
    const c = col + dc
    if (r >= 0 && r < size && c >= 0 && c < size) out[r * size + c] ^= 1
  }
  return out
}

export function scrambleLights(size: number, presses: number, rand = Math.random): number[] {
  const cells = size * size
  const count = Math.min(presses, cells)
  for (;;) {
    const used = new Set<number>()
    while (used.size < count) used.add(Math.min(cells - 1, Math.floor(rand() * cells)))
    const grid = [...used].reduce((g, i) => toggleLights(g, size, i), Array<number>(cells).fill(0))
    if (grid.some(Boolean)) return grid
  }
}

export type Edge = [number, number]

export function untangleEdges(n: number, rand = Math.random): Edge[] {
  const edges: Edge[] = []
  for (let i = 0; i < n; i++) edges.push([i, (i + 1) % n])
  for (let i = 2; i < n - 1; i++) if (rand() < 0.7) edges.push([0, i])
  return edges
}

const side = (p: Point, q: Point, r: Point) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x))

const within = (p: Point, q: Point, r: Point) =>
  r.x >= Math.min(p.x, q.x) && r.x <= Math.max(p.x, q.x) && r.y >= Math.min(p.y, q.y) && r.y <= Math.max(p.y, q.y)

function segmentsMeet(a: Point, b: Point, c: Point, d: Point): boolean {
  const o1 = side(a, b, c)
  const o2 = side(a, b, d)
  const o3 = side(c, d, a)
  const o4 = side(c, d, b)
  if (o1 !== o2 && o3 !== o4) return true
  return (o1 === 0 && within(a, b, c)) || (o2 === 0 && within(a, b, d)) || (o3 === 0 && within(c, d, a)) || (o4 === 0 && within(c, d, b))
}

export function crossingEdges(points: Point[], edges: Edge[]): Set<number> {
  const out = new Set<number>()
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const [a, b] = edges[i]
      const [c, d] = edges[j]
      if (a === c || a === d || b === c || b === d) continue
      if (segmentsMeet(points[a], points[b], points[c], points[d])) {
        out.add(i)
        out.add(j)
      }
    }
  }
  return out
}

export function makeUntangle(n: number, w: number, h: number, rand = Math.random): { points: Point[]; edges: Edge[] } {
  const edges = untangleEdges(n, rand)
  const place = () => spreadPoints(n, w, h, 40, 30, rand)
  let points = place()
  for (let tries = 0; tries < 1000 && crossingEdges(points, edges).size === 0; tries++) points = place()
  return { points, edges }
}

export function toField(clientX: number, clientY: number, rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>, w: number, h: number, r = 10): Point {
  const x = ((clientX - rect.left) * w) / (rect.width || w)
  const y = ((clientY - rect.top) * h) / (rect.height || h)
  return { x: Math.min(w - r, Math.max(r, x)), y: Math.min(h - r, Math.max(r, y)) }
}

export function scoreGuess(guess: string, answer: string): ('g' | 'y' | 'x')[] {
  const left: (string | null)[] = answer.split('')
  const out: ('g' | 'y' | 'x')[] = Array(guess.length).fill('x')
  for (let i = 0; i < guess.length; i++) {
    if (guess[i] === answer[i]) { out[i] = 'g'; left[i] = null }
  }
  for (let i = 0; i < guess.length; i++) {
    if (out[i] === 'g') continue
    const j = left.indexOf(guess[i])
    if (j >= 0) { out[i] = 'y'; left[j] = null }
  }
  return out
}
