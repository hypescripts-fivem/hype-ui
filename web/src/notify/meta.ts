import type { NotifyItem, NotifyType } from './normalize'

export const TYPE_COLOR: Record<NotifyType, string> = {
  success: 'var(--color-success, #34d399)',
  error: 'var(--color-danger, #f87171)',
  info: 'var(--color-info, #38bdf8)',
  warning: 'var(--color-warning, #fbbf24)',
}

export const TYPE_ICON: Record<NotifyType, string> = {
  success: 'check',
  error: 'x',
  info: 'info',
  warning: 'triangle-alert',
}

export const colorOf = (item: NotifyItem): string => item.iconColor ?? TYPE_COLOR[item.type]
export const iconOf = (item: NotifyItem): string => item.icon ?? TYPE_ICON[item.type]
