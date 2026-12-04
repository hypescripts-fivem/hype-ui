<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { t } from '@/utils/locale'
import type { Settings } from '../presets'
import { crossingEdges, makeUntangle, toField } from '../logic'

const props = defineProps<{ settings: Settings['untangle']; round: number }>()
const emit = defineEmits<{ round: [ok: boolean]; meta: [text: string] }>()

const W = 340
const H = 240
const start = makeUntangle(props.settings.nodes, W, H)
const points = ref(start.points.map((p) => ({ ...p })))
const edges = start.edges
const field = ref<SVGSVGElement | null>(null)
const dragging = ref(-1)
let done = false

const bad = computed(() => crossingEdges(points.value, edges))

watch(() => bad.value.size, (n) => emit('meta', n ? t('minigame.untangle.crossing', n) : ''), { immediate: true })

function grab(i: number, event: Event) {
  if (done) return
  event.preventDefault()
  dragging.value = i
}

function move(event: MouseEvent) {
  if (dragging.value < 0 || !field.value) return
  points.value[dragging.value] = toField(event.clientX, event.clientY, field.value.getBoundingClientRect(), W, H)
}

function drop(event: MouseEvent) {
  if (dragging.value < 0) return
  move(event)
  dragging.value = -1
  if (bad.value.size === 0 && !done) { done = true; emit('round', true) }
}

onMounted(() => {
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', drop)
})
onBeforeUnmount(() => {
  done = true
  window.removeEventListener('pointermove', move)
  window.removeEventListener('pointerup', drop)
})
</script>

<template>
  <svg ref="field" :width="W" :height="H" :viewBox="`0 0 ${W} ${H}`" class="field">
    <line
      v-for="([a, b], i) in edges"
      :key="`e${i}`"
      class="edge"
      :class="{ bad: bad.has(i) }"
      data-test="edge"
      :x1="points[a].x" :y1="points[a].y" :x2="points[b].x" :y2="points[b].y"
    />
    <circle
      v-for="(p, i) in points"
      :key="`n${i}`"
      class="node"
      :class="{ held: dragging === i }"
      data-test="node"
      :data-i="i"
      :cx="p.x" :cy="p.y" r="10"
      @pointerdown="grab(i, $event)"
    />
  </svg>
</template>

<style scoped>
.field { display: block; touch-action: none; background: var(--color-bg-muted); border: 1px solid var(--color-border); border-radius: calc(8px * var(--ui-radius-k, 1)); }
.edge { stroke: var(--accent); stroke-width: 2.5; stroke-opacity: 0.85; stroke-linecap: round; transition: stroke 0.12s; }
.edge.bad { stroke: #f87171; }
.node { fill: var(--color-text-primary); stroke: var(--color-bg-surface); stroke-width: 3; cursor: grab; }
.node.held { cursor: grabbing; fill: var(--accent); }
</style>
