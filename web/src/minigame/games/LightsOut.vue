<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { t } from '@/utils/locale'
import type { Settings } from '../presets'
import { scrambleLights, toggleLights } from '../logic'

const props = defineProps<{ settings: Settings['lightsOut']; round: number }>()
const emit = defineEmits<{ round: [ok: boolean]; meta: [text: string] }>()

const size = props.settings.size
const grid = ref(scrambleLights(size, props.settings.presses))
let moves = 0
let done = false

function press(i: number) {
  if (done) return
  grid.value = toggleLights(grid.value, size, i)
  moves++
  emit('meta', t('minigame.lightsOut.moves', moves))
  if (grid.value.every((v) => !v)) { done = true; emit('round', true) }
}

onMounted(() => emit('meta', t('minigame.lightsOut.moves', 0)))
</script>

<template>
  <div class="lo" :style="{ gridTemplateColumns: `repeat(${size}, 46px)` }">
    <button
      v-for="(on, i) in grid"
      :key="i"
      type="button"
      class="cell"
      :class="{ on: !!on }"
      data-test="cell"
      @click="press(i)"
    />
  </div>
</template>

<style scoped>
.lo { display: grid; gap: 6px; }
.cell { width: 46px; height: 46px; padding: 0; cursor: pointer; border: 1px solid var(--color-border); border-radius: calc(6px * var(--ui-radius-k, 1)); background: var(--color-bg-muted); transition: background-color 0.12s, border-color 0.12s, box-shadow 0.12s, filter 0.12s; }
.cell:hover { filter: brightness(1.25); }
.cell.on { background: color-mix(in srgb, var(--accent) 70%, #000); border-color: var(--accent); box-shadow: 0 0 14px color-mix(in srgb, var(--accent) 50%, transparent); }
</style>
