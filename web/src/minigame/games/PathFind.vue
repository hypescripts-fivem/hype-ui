<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Settings } from '../presets'
import { spreadPoints } from '../logic'
import { startTicker } from '../ticker'

const props = defineProps<{ settings: Settings['pathFind']; round: number }>()
const emit = defineEmits<{ round: [ok: boolean]; meta: [text: string] }>()

const W = 320
const H = 220
const points = spreadPoints(props.settings.points, W, H, 46)
const next = ref(0)
const wrong = ref(-1)
const left = ref(1)
let done = false

function end(ok: boolean) {
  if (done) return
  done = true
  stop()
  emit('round', ok)
}

const stop = startTicker((_, elapsed) => {
  left.value = Math.max(0, 1 - elapsed / props.settings.time)
  if (elapsed >= props.settings.time) { end(false); return false }
})

function hit(i: number) {
  if (done) return
  if (i !== next.value) { wrong.value = i; end(false); return }
  next.value++
  emit('meta', `${next.value}/${points.length}`)
  if (next.value >= points.length) end(true)
}

onMounted(() => emit('meta', `0/${points.length}`))
onBeforeUnmount(() => { done = true; stop() })
</script>

<template>
  <div class="pf">
    <svg :width="W" :height="H" :viewBox="`0 0 ${W} ${H}`" class="field">
      <line
        v-for="i in next - 1"
        :key="`l${i}`"
        class="link"
        data-test="link"
        :x1="points[i - 1].x" :y1="points[i - 1].y" :x2="points[i].x" :y2="points[i].y"
      />
      <g
        v-for="(p, i) in points"
        :key="i"
        class="pt"
        :class="{ done: i < next, bad: i === wrong }"
        data-test="point"
        :data-i="i"
        @click="hit(i)"
      >
        <circle :cx="p.x" :cy="p.y" r="15" />
        <text :x="p.x" :y="p.y + 4.5">{{ i + 1 }}</text>
      </g>
    </svg>
    <div class="timer"><i :style="{ transform: `scaleX(${left})` }" /></div>
  </div>
</template>

<style scoped>
.field { display: block; background: var(--color-bg-muted); border: 1px solid var(--color-border); border-radius: calc(8px * var(--ui-radius-k, 1)); }
.link { stroke: var(--accent); stroke-width: 3; stroke-linecap: round; }
.pt { cursor: pointer; }
.pt circle { fill: var(--color-bg-muted-hover); stroke: color-mix(in srgb, var(--color-text-faint) 60%, transparent); transition: fill 0.12s, stroke 0.12s; }
.pt:hover circle { stroke: var(--accent); }
.pt.done circle { fill: var(--accent); stroke: var(--accent); }
.pt.bad circle { stroke: #f87171; stroke-width: 2; }
.pt text { fill: var(--color-text-primary); font-family: var(--font-mono, ui-monospace, monospace); font-size: 12px; font-weight: 700; text-anchor: middle; pointer-events: none; }
.timer { height: 3px; margin-top: 12px; overflow: hidden; border-radius: 2px; background: var(--color-bg-muted-hover); }
.timer i { display: block; height: 100%; background: var(--accent); transform-origin: left; }
</style>
