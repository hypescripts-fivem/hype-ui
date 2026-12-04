import type { Palette, Status, Theme } from '@/theme/schema'

export type Look = Pick<Theme, 'mode' | 'accent' | 'radius' | 'palette'> & {
  notify: Theme['notify']['style']
  progress: Theme['progress']['style']
  radial: Theme['radial']['style']
  alert: Theme['alert']['style']
  context: Theme['context']['style']
}

export interface ThemePreset {
  id: string
  look: Look
}

export const VEYRA_DARK: Palette = {
  base: '#0a0a0a', surface: '#0f0f0f', muted: '#1a1a1a', mutedHover: '#252525',
  border: '#1f1f1f', text: '#ffffff', textMuted: '#a3a3a3', textFaint: '#525252',
}

const VEYRA_LIGHT: Palette = {
  base: '#ffffff', surface: '#fafafa', muted: '#f5f5f5', mutedHover: '#e5e5e5',
  border: '#e5e5e5', text: '#0a0a0a', textMuted: '#525252', textFaint: '#8a8a8a',
}
const VEYRA_STATUS: Record<Theme['mode'], Status> = {
  dark: { success: '#34d399', warning: '#fbbf24', danger: '#f87171', info: '#38bdf8' },
  light: { success: '#047857', warning: '#b45309', danger: '#b91c1c', info: '#0369a1' },
}

export function veyraColors(mode: Theme['mode']): { palette: Palette; status: Status } {
  return { palette: { ...(mode === 'light' ? VEYRA_LIGHT : VEYRA_DARK) }, status: { ...VEYRA_STATUS[mode] } }
}

const p = (base: string, surface: string, muted: string, mutedHover: string, border: string, text: string, textMuted: string, textFaint: string): Palette =>
  ({ base, surface, muted, mutedHover, border, text, textMuted, textFaint })

export const THEME_PRESETS: ThemePreset[] = [
  { id: 'veyra', look: { mode: 'dark', accent: '#5677fc', radius: 'md', palette: null, notify: 'ox', progress: 'line', radial: 'ring', alert: 'minimal', context: 'panel' } },
  { id: 'grafit', look: { mode: 'dark', accent: '#4f78a6', radius: 'sm', palette: p('#0c0e11', '#111419', '#191d23', '#222730', '#1f242c', '#e8ecf1', '#9aa4b2', '#566070'), notify: 'island', progress: 'island', radial: 'disc', alert: 'panel', context: 'minimal' } },
  { id: 'kehribar', look: { mode: 'dark', accent: '#b8621a', radius: 'md', palette: p('#0e0b09', '#14100d', '#1e1813', '#29211a', '#2a2119', '#f4ede4', '#b4a593', '#6e604f'), notify: 'ribbon', progress: 'segments', radial: 'wheel', alert: 'minimal', context: 'minimal' } },
  { id: 'orman', look: { mode: 'dark', accent: '#3a8553', radius: 'lg', palette: p('#0a0d0b', '#0f1411', '#172019', '#1f2a22', '#1d2620', '#ecf2ed', '#9db0a2', '#566a5b'), notify: 'ox', progress: 'line', radial: 'ring', alert: 'minimal', context: 'panel' } },
  { id: 'bordo', look: { mode: 'dark', accent: '#b8344f', radius: 'sm', palette: p('#0f0a0b', '#160f11', '#21171a', '#2c1f23', '#2b1d21', '#f6edef', '#b9a1a7', '#6f565c'), notify: 'ring', progress: 'segments', radial: 'disc', alert: 'panel', context: 'panel' } },
  { id: 'gece', look: { mode: 'dark', accent: '#23808a', radius: 'md', palette: p('#080c14', '#0c121d', '#131c2b', '#1b2638', '#1a2436', '#e9eef7', '#96a3b8', '#4f5d74'), notify: 'island', progress: 'island', radial: 'wheel', alert: 'minimal', context: 'minimal' } },
  { id: 'murekkep', look: { mode: 'dark', accent: '#d4421a', radius: 'none', palette: p('#000000', '#070707', '#111111', '#1b1b1b', '#262626', '#ffffff', '#b5b5b5', '#6a6a6a'), notify: 'ribbon', progress: 'segments', radial: 'disc', alert: 'panel', context: 'panel' } },
  { id: 'zeytin', look: { mode: 'dark', accent: '#6f7b25', radius: 'sm', palette: p('#0b0c08', '#11130d', '#1a1d14', '#23271b', '#22261b', '#eef0e4', '#a6ab93', '#5d6250'), notify: 'ring', progress: 'line', radial: 'ring', alert: 'minimal', context: 'minimal' } },
  { id: 'kagit', look: { mode: 'light', accent: '#a8472a', radius: 'sm', palette: p('#ece7dd', '#f7f4ee', '#ebe5d9', '#e1d9ca', '#dcd3c3', '#1d1a16', '#5e574c', '#9b9384'), notify: 'ox', progress: 'line', radial: 'ring', alert: 'minimal', context: 'panel' } },
  { id: 'kar', look: { mode: 'light', accent: '#2563c9', radius: 'lg', palette: p('#e9edf2', '#ffffff', '#f1f4f8', '#e6ebf1', '#dfe5ec', '#0f172a', '#4f5b6b', '#97a1ae'), notify: 'island', progress: 'island', radial: 'wheel', alert: 'panel', context: 'minimal' } },
]

export function findPreset(id: string): ThemePreset | undefined {
  return THEME_PRESETS.find((preset) => preset.id === id)
}

export function applyPreset(theme: Theme, id: string): Theme {
  const preset = findPreset(id)
  if (!preset) return theme
  const look = preset.look
  return {
    ...theme,
    mode: look.mode,
    accent: look.accent,
    radius: look.radius,
    palette: look.palette ? { ...look.palette } : null,
    status: null,
    notify: { ...theme.notify, style: look.notify },
    progress: { ...theme.progress, style: look.progress },
    radial: { style: look.radial },
    alert: { style: look.alert },
    context: { style: look.context },
  }
}

const same = (a: Palette | null, b: Palette | null) => JSON.stringify(a) === JSON.stringify(b)

export function matchPreset(theme: Theme): string | null {
  const hit = THEME_PRESETS.find(({ look }) =>
    look.mode === theme.mode
    && look.accent.toLowerCase() === theme.accent.toLowerCase()
    && look.radius === theme.radius
    && same(look.palette, theme.palette)
    && theme.status === null
    && look.notify === theme.notify.style
    && look.progress === theme.progress.style
    && look.radial === theme.radial.style
    && look.alert === theme.alert.style
    && look.context === theme.context.style)
  return hit?.id ?? null
}
