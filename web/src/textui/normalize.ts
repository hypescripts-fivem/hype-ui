import { asRecord, asString } from '@/nui/normalize'
import type { Position, Theme } from '@/theme/schema'

export interface TextUiItem {
  title: string
  description: string | null
  keybind: string | null
  icon: string | null
  position: Position
}

const POSITIONS: Position[] = [
  'top-left', 'top-center', 'top-right', 'center-left', 'center-right',
  'bottom-left', 'bottom-center', 'bottom-right',
]

const OX_POSITIONS: Record<string, Position> = { 'right-center': 'center-right', 'left-center': 'center-left' }

const KEY_PREFIX = /^\s*\[([^\]]+)\]\s*/

export function normalizeTextUi(data: unknown, theme: Theme['textui']): TextUiItem {
  const raw = asRecord<Record<string, unknown>>(data)
  let title = asString(raw.title)
  let keybind = asString(raw.keybind) || null

  if (!keybind) {
    const match = KEY_PREFIX.exec(title)
    if (match) {
      keybind = match[1].trim() || null
      title = title.slice(match[0].length)
    }
  }

  const pos = asString(raw.position)
  const mapped = OX_POSITIONS[pos] ?? ((POSITIONS as string[]).includes(pos) ? (pos as Position) : theme.position)

  return {
    title,
    description: asString(raw.description) || null,
    keybind,
    icon: asString(raw.icon) || null,
    position: mapped,
  }
}
