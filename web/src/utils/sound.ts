import { createUISFX, type CueName, type UISFXPlayer } from 'uisfx'
import { useThemeStore } from '@/stores/theme'

export type SoundName = 'click' | 'open' | 'close' | 'success' | 'error' | 'notify'

const CUE: Record<SoundName, CueName> = {
  click: 'press',
  open: 'open',
  close: 'close',
  success: 'success',
  error: 'error',
  notify: 'notification',
}

let player: UISFXPlayer | null = null

function getPlayer(): UISFXPlayer | null {
  if (player) return player
  try {
    player = createUISFX({ pack: 'zen', volume: 0.6 })
  } catch {
    return null
  }
  return player
}

export function playSound(name: SoundName): void {
  if (!useThemeStore().theme.sound) return
  getPlayer()?.play(CUE[name])
}
