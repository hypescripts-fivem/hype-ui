<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useProgressStore } from './store'
import type { Position } from '@/theme/schema'
import Island from './styles/Island.vue'
import Segments from './styles/Segments.vue'
import Line from './styles/Line.vue'

const store = useProgressStore()
const STYLES = { island: Island, segments: Segments, line: Line }

const progress = ref(0)
let raf = 0

function tick() {
  const item = store.current
  if (!item) return
  progress.value = Math.min(1, (Date.now() - item.startedAt) / item.duration)
  if (progress.value < 1) raf = requestAnimationFrame(tick)
}

watch(
  () => store.current?.id,
  (id) => {
    cancelAnimationFrame(raf)
    if (id) {
      progress.value = 0
      tick()
    }
  },
  { immediate: true },
)

const lastPosition = ref<Position>('bottom-center')
watch(() => store.current?.position, (p) => { if (p) lastPosition.value = p }, { immediate: true })

onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <div class="layer">
    <div :class="['anchor', store.current?.position ?? lastPosition]">
      <Transition name="pg">
        <component :is="STYLES[store.current.style]" v-if="store.current" :key="store.current.id" :item="store.current" :progress="progress" />
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.layer { position: fixed; inset: 0; pointer-events: none; zoom: var(--ui-scale, 1); opacity: var(--ui-opacity, 1); }
.anchor { position: absolute; display: grid; pointer-events: none; }
.anchor > * { grid-area: 1 / 1; }
.top-left { top: 16px; left: 16px; }
.top-center { top: 16px; left: 50%; transform: translateX(-50%); }
.top-right { top: 16px; right: 16px; }
.center-left { top: 50%; left: 16px; transform: translateY(-50%); }
.center-right { top: 50%; right: 16px; transform: translateY(-50%); }
.bottom-left { bottom: 28px; left: 16px; }
.bottom-center { bottom: 28px; left: 50%; transform: translateX(-50%); }
.bottom-right { bottom: 28px; right: 16px; }
.pg-leave-active { transition: opacity 0.3s ease; }
.pg-leave-to { opacity: 0; }
</style>
