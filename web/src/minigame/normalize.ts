import { asNumber, asRecord, asString } from '@/nui/normalize'
import { DEFAULT_ROUNDS, MINIGAMES, resolveDifficulty, type AnySettings, type MinigameName } from './presets'

export interface MinigameData {
  id: number
  game: MinigameName
  rounds: number
  title: string
  description: string
  settings: AnySettings[]
}

const MAX_ROUNDS = 20

export function normalizeMinigame(data: unknown): MinigameData | null {
  const raw = asRecord<Record<string, unknown>>(data)
  const game = raw.game as MinigameName
  if (!MINIGAMES.includes(game)) return null

  const extra = { keys: raw.keys, words: raw.words, key: raw.key }
  const list = Array.isArray(raw.difficulty) && raw.difficulty.length > 0 ? raw.difficulty.slice(0, MAX_ROUNDS) : null
  const settings = list
    ? list.map((d) => resolveDifficulty(game, d, extra))
    : [resolveDifficulty(game, raw.difficulty, extra)]

  const asked = asNumber(raw.rounds, NaN)
  const rounds = list
    ? list.length
    : Number.isFinite(asked) ? Math.min(MAX_ROUNDS, Math.max(1, Math.round(asked))) : DEFAULT_ROUNDS[game]

  return {
    id: asNumber(raw.id),
    game,
    rounds,
    title: asString(raw.title),
    description: asString(raw.description),
    settings,
  }
}
