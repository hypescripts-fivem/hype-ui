import { asBool, asList, asNumber, asRecord, asString } from '@/nui/normalize'

export type ContextPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export interface ContextMeta { label: string; value: string; progress?: number; colorScheme?: string }

export interface ContextItem {
  title: string
  description?: string
  icon?: string
  iconUrl?: string
  iconColor?: string
  image?: string
  progress?: number
  colorScheme?: string
  arrow: boolean
  disabled: boolean
  readOnly: boolean
  hasMenu: boolean
  metadata: ContextMeta[]
}

export interface ContextData {
  id: number
  title: string
  description?: string
  icon?: string
  iconUrl?: string
  iconColor?: string
  position: ContextPosition
  canClose: boolean
  hasParent: boolean
  options: ContextItem[]
}

const POSITIONS: ContextPosition[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right']

const clampPercent = (n: number): number => Math.min(100, Math.max(0, n))

const optionalPercent = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? clampPercent(value) : undefined

const IMAGE_ICON = /^(https?:\/\/|nui:\/\/)|\.(png|webp|jpe?g|gif|svg)(\?.*)?$/i
const isImageIcon = (value: string): boolean => IMAGE_ICON.test(value)

const text = (value: unknown): string =>
  typeof value === 'boolean' ? String(value) : asString(value)

function row(raw: unknown): ContextMeta | null {
  if (typeof raw === 'string' || typeof raw === 'number') return { label: String(raw), value: '' }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  const progress = optionalPercent(r.progress)
  const colorScheme = asString(r.colorScheme) || undefined
  return {
    label: text(r.label),
    value: text(r.value),
    ...(progress === undefined ? {} : { progress }),
    ...(colorScheme ? { colorScheme } : {}),
  }
}

function metadata(value: unknown): ContextMeta[] {
  if (typeof value === 'string') return value ? [{ label: value, value: '' }] : []
  if (Array.isArray(value)) return value.map(row).filter((m): m is ContextMeta => m !== null)
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).map(([label, v]) => ({ label, value: text(v) }))
  }
  return []
}

function item(raw: unknown): ContextItem | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  const hasMenu = asBool(r.hasMenu, false)
  const icon = asString(r.icon)

  return {
    title: asString(r.title),
    description: asString(r.description) || undefined,
    icon: icon && !isImageIcon(icon) ? icon : undefined,
    iconUrl: icon && isImageIcon(icon) ? icon : undefined,
    iconColor: asString(r.iconColor) || undefined,
    image: asString(r.image) || undefined,
    progress: optionalPercent(r.progress),
    colorScheme: asString(r.colorScheme) || undefined,
    arrow: asBool(r.arrow, hasMenu),
    disabled: asBool(r.disabled, false),
    readOnly: asBool(r.readOnly, false),
    hasMenu,
    metadata: metadata(r.metadata),
  }
}

export function normalizeContext(data: unknown): ContextData {
  const raw = asRecord<Record<string, unknown>>(data)
  const position = asString(raw.position)
  const icon = asString(raw.icon)

  return {
    id: asNumber(raw.id),
    title: asString(raw.title),
    description: asString(raw.description) || undefined,
    icon: icon && !isImageIcon(icon) ? icon : undefined,
    iconUrl: icon && isImageIcon(icon) ? icon : undefined,
    iconColor: asString(raw.iconColor) || undefined,
    position: (POSITIONS as string[]).includes(position) ? (position as ContextPosition) : 'top-right',
    canClose: asBool(raw.canClose, true),
    hasParent: asBool(raw.hasParent, false),
    options: asList(raw.options).map(item).filter((i): i is ContextItem => i !== null),
  }
}
