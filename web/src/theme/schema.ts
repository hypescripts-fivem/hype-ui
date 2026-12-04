import { asNumber, asRecord } from '@/nui/normalize'

export type RadiusPreset = 'none' | 'sm' | 'md' | 'lg' | 'custom'
export type NotifyStyle = 'ox' | 'island' | 'ribbon' | 'ring'
export type ProgressStyle = 'island' | 'segments' | 'line'
export type RadialStyle = 'ring' | 'disc' | 'wheel'
export type DialogStyle = 'panel' | 'minimal'
export type Position =
  | 'top-left' | 'top-center' | 'top-right'
  | 'center-left' | 'center-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right'

export interface Palette {
  base: string
  surface: string
  muted: string
  mutedHover: string
  border: string
  text: string
  textMuted: string
  textFaint: string
}

export const PALETTE_KEYS: (keyof Palette)[] = ['base', 'surface', 'muted', 'mutedHover', 'border', 'text', 'textMuted', 'textFaint']

export interface Status {
  success: string
  warning: string
  danger: string
  info: string
}

export const STATUS_KEYS: (keyof Status)[] = ['success', 'warning', 'danger', 'info']

export interface Theme {
  accent: string
  radius: RadiusPreset
  radiusCustom: number
  scale: number
  mode: 'dark' | 'light'
  opacity: number
  sound: boolean
  notify: { style: NotifyStyle; position: Position | null; duration: number }
  progress: { style: ProgressStyle; position: Position }
  textui: { position: Position }
  radial: { style: RadialStyle }
  alert: { style: DialogStyle }
  context: { style: DialogStyle }
  palette: Palette | null
  status: Status | null
}

export const DEFAULT_THEME: Theme = {
  accent: '#5677fc',
  radius: 'md',
  radiusCustom: 50,
  scale: 100,
  mode: 'dark',
  opacity: 100,
  sound: true,
  notify: { style: 'ox', position: null, duration: 3000 },
  progress: { style: 'line', position: 'bottom-center' },
  textui: { position: 'center-right' },
  radial: { style: 'ring' },
  alert: { style: 'minimal' },
  context: { style: 'panel' },
  palette: null,
  status: null,
}

const RADII: RadiusPreset[] = ['none', 'sm', 'md', 'lg', 'custom']
const NOTIFY_STYLES: NotifyStyle[] = ['ox', 'island', 'ribbon', 'ring']
const PROGRESS_STYLES: ProgressStyle[] = ['island', 'segments', 'line']
const RADIAL_STYLES: RadialStyle[] = ['ring', 'disc', 'wheel']
const DIALOG_STYLES: DialogStyle[] = ['panel', 'minimal']
const POSITIONS: Position[] = [
  'top-left', 'top-center', 'top-right', 'center-left', 'center-right',
  'bottom-left', 'bottom-center', 'bottom-right',
]

const pick = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback

const clamp = (value: unknown, min: number, max: number, fallback: number): number =>
  Math.min(max, Math.max(min, Math.round(asNumber(value, fallback))))

const HEX = /^#[0-9a-fA-F]{6}$/

function sanitizeColors<K extends string>(value: unknown, keys: K[]): Record<K, string> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const raw = value as Record<string, unknown>
  const out = {} as Record<K, string>
  for (const key of keys) {
    const c = raw[key]
    if (typeof c !== 'string' || !HEX.test(c)) return null
    out[key] = c
  }
  return out
}

export function sanitizeTheme(input: unknown): Theme {
  const d = DEFAULT_THEME
  const raw = asRecord<Record<string, unknown>>(input)
  const notify = asRecord<Record<string, unknown>>(raw.notify)
  const progress = asRecord<Record<string, unknown>>(raw.progress)
  const textui = asRecord<Record<string, unknown>>(raw.textui)
  const radial = asRecord<Record<string, unknown>>(raw.radial)
  const alert = asRecord<Record<string, unknown>>(raw.alert)
  const context = asRecord<Record<string, unknown>>(raw.context)

  return {
    accent: typeof raw.accent === 'string' && HEX.test(raw.accent) ? raw.accent : d.accent,
    radius: pick(raw.radius, RADII, d.radius),
    radiusCustom: clamp(raw.radiusCustom, 0, 100, d.radiusCustom),
    scale: clamp(raw.scale, 50, 150, d.scale),
    mode: raw.mode === 'light' ? 'light' : 'dark',
    opacity: clamp(raw.opacity, 50, 100, d.opacity),
    sound: typeof raw.sound === 'boolean' ? raw.sound : d.sound,
    notify: {
      style: pick(notify.style, NOTIFY_STYLES, d.notify.style),
      position: pick<Position | ''>(notify.position, POSITIONS, '') || null,
      duration: clamp(notify.duration, 1000, 30000, d.notify.duration),
    },
    progress: {
      style: pick(progress.style, PROGRESS_STYLES, d.progress.style),
      position: pick(progress.position, POSITIONS, d.progress.position),
    },
    textui: { position: pick(textui.position, POSITIONS, d.textui.position) },
    radial: { style: pick(radial.style, RADIAL_STYLES, d.radial.style) },
    alert: { style: pick(alert.style, DIALOG_STYLES, d.alert.style) },
    context: { style: pick(context.style, DIALOG_STYLES, d.context.style) },
    palette: sanitizeColors(raw.palette, PALETTE_KEYS),
    status: sanitizeColors(raw.status, STATUS_KEYS),
  }
}
