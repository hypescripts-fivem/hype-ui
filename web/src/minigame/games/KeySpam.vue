<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { t } from '@/utils/locale'
import type { Settings } from '../presets'
import { startTicker } from '../ticker'

const props = defineProps<{ settings: Settings['keySpam']; round: number }>()
const emit = defineEmits<{ round: [ok: boolean]; meta: [text: string] }>()

const power = ref(0)
const left = ref(1)
const pressed = ref(false)
let done = false
let seconds = -1
let release: ReturnType<typeof setTimeout> | undefined

const percent = computed(() => Math.round(power.value * 1000) / 10)

function end(ok: boolean) {
  if (done) return
  done = true
  stop()
  emit('round', ok)
}

function tellTime(remaining: number) {
  const s = Math.ceil(remaining / 1000)
  if (s !== seconds) { seconds = s; emit('meta', t('minigame.keySpam.seconds', s)) }
}

const stop = startTicker((dt, elapsed) => {
  power.value = Math.max(0, power.value - (props.settings.decay * dt) / 16)
  left.value = Math.max(0, 1 - elapsed / props.settings.duration)
  tellTime(props.settings.duration - elapsed)
  if (elapsed >= props.settings.duration) { end(false); return false }
})

function onKey(event: KeyboardEvent) {
  if (done || event.repeat || event.key.toUpperCase() !== props.settings.key) return
  event.preventDefault()
  power.value = Math.min(1, power.value + props.settings.gain)
  pressed.value = true
  clearTimeout(release)
  release = setTimeout(() => { pressed.value = false }, 60)
  if (power.value >= 1) end(true)
}

onMounted(() => { window.addEventListener('keydown', onKey); tellTime(props.settings.duration) })
onBeforeUnmount(() => { done = true; stop(); clearTimeout(release); window.removeEventListener('keydown', onKey) })
</script>

<template>
  <div class="ks">
    <div class="top"><span>{{ t('minigame.keySpam.power') }}</span><span>{{ Math.round(percent) }}%</span></div>
    <div class="bar"><i data-test="fill" :style="{ width: percent + '%' }" /></div>
    <kbd class="big" :class="{ down: pressed }">{{ settings.key }}</kbd>
    <div class="timer"><i :style="{ transform: `scaleX(${left})` }" /></div>
  </div>
</template>

<style scoped>
.ks { width: 320px; }
.top { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 11px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.bar { height: 14px; overflow: hidden; border-radius: 999px; background: var(--color-bg-muted); border: 1px solid var(--color-border); }
.bar i { display: block; height: 100%; border-radius: 999px; background: var(--accent); box-shadow: 0 0 14px var(--accent); transition: width 0.05s; }
.big { display: grid; place-items: center; width: 54px; height: 54px; margin: 18px auto 0; border: 1px solid var(--color-border); border-bottom-width: 3px; border-radius: calc(8px * var(--ui-radius-k, 1)); background: var(--color-bg-muted); font-family: var(--font-mono, ui-monospace, monospace); font-size: 22px; font-weight: 700; color: var(--color-text-primary); transition: transform 0.05s; }
.big.down { transform: scale(0.88); }
.timer { height: 3px; margin-top: 14px; overflow: hidden; border-radius: 2px; background: var(--color-bg-muted-hover); }
.timer i { display: block; height: 100%; background: var(--accent); transform-origin: left; }
</style>
