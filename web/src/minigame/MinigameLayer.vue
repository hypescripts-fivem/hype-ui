<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue'
import { Check, X } from '@lucide/vue'
import { t } from '@/utils/locale'
import { useSettingsStore } from '@/settings/store'
import type { AnySettings, MinigameName, Settings } from './presets'
import { useMinigameStore } from './store'
import CircleProgress from './games/CircleProgress.vue'
import KeyCircle from './games/KeyCircle.vue'
import KeySpam from './games/KeySpam.vue'
import NumberSlide from './games/NumberSlide.vue'
import PathFind from './games/PathFind.vue'
import LightsOut from './games/LightsOut.vue'
import Untangle from './games/Untangle.vue'
import WordWiz from './games/WordWiz.vue'

const store = useMinigameStore()
const settingsPanel = useSettingsStore()

const GAMES: Record<MinigameName, Component> = {
  circleProgress: CircleProgress,
  keyCircle: KeyCircle,
  keySpam: KeySpam,
  numberSlide: NumberSlide,
  pathFind: PathFind,
  lightsOut: LightsOut,
  untangle: Untangle,
  wordWiz: WordWiz,
}
const CONTINUOUS = new Set<MinigameName>(['numberSlide'])

const meta = ref('')
watch(() => store.current?.id, () => { meta.value = '' })

const shownRound = computed(() => Math.min(store.round, (store.current?.rounds ?? 1) - 1))
const settings = computed<AnySettings | undefined>(() => {
  const list = store.current?.settings ?? []
  return list[shownRound.value] ?? list[0]
})
const gameKey = computed(() => `${store.current?.id}-${store.current && CONTINUOUS.has(store.current.game) ? 0 : shownRound.value}`)

const title = computed(() => store.current?.title || t(`minigame.${store.current?.game}.title`))
const subtitle = computed(() => store.current?.description || t(`minigame.${store.current?.game}.sub`))

function hintKeys(game: MinigameName, s: AnySettings): string[] {
  switch (game) {
    case 'circleProgress': return [(s as Settings['circleProgress']).keys.join(' / ')]
    case 'keySpam': return [(s as Settings['keySpam']).key]
    case 'numberSlide': return ['1', String((s as Settings['numberSlide']).keys)]
    case 'wordWiz': return ['Enter']
    default: return []
  }
}

const MARK = '\u0000'
const hint = computed(() => {
  const game = store.current?.game
  if (!game || !settings.value) return []
  const keys = hintKeys(game, settings.value)
  const text = t(`minigame.${game}.hint`, ...keys.map(() => MARK))
  const parts = text.split(MARK)
  return parts.flatMap((part, i) => (i < keys.length ? [{ text: part }, { key: keys[i] }] : [{ text: part }]))
})

function dot(i: number) {
  const r = store.results[i]
  if (r) return r
  return i === store.round && store.finished === null ? 'cur' : ''
}

function onKey(event: KeyboardEvent) {
  if (!store.current || settingsPanel.open) return
  if (event.key !== 'Escape') return
  event.stopImmediatePropagation()
  event.preventDefault()
  store.cancel()
}

onMounted(() => window.addEventListener('keydown', onKey, true))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey, true))
</script>

<template>
  <div class="layer" style="pointer-events: none">
    <div v-if="store.current" class="stage">
      <div class="card mg" data-test="minigame" :class="{ over: store.finished !== null }">
        <header class="hd">
          <div class="ht">
            <b data-test="title">{{ title }}</b>
            <p>{{ subtitle }}</p>
          </div>
          <div class="rd">
            <i v-for="i in store.current.rounds" :key="i" data-test="dot" :class="dot(i - 1)" />
          </div>
        </header>

        <div class="bd">
          <component
            :is="GAMES[store.current.game]"
            v-if="settings && GAMES[store.current.game]"
            :key="gameKey"
            :settings="settings"
            :round="shownRound"
            :rounds="store.current.rounds"
            @round="store.roundResult"
            @meta="meta = $event"
          />
        </div>

        <footer class="ft">
          <span class="hint">
            <template v-for="(part, i) in hint" :key="i">
              <kbd v-if="'key' in part">{{ part.key }}</kbd>
              <template v-else>{{ part.text }}</template>
            </template>
          </span>
          <span class="meta" data-test="meta">{{ meta }}</span>
        </footer>

        <div v-if="store.finished !== null" class="res" :class="store.finished ? 'ok' : 'bad'" data-test="result">
          <Check v-if="store.finished" /><X v-else />
          {{ store.finished ? t('minigame.success') : t('minigame.failed') }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.layer { position: fixed; inset: 0; pointer-events: none; zoom: var(--ui-scale, 1); opacity: var(--ui-opacity, 1); }
.stage { position: absolute; inset: 0; display: grid; place-items: center; }
.card { position: relative; min-width: 300px; padding: 16px 18px; pointer-events: auto; user-select: none; background: var(--color-bg-surface); color: var(--color-text-primary); border: 1px solid var(--color-border); border-radius: calc(11px * var(--ui-radius-k, 1)); box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.6); animation: mgIn 0.2s ease-out; }
.card.over .bd { pointer-events: none; }

.hd { display: flex; align-items: center; gap: 14px; padding-bottom: 12px; margin-bottom: 14px; border-bottom: 1px solid var(--color-border); }
.ht { flex: 1; min-width: 0; }
.ht b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13.5px; font-weight: 600; line-height: 1.3; }
.ht p { margin: 3px 0 0; font-size: 12px; color: color-mix(in srgb, var(--color-text-muted) 70%, transparent); }
.rd { flex: none; display: flex; gap: 5px; }
.rd i { width: 8px; height: 8px; border-radius: 50%; background: var(--color-bg-muted-hover); transition: background-color 0.15s; }
.rd i.ok { background: #34d399; }
.rd i.bad { background: #f87171; }
.rd i.cur { background: var(--accent); }

.bd { display: grid; place-items: center; }

.ft { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-top: 14px; padding-top: 11px; border-top: 1px solid var(--color-border); font-size: 11px; color: var(--color-text-faint); }
.hint { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.meta { flex: none; font-variant-numeric: tabular-nums; }
kbd { display: inline-flex; align-items: center; height: 18px; padding: 0 5px; border: 1px solid var(--color-border); border-radius: calc(4px * var(--ui-radius-k, 1)); font-family: var(--font-mono, ui-monospace, monospace); font-size: 9.5px; font-weight: 600; color: var(--color-text-muted); }

.res { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: inherit; background: color-mix(in srgb, var(--color-bg-surface) 90%, transparent); font-size: 14px; font-weight: 700; animation: mgIn 0.2s ease-out; }
.res svg { width: 18px; height: 18px; stroke-width: 3; }
.res.ok { color: #34d399; }
.res.bad { color: #f87171; }

@keyframes mgIn { from { opacity: 0; transform: scale(0.97); } }
</style>
