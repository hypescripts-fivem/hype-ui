const rad = (deg: number): number => (deg * Math.PI) / 180

const n = (v: number): string => String(Number(v.toFixed(3)))

const at = (r: number, deg: number): { x: number; y: number } => ({ x: r * Math.sin(rad(deg)), y: -r * Math.cos(rad(deg)) })

const pt = (r: number, deg: number): string => {
  const p = at(r, deg)
  return `${n(p.x)} ${n(p.y)}`
}

export function sliceCentre(index: number, count: number, radius: number): { x: number; y: number } {
  return at(radius, (index * 360) / Math.max(1, count))
}

export function slicePath(index: number, count: number, rOuter: number, rInner: number, gapDeg: number): string {
  const total = Math.max(1, Math.floor(count) || 1)

  if (total === 1) {
    return [
      `M ${n(rOuter)} 0 A ${n(rOuter)} ${n(rOuter)} 0 1 1 ${n(-rOuter)} 0 A ${n(rOuter)} ${n(rOuter)} 0 1 1 ${n(rOuter)} 0 Z`,
      `M ${n(rInner)} 0 A ${n(rInner)} ${n(rInner)} 0 1 0 ${n(-rInner)} 0 A ${n(rInner)} ${n(rInner)} 0 1 0 ${n(rInner)} 0 Z`,
    ].join(' ')
  }

  const span = 360 / total
  const centre = index * span
  const gap = Math.min(Math.max(0, gapDeg), span / 2)
  const a0 = centre - span / 2 + gap / 2
  const a1 = centre + span / 2 - gap / 2
  const large = a1 - a0 > 180 ? 1 : 0

  return [
    `M ${pt(rOuter, a0)}`,
    `A ${n(rOuter)} ${n(rOuter)} 0 ${large} 1 ${pt(rOuter, a1)}`,
    `L ${pt(rInner, a1)}`,
    `A ${n(rInner)} ${n(rInner)} 0 ${large} 0 ${pt(rInner, a0)}`,
    'Z',
  ].join(' ')
}

type P = { x: number; y: number }
const add = (a: P, b: P, k = 1): P => ({ x: a.x + b.x * k, y: a.y + b.y * k })
const scale = (a: P, k: number): P => ({ x: a.x * k, y: a.y * k })
const s = (p: P): string => `${n(p.x)} ${n(p.y)}`
const angleOf = (p: P): number => Math.atan2(p.x, -p.y)

export function roundedSlicePath(
  index: number, count: number, rOuter: number, rInner: number, gapPx: number, corner: number,
): string {
  const total = Math.max(1, Math.floor(count) || 1)
  if (total === 1) return slicePath(0, 1, rOuter, rInner, 0)

  const span = 360 / total
  const d = Math.max(0, gapPx) / 2
  const innerHalf = rInner > 0 ? rInner * Math.sin(rad(span / 2)) - d : 0
  const c = Math.max(0, Math.min(corner, (rOuter - rInner) / 2 - 0.5, rInner > 0 ? innerHalf * 0.9 : corner))

  const centre = index * span
  const p0 = rad(centre - span / 2)
  const p1 = rad(centre + span / 2)
  const u0: P = { x: Math.sin(p0), y: -Math.cos(p0) }
  const u1: P = { x: Math.sin(p1), y: -Math.cos(p1) }
  const n0: P = { x: Math.cos(p0), y: Math.sin(p0) }
  const n1: P = { x: -Math.cos(p1), y: -Math.sin(p1) }

  const outerCorner = (u: P, nn: P) => {
    const t = Math.sqrt(Math.max(0, (rOuter - c) ** 2 - (d + c) ** 2))
    const centreP = add(scale(u, t), nn, d + c)
    return { onLine: add(scale(u, t), nn, d), onArc: scale(centreP, rOuter / (rOuter - c)) }
  }
  const innerCorner = (u: P, nn: P) => {
    const t = Math.sqrt(Math.max(0, (rInner + c) ** 2 - (d + c) ** 2))
    const centreP = add(scale(u, t), nn, d + c)
    return { onLine: add(scale(u, t), nn, d), onArc: rInner > 0 ? scale(centreP, rInner / (rInner + c)) : add(scale(u, t), nn, d) }
  }

  const o0 = outerCorner(u0, n0)
  const o1 = outerCorner(u1, n1)
  const i0 = innerCorner(u0, n0)
  const i1 = innerCorner(u1, n1)

  const sweep = (a: P, b: P) => {
    let deg = ((angleOf(b) - angleOf(a)) * 180) / Math.PI
    while (deg < 0) deg += 360
    return deg
  }
  const largeOuter = sweep(o0.onArc, o1.onArc) > 180 ? 1 : 0
  const largeInner = sweep(i0.onArc, i1.onArc) > 180 ? 1 : 0
  const cr = n(c)

  return [
    `M ${s(i0.onLine)}`,
    `L ${s(o0.onLine)}`,
    `A ${cr} ${cr} 0 0 1 ${s(o0.onArc)}`,
    `A ${n(rOuter)} ${n(rOuter)} 0 ${largeOuter} 1 ${s(o1.onArc)}`,
    `A ${cr} ${cr} 0 0 1 ${s(o1.onLine)}`,
    `L ${s(i1.onLine)}`,
    `A ${cr} ${cr} 0 0 1 ${s(i1.onArc)}`,
    `A ${n(rInner)} ${n(rInner)} 0 ${largeInner} 0 ${s(i0.onArc)}`,
    `A ${cr} ${cr} 0 0 1 ${s(i0.onLine)}`,
    'Z',
  ].join(' ')
}
