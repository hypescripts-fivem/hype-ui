import { sanitizeTheme, type Theme } from '@/theme/schema'

export type SavePayload = Omit<Theme, 'notify' | 'palette' | 'status'> & {
  notify: Omit<Theme['notify'], 'position'> & { position: Theme['notify']['position'] | false }
  palette: Theme['palette'] | false
  status: Theme['status'] | false
}

export function toSavePayload(theme: Theme): SavePayload {
  const t = sanitizeTheme(theme)
  return { ...t, notify: { ...t.notify, position: t.notify.position ?? false }, palette: t.palette ?? false, status: t.status ?? false }
}
