<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Settings } from '../presets'
import { startTicker } from '../ticker'

const props = defineProps<{ settings: Settings['keyCircle']; round: number }>()
const emit = defineEmits<{ round: [ok: boolean]; meta: [text: string] }>()

const R = 64
const LENGTH = 2 * Math.PI * R
const letter = props.settings.keys[Math.floor(Math.random() * props.settings.keys.length)] ?? 'E'
const spent = ref(0)
let done = false

function end(ok: boolean) {
  if (done) return
  done = true
  stop()
  emit('round', ok)
}

const stop = startTicker((_, elapsed) => {
  spent.value = Math.min(1, elapsed / props.settings.time)
  if (spent.value >= 1) { end(false); return false }
})

function onKey(event: KeyboardEvent) {
  if (done || event.repeat || event.key.length !== 1) return
  event.preventDefault()
  end(event.key.toUpperCase() === letter)
}

onMounted(() => { window.addEventListener('keydown', onKey); emit('meta', '') })
onBeforeUnmount(() => { done = true; stop(); window.removeEventListener('keydown', onKey) })
</script>

<template>
  <div class="kc">
    <svg width="160" height="160" viewBox="-80 -80 160 160">
      <circle :r="R" class="face" />
      <circle :r="R" class="time" :stroke-dasharray="LENGTH" :stroke-dashoffset="LENGTH * spent" transform="rotate(-90)" />
      <text y="14" class="letter" data-test="letter">{{ letter }}</text>
    </svg>
  </div>
</template>

<style scoped>
.kc { display: grid; place-items: center; }
.face { fill: var(--color-bg-muted); stroke: var(--color-border); }
.time { fill: none; stroke: var(--accent); stroke-width: 5; stroke-linecap: round; }
.letter { fill: var(--color-text-primary); font-family: var(--font-mono, ui-monospace, monospace); font-size: 40px; font-weight: 800; text-anchor: middle; }
</style>
