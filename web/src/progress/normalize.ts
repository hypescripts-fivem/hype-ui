import { asBool, asNumber, asRecord, asString, parsePosition } from '@/nui/normalize'
import type { Position, ProgressStyle, Theme } from '@/theme/schema'

export interface ProgressItem {
  id: string
  label: string
  description: string | null
  icon: string | null
  duration: number
  style: ProgressStyle
  position: Position
  canCancel: boolean
  startedAt: number
}

const STYLES: ProgressStyle[] = ['island', 'segments', 'line']

let counter = 0

export function normalizeProgress(data: unknown, theme: Theme['progress']): ProgressItem {
  const raw = asRecord<Record<string, unknown>>(data)
  const style = typeof raw.style === 'string' && (STYLES as string[]).includes(raw.style) ? (raw.style as ProgressStyle) : theme.style

  return {
    id: asString(raw.id) || `p${Date.now().toString(36)}-${counter++}`,
    label: asString(raw.label),
    description: asString(raw.description) || null,
    icon: asString(raw.icon) || null,
    duration: Math.max(0, asNumber(raw.duration, 0)),
    style,
    position: parsePosition(raw.position) ?? theme.position,
    canCancel: asBool(raw.canCancel, true),
    startedAt: Date.now(),
  }
}
