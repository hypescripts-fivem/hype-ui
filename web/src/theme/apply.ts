import { STATUS_KEYS, type Palette, type Theme } from './schema'

const TOKENS: [string, (p: Palette) => string][] = [
  ['--color-bg-base', (p) => p.base],
  ['--color-bg-inset', (p) => p.base],
  ['--color-bg-surface', (p) => p.surface],
  ['--color-bg-muted', (p) => p.muted],
  ['--color-bg-muted-hover', (p) => p.mutedHover],
  ['--color-bg-muted-active', (p) => p.mutedHover],
  ['--color-bg-elevated', (p) => p.mutedHover],
  ['--color-border', (p) => p.border],
  ['--color-text-primary', (p) => p.text],
  ['--color-text-muted', (p) => p.textMuted],
  ['--color-text-faint', (p) => p.textFaint],
]

const PRESET_K = { none: 0, sm: 0.5, md: 1, lg: 2 } as const

export function radiusK(t: Theme): number {
  return t.radius === 'custom' ? t.radiusCustom / 50 : PRESET_K[t.radius]
}

export function applyTheme(t: Theme, root: HTMLElement = document.documentElement): void {
  const k = radiusK(t)
  root.style.setProperty('--accent', t.accent)
  root.style.setProperty('--ui-radius-k', String(k))
  root.style.setProperty('--ui-radius', `${8 * k}px`)
  root.style.setProperty('--ui-scale', String(t.scale / 100))
  root.style.setProperty('--ui-opacity', String(t.opacity / 100))
  root.dataset.theme = t.mode

  for (const [name, value] of TOKENS) {
    if (t.palette) root.style.setProperty(name, value(t.palette))
    else root.style.removeProperty(name)
  }
  for (const key of STATUS_KEYS) {
    if (t.status) root.style.setProperty(`--color-${key}`, t.status[key])
    else root.style.removeProperty(`--color-${key}`)
  }
}
