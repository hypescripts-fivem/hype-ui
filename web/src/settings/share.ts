import { sanitizeTheme, type Theme } from '@/theme/schema'

export const SHARE_PREFIX = 'hypeui1:'

const VERSION = 1
const MAX_CODE = 8000
const HEX = /^#[0-9a-f]{6}$/i

export function encodeTheme(theme: Theme): string {
  return SHARE_PREFIX + btoa(JSON.stringify({ v: VERSION, theme: sanitizeTheme(theme) }))
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

export function decodeTheme(code: string): Theme | null {
  if (typeof code !== 'string' || code.length > MAX_CODE) return null
  const text = code.replace(/\s+/g, '')
  let raw: unknown
  try {
    if (text.startsWith(SHARE_PREFIX)) {
      const wrapped: unknown = JSON.parse(atob(text.slice(SHARE_PREFIX.length)))
      if (!isObject(wrapped) || wrapped.v !== VERSION) return null
      raw = wrapped.theme
    } else if (text.startsWith('{')) {
      raw = JSON.parse(code)
    } else {
      return null
    }
  } catch {
    return null
  }
  if (!isObject(raw) || typeof raw.accent !== 'string' || !HEX.test(raw.accent)) return null
  return sanitizeTheme(raw)
}

export function mergeImported(current: Theme, imported: Theme, everything: boolean): Theme {
  if (everything) return structuredClone(imported)
  return {
    ...current,
    mode: imported.mode,
    accent: imported.accent,
    radius: imported.radius,
    radiusCustom: imported.radiusCustom,
    palette: imported.palette ? { ...imported.palette } : null,
    status: imported.status ? { ...imported.status } : null,
    notify: { ...current.notify, style: imported.notify.style },
    progress: { ...current.progress, style: imported.progress.style },
    radial: { ...imported.radial },
    alert: { ...imported.alert },
    context: { ...imported.context },
  }
}
