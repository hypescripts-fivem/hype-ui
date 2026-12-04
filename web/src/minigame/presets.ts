import { asRecord } from '@/nui/normalize'

export type MinigameName =
  | 'circleProgress' | 'keyCircle' | 'keySpam' | 'numberSlide'
  | 'pathFind' | 'lightsOut' | 'untangle' | 'wordWiz'

export const MINIGAMES: MinigameName[] = [
  'circleProgress', 'keyCircle', 'keySpam', 'numberSlide', 'pathFind', 'lightsOut', 'untangle', 'wordWiz',
]

export type Level = 'easy' | 'medium' | 'hard'

export interface Settings {
  circleProgress: { zone: number; speed: number; keys: string[] }
  keyCircle: { time: number; keys: string[] }
  keySpam: { duration: number; decay: number; gain: number; key: string }
  numberSlide: { speed: number; zone: number; gap: number; keys: number }
  pathFind: { points: number; time: number }
  lightsOut: { size: number; presses: number }
  untangle: { nodes: number }
  wordWiz: { tries: number; words: string[] }
}

export type AnySettings = Settings[MinigameName]

export const DEFAULT_WORDS = [
  'CRYPT', 'LASER', 'VAULT', 'RADIO', 'PIXEL', 'TOKEN', 'CODEX', 'SPARK',
  'ALARM', 'BADGE', 'CABLE', 'DRILL', 'EAGLE', 'FLASH', 'GHOST', 'HEIST',
  'INDEX', 'JOKER', 'KNIFE', 'LEVER', 'MONEY', 'NIGHT', 'OCEAN', 'PANEL',
  'QUEEN', 'RIFLE', 'SCOPE', 'TRUCK', 'UNITY', 'VIRUS', 'WATCH', 'YACHT',
  'BLADE', 'CHAIN', 'DELTA', 'EMBER', 'FORGE', 'GRIME', 'HOUSE', 'METAL',
]

type Numeric<G extends MinigameName> = { [K in keyof Settings[G]]: Settings[G][K] extends number ? K : never }[keyof Settings[G]]

const TABLE: { [G in MinigameName]: { [K in Numeric<G>]: [number, number, number] } } = {
  circleProgress: { zone: [70, 50, 34], speed: [0.9, 1.3, 1.8] },
  keyCircle: { time: [1600, 1150, 800] },
  keySpam: { duration: [5000, 5000, 5000], decay: [0.012, 0.018, 0.026], gain: [0.09, 0.075, 0.06] },
  numberSlide: { speed: [0.13, 0.19, 0.26], zone: [46, 36, 28], gap: [900, 700, 520], keys: [4, 4, 4] },
  pathFind: { points: [6, 8, 10], time: [12000, 10000, 8000] },
  lightsOut: { size: [3, 4, 5], presses: [3, 5, 7] },
  untangle: { nodes: [6, 8, 10] },
  wordWiz: { tries: [6, 5, 4] },
}

const LIMITS: { [G in MinigameName]: { [K in Numeric<G>]: [number, number] } } = {
  circleProgress: { zone: [10, 180], speed: [0.2, 5] },
  keyCircle: { time: [300, 60000] },
  keySpam: { duration: [1000, 30000], decay: [0, 0.2], gain: [0.01, 1] },
  numberSlide: { speed: [0.02, 2], zone: [10, 200], gap: [200, 5000], keys: [2, 9] },
  pathFind: { points: [3, 15], time: [300, 60000] },
  lightsOut: { size: [3, 7], presses: [1, 25] },
  untangle: { nodes: [4, 14] },
  wordWiz: { tries: [1, 10] },
}

const INTEGER = new Set(['keys', 'points', 'size', 'presses', 'nodes', 'tries'])

export const DEFAULT_ROUNDS: Record<MinigameName, number> = {
  circleProgress: 3, keyCircle: 5, keySpam: 1, numberSlide: 6, pathFind: 1, lightsOut: 1, untangle: 1, wordWiz: 1,
}

export const NEEDS_MOUSE: Record<MinigameName, boolean> = {
  circleProgress: false, keyCircle: false, keySpam: false, numberSlide: false,
  pathFind: true, lightsOut: true, untangle: true, wordWiz: false,
}

const LEVELS: Level[] = ['easy', 'medium', 'hard']

const clamp = (v: number, [lo, hi]: [number, number]) => Math.min(hi, Math.max(lo, v))
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

function keyList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((k): k is string => typeof k === 'string' && /^[a-z0-9]$/i.test(k)).map((k) => k.toUpperCase())
}

const TURKISH = /[çğıöşüÇĞİÖŞÜ]/

export const upperWord = (s: string, turkish: boolean) => s.toLocaleUpperCase(turkish ? 'tr-TR' : 'en-US')

export const isTurkishList = (words: string[]) => words.some((w) => TURKISH.test(w))

function wordList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const words = value.filter((w): w is string => typeof w === 'string' && /^[a-zçğıöşüİ]{5}$/i.test(w.normalize('NFC')))
  const turkish = isTurkishList(words)
  return words.map((w) => upperWord(w.normalize('NFC'), turkish))
}

function preset<G extends MinigameName>(game: G, level: number): Settings[G] {
  const out: Record<string, unknown> = {}
  for (const [k, values] of Object.entries(TABLE[game] as Record<string, number[]>)) out[k] = values[level]
  if (game === 'circleProgress') out.keys = ['E']
  if (game === 'keyCircle') out.keys = ['W', 'A', 'S', 'D', 'Q', 'E']
  if (game === 'keySpam') out.key = 'E'
  if (game === 'wordWiz') out.words = [...DEFAULT_WORDS]
  return out as Settings[G]
}

export function resolveDifficulty<G extends MinigameName>(game: G, difficulty: unknown, extra?: unknown): Settings[G] {
  const level = typeof difficulty === 'string' && LEVELS.includes(difficulty as Level) ? LEVELS.indexOf(difficulty as Level) : 1
  const out = preset(game, level) as Record<string, unknown>
  const custom = { ...asRecord<Record<string, unknown>>(difficulty) }

  if (game === 'circleProgress') {
    if (custom.zone === undefined && finite(custom.areaSize)) custom.zone = custom.areaSize
    if (custom.speed === undefined && finite(custom.speedMultiplier)) custom.speed = custom.speedMultiplier
  }

  const limits = LIMITS[game] as Record<string, [number, number]>
  for (const [k, range] of Object.entries(limits)) {
    const v = custom[k]
    if (finite(v)) out[k] = INTEGER.has(k) ? Math.round(clamp(v, range)) : clamp(v, range)
  }

  for (const source of [custom, asRecord<Record<string, unknown>>(extra)]) {
    if ('keys' in out && Array.isArray(out.keys)) {
      const keys = keyList(source.keys)
      if (keys.length) out.keys = keys
    }
    if (game === 'keySpam') {
      const key = keyList([source.key])
      if (key.length) out.key = key[0]
    }
    if (game === 'wordWiz') {
      const words = wordList(source.words)
      if (words.length) out.words = words
    }
  }

  return out as Settings[G]
}
