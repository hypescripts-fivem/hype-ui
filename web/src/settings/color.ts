export interface Hsv { h: number; s: number; v: number }

export function normalizeHex(text: string): string | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim())
  if (!m) return null
  const h = m[1].toLowerCase()
  return '#' + (h.length === 3 ? [...h].map((c) => c + c).join('') : h)
}

const round = (n: number, places: number) => Math.round(n * 10 ** places) / 10 ** places
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

export function hexToHsv(hex: string): Hsv {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  let h = 0
  if (d) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h = (h * 60 + 360) % 360
  }
  return { h: round(h, 2), s: max ? round(d / max, 4) : 0, v: round(max, 4) }
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const hue = (Math.min(360, Math.max(0, h)) % 360) / 60
  const sat = clamp01(s)
  const val = clamp01(v)
  const f = (k: number) => {
    const x = (k + hue) % 6
    return val - val * sat * Math.max(0, Math.min(x, 4 - x, 1))
  }
  return '#' + [f(5), f(3), f(1)].map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')
}
