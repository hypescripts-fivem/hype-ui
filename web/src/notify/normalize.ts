import { asNumber, asRecord, asString } from '@/nui/normalize'
import type { NotifyStyle, Position, Theme } from '@/theme/schema'

export type NotifyType = 'success' | 'error' | 'info' | 'warning'

export interface NotifyItem {
  id: string
  title: string
  message: string
  type: NotifyType
  duration: number
  style: NotifyStyle
  position: Position
  icon: string | null
  iconColor: string | null
  css: Record<string, string> | null
  sound: boolean
  createdAt: number
}

const STYLES: NotifyStyle[] = ['ox', 'island', 'ribbon', 'ring']
const POSITIONS: Position[] = [
  'top-left', 'top-center', 'top-right', 'center-left', 'center-right',
  'bottom-left', 'bottom-center', 'bottom-right',
]
const STYLE_POSITION: Record<NotifyStyle, Position> = {
  ox: 'top-right',
  island: 'top-center',
  ribbon: 'center-left',
  ring: 'bottom-center',
}
const TYPES: Record<string, NotifyType> = {
  success: 'success', error: 'error', info: 'info', inform: 'info', warning: 'warning',
}

let counter = 0

export function normalizeNotify(data: unknown, theme: Theme['notify']): NotifyItem {
  const raw = asRecord<Record<string, unknown>>(data)

  const styleIsName = typeof raw.style === 'string' && (STYLES as string[]).includes(raw.style)
  const style = styleIsName ? (raw.style as NotifyStyle) : theme.style

  let css: Record<string, string> | null = null
  if (typeof raw.style === 'object' && raw.style !== null && !Array.isArray(raw.style)) {
    css = {}
    for (const [key, value] of Object.entries(raw.style)) {
      if (typeof value === 'string' || typeof value === 'number') css[key] = String(value)
    }
  }

  const mapped = raw.position === 'top' ? 'top-center' : raw.position === 'bottom' ? 'bottom-center' : raw.position
  const position =
    typeof mapped === 'string' && (POSITIONS as string[]).includes(mapped)
      ? (mapped as Position)
      : (theme.position ?? STYLE_POSITION[style])

  const id = asString(raw.id) || `n${Date.now().toString(36)}-${counter++}`

  return {
    id,
    title: asString(raw.title),
    message: asString(raw.message) || asString(raw.description),
    type: TYPES[asString(raw.type)] ?? 'info',
    duration: Math.max(1000, asNumber(raw.duration, theme.duration)),
    style,
    position,
    icon: asString(raw.icon) || null,
    iconColor: asString(raw.iconColor) || null,
    css: css && Object.keys(css).length ? css : null,
    sound: raw.sound !== false,
    createdAt: Date.now(),
  }
}
