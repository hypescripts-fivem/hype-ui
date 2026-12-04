<script setup lang="ts">
import { computed } from 'vue'
import { useNotifyStore } from './store'
import type { Position } from '@/theme/schema'
import Ox from './styles/Ox.vue'
import Island from './styles/Island.vue'
import Ribbon from './styles/Ribbon.vue'
import Ring from './styles/Ring.vue'

const store = useNotifyStore()

const POSITIONS: Position[] = [
  'top-left', 'top-center', 'top-right', 'center-left', 'center-right',
  'bottom-left', 'bottom-center', 'bottom-right',
]
const STYLES = { ox: Ox, island: Island, ribbon: Ribbon, ring: Ring }

const stacks = computed(() =>
  POSITIONS.map((position) => ({ position, items: store.items.filter((item) => item.position === position) })),
)
</script>

<template>
  <div class="layer">
    <TransitionGroup v-for="stack in stacks" :key="stack.position" name="nt" tag="div" :class="['stack', stack.position]">
      <component :is="STYLES[item.style]" v-for="item in stack.items" :key="item.id" :item="item" />
    </TransitionGroup>
  </div>
</template>

<style scoped>
.layer { position: fixed; inset: 0; pointer-events: none; zoom: var(--ui-scale, 1); opacity: var(--ui-opacity, 1); }
.stack { position: absolute; display: flex; flex-direction: column; gap: 10px; pointer-events: none; }
.top-left { top: 16px; left: 16px; align-items: flex-start; }
.top-center { top: 16px; left: 50%; transform: translateX(-50%); align-items: center; }
.top-right { top: 16px; right: 16px; align-items: flex-end; }
.center-left { top: 30%; left: 0; align-items: flex-start; }
.center-right { top: 50%; right: 16px; transform: translateY(-50%); align-items: flex-end; }
.bottom-left { bottom: 28px; left: 16px; align-items: flex-start; flex-direction: column-reverse; }
.bottom-center { bottom: 28px; left: 50%; transform: translateX(-50%); align-items: center; flex-direction: column-reverse; }
.bottom-right { bottom: 28px; right: 16px; align-items: flex-end; flex-direction: column-reverse; }

.nt-move { transition: transform 0.3s ease; }
.nt-leave-active { position: absolute; width: max-content; transition: opacity 0.25s ease, transform 0.25s ease; }
.nt-leave-to { opacity: 0; transform: scale(0.9); }
</style>
