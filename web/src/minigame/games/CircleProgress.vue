<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Settings } from '../presets'
import { inArc } from '../logic'
import { startTicker } from '../ticker'

const props = defineProps<{ settings: Settings['circleProgress']; round: number }>()
const emit = defineEmits<{ round: [ok: boolean]; meta: [text: string] }>()

const R = 70
const start = 120 + Math.random() * 200
const key = props.settings.keys[Math.floor(Math.random() * props.settings.keys.length)] ?? 'E'
const angle = ref(0)
let done = false

const point = (deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180
  return `${R * Math.cos(a)} ${R * Math.sin(a)}`
}
const arc = `M ${point(start)} A ${R} ${R} 0 0 1 ${point(start + props.settings.zone)}`

function end(ok: boolean) {
  if (done) return
  done = true
  stop()
  emit('round', ok)
}

const stop = startTicker((dt) => {
  angle.value += 0.36 * props.settings.speed * dt
  if (angle.value > start + props.settings.zone + 4) { end(false); return false }
})

function onKey(event: KeyboardEvent) {
  if (done || event.repeat || event.key.length !== 1) return
  event.preventDefault()
  end(event.key.toUpperCase() === key && inArc(angle.value, start, props.settings.zone))
}

onMounted(() => { window.addEventListener('keydown', onKey); emit('meta', '') })
onBeforeUnmount(() => { done = true; stop(); window.removeEventListener('keydown', onKey) })
</script>

<template>
  <div class="cp">
    <svg width="180" height="180" viewBox="-90 -90 180 180">
      <circle r="70" class="track" />
      <path :d="arc" class="zone" data-test="zone" />
      <line x1="0" y1="0" x2="0" y2="-76" class="needle" :transform="`rotate(${angle})`" />
      <circle r="22" class="hub" />
      <text y="5" class="key" data-test="key">{{ key }}</text>
    </svg>
  </div>
</template>

<style scoped>
.cp { display: grid; place-items: center; }
.track { fill: none; stroke: var(--color-bg-muted); stroke-width: 12; }
.zone { fill: none; stroke: var(--accent); stroke-width: 12; stroke-linecap: round; }
.needle { stroke: var(--color-text-primary); stroke-width: 3; stroke-linecap: round; }
.hub { fill: var(--color-bg-muted); stroke: var(--color-border); }
.key { fill: var(--color-text-primary); font-family: var(--font-mono, ui-monospace, monospace); font-size: 13px; font-weight: 700; text-anchor: middle; }
</style>
