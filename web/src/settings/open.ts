import { sanitizeTheme, type Theme } from '@/theme/schema'

export interface SettingsOpen {
  server: Theme
  personal: Theme | null
  isAdmin: boolean
  playerThemes: boolean
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

export function normalizeSettingsOpen(payload: unknown): SettingsOpen {
  if (!isObject(payload) || !('server' in payload)) {
    return { server: sanitizeTheme(payload), personal: null, isAdmin: true, playerThemes: false }
  }

  return {
    server: sanitizeTheme(payload.server),
    personal: isObject(payload.personal) ? sanitizeTheme(payload.personal) : null,
    isAdmin: payload.isAdmin === true,
    playerThemes: payload.playerThemes === true,
  }
}
