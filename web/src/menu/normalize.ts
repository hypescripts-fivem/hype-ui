import { asBool, asList, asNumber, asRecord, asString } from '@/nui/normalize'

export type MenuPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export interface MenuValue { label: string; description?: string }

export interface MenuOption {
  label: string
  description?: string
  icon?: string
  iconUrl?: string
  iconColor?: string
  progress?: number
  values?: MenuValue[]
  scrollIndex: number
  checked?: boolean
  close: boolean
  hidden: boolean
}

export interface MenuData {
  id: number
  title: string
  description?: string
  icon?: string
  iconUrl?: string
  iconColor?: string
  position: MenuPosition
  canClose: boolean
  options: MenuOption[]
  startIndex: number
}

const POSITIONS: MenuPosition[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right']

const IMAGE_ICON = /^(https?:\/\/|nui:\/\/)|\.(png|webp|jpe?g|gif|svg)(\?.*)?$/i

function value(raw: unknown): MenuValue | null {
  if (typeof raw === 'string' || typeof raw === 'number') return { label: String(raw) }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  const description = asString(r.description)
  return { label: asString(r.label), ...(description ? { description } : {}) }
}

function option(raw: unknown): MenuOption | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  const icon = asString(r.icon)
  const values = Array.isArray(r.values) ? r.values.map(value).filter((v): v is MenuValue => v !== null) : undefined
  const wanted = Math.floor(asNumber(r.scrollIndex ?? r.defaultIndex, 1))
  const progress = typeof r.progress === 'number' && Number.isFinite(r.progress) ? Math.min(100, Math.max(0, r.progress)) : undefined

  return {
    label: asString(r.label),
    description: asString(r.description) || undefined,
    icon: icon && !IMAGE_ICON.test(icon) ? icon : undefined,
    iconUrl: icon && IMAGE_ICON.test(icon) ? icon : undefined,
    iconColor: asString(r.iconColor) || undefined,
    progress,
    values: values && values.length > 0 ? values : undefined,
    scrollIndex: Math.min(Math.max(1, wanted), Math.max(1, values?.length ?? 1)),
    checked: typeof r.checked === 'boolean' ? r.checked : undefined,
    close: asBool(r.close, true),
    hidden: asString(r.label) === '',
  }
}

export function normalizeOptions(raw: unknown): MenuOption[] {
  return asList(raw).map(option).filter((o): o is MenuOption => o !== null)
}

export function normalizeMenu(data: unknown): MenuData {
  const raw = asRecord<Record<string, unknown>>(data)
  const position = asString(raw.position)
  const options = normalizeOptions(raw.options)
  const icon = asString(raw.icon)

  return {
    id: asNumber(raw.id),
    title: asString(raw.title),
    description: asString(raw.description) || undefined,
    icon: icon && !IMAGE_ICON.test(icon) ? icon : undefined,
    iconUrl: icon && IMAGE_ICON.test(icon) ? icon : undefined,
    iconColor: asString(raw.iconColor) || undefined,
    position: (POSITIONS as string[]).includes(position) ? (position as MenuPosition) : 'top-right',
    canClose: asBool(raw.canClose, true),
    options,
    startIndex: Math.min(Math.max(1, Math.floor(asNumber(raw.startIndex, 1))), Math.max(1, options.length)),
  }
}
