import { useAlertStore } from '@/alert/store'
import { useInputStore } from '@/input/store'
import { useMinigameStore } from '@/minigame/store'
import { useSettingsStore } from '@/settings/store'

export type Layer = 'low' | 'alert' | 'input'

export function isEditable(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  if (!el || typeof el.tagName !== 'string') return false
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return true
  return el.isContentEditable === true || (el.getAttribute?.('contenteditable') ?? 'false') !== 'false'
}

export function layerAbove(layer: Layer): boolean {
  if (useSettingsStore().open) return true
  if (layer === 'low') return !!useAlertStore().current || !!useInputStore().current || !!useMinigameStore().current
  return false
}
