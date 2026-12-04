import { asBool, asList, asNumber, asRecord, asString } from '@/nui/normalize'

export interface RadialItem {
  label: string
  icon?: string
  iconUrl?: string
  badge?: string
  hasMenu: boolean
}

export interface RadialSlice extends RadialItem {
  index: number
  more?: boolean
}

export interface RadialData {
  id: number
  items: RadialItem[]
  sub: boolean
  page: number
}

export const MAX_SLICES = 8
export const PAGE_ITEMS = MAX_SLICES - 1

function badge(value: unknown): string | undefined {
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value <= 0) return undefined
    return value > 99 ? '99+' : String(Math.floor(value))
  }
  if (typeof value === 'string') return value.trim().slice(0, 3) || undefined
  return undefined
}

const IMAGE_ICON = /^(https?:\/\/|nui:\/\/)|\.(png|webp|jpe?g|gif|svg)(\?.*)?$/i

function item(raw: unknown): RadialItem | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  const icon = asString(r.icon)

  return {
    label: asString(r.label),
    icon: icon && !IMAGE_ICON.test(icon) ? icon : undefined,
    iconUrl: icon && IMAGE_ICON.test(icon) ? icon : undefined,
    badge: badge(r.badge),
    hasMenu: asBool(r.hasMenu, false),
  }
}

export function normalizeRadial(data: unknown): RadialData {
  const raw = asRecord<Record<string, unknown>>(data)

  return {
    id: asNumber(raw.id),
    items: asList(raw.items).map(item).filter((i): i is RadialItem => i !== null),
    sub: asBool(raw.sub, false),
    page: Math.max(0, Math.floor(asNumber(raw.page))),
  }
}

export function paginate(items: RadialItem[], page: number): { slices: RadialSlice[]; page: number; pages: number } {
  const all: RadialSlice[] = items.map((i, index) => ({ ...i, index }))
  if (all.length <= MAX_SLICES) return { slices: all, page: 0, pages: 1 }

  const pages = Math.ceil((all.length - 1) / PAGE_ITEMS)
  const at = Math.min(Math.max(0, Math.floor(page) || 0), pages - 1)
  const start = at * PAGE_ITEMS
  const last = at === pages - 1
  const slices = last ? all.slice(start) : all.slice(start, start + PAGE_ITEMS)
  if (!last) slices.push({ label: '', hasMenu: false, index: -1, more: true })

  return { slices, page: at, pages }
}
