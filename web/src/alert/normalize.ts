import { asBool, asNumber, asRecord, asString } from '@/nui/normalize'

export type AlertSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type AlertType = 'info' | 'success' | 'warning' | 'error'

export interface AlertData {
  id: number
  title: string
  content: string
  icon?: string
  iconColor?: string
  type?: AlertType
  cancel: boolean
  size: AlertSize
  labels: { confirm: string; cancel: string }
}

const SIZES: AlertSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const TYPES: AlertType[] = ['info', 'success', 'warning', 'error']

export function normalizeAlert(data: unknown): AlertData {
  const raw = asRecord<Record<string, unknown>>(data)
  const labels = asRecord<Record<string, unknown>>(raw.labels)
  const size = asString(raw.size)
  const type = asString(raw.type)

  return {
    id: asNumber(raw.id),
    title: asString(raw.header) || asString(raw.title),
    content: asString(raw.content) || asString(raw.description),
    icon: asString(raw.icon) || undefined,
    iconColor: asString(raw.iconColor) || undefined,
    type: (TYPES as string[]).includes(type) ? (type as AlertType) : undefined,
    cancel: asBool(raw.cancel, false),
    size: (SIZES as string[]).includes(size) ? (size as AlertSize) : 'sm',
    labels: { confirm: asString(labels.confirm), cancel: asString(labels.cancel) },
  }
}
