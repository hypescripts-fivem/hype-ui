import type { Position } from '@/theme/schema'

export const asList = <T>(value: unknown): T[] => (Array.isArray(value) ? value : [])

export const asRecord = <T extends object>(value: unknown): Partial<T> =>
  (typeof value === 'object' && value !== null && !Array.isArray(value) ? value : {}) as Partial<T>

export const asNumber = (value: unknown, fallback = 0): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback

export const asString = (value: unknown, fallback = ''): string => {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return fallback
}

export const asBool = (value: unknown, fallback: boolean): boolean => (typeof value === 'boolean' ? value : fallback)

const POSITIONS: Position[] = [
  'top-left', 'top-center', 'top-right', 'center-left', 'center-right',
  'bottom-left', 'bottom-center', 'bottom-right',
]
const POSITION_ALIASES: Record<string, Position> = {
  top: 'top-center', bottom: 'bottom-center', 'right-center': 'center-right', 'left-center': 'center-left',
}

export function parsePosition(value: unknown): Position | null {
  if (typeof value !== 'string') return null
  if ((POSITIONS as string[]).includes(value)) return value as Position
  return POSITION_ALIASES[value] ?? null
}
