<script setup lang="ts">
import Icon from '@/components/Icon.vue'
import type { ProgressItem } from '../normalize'

defineProps<{ item: ProgressItem; progress: number }>()
</script>

<template>
  <div class="island">
    <div class="ic"><Icon :name="item.icon ?? 'hourglass'" /></div>
    <b>{{ item.label }}</b>
    <div class="mini"><i :style="{ width: progress * 100 + '%' }" /></div>
    <span class="pct">{{ Math.round(progress * 100) }}%</span>
  </div>
</template>

<style scoped>
.island { background: #000; color: #fff; border-radius: 24px; height: 40px; display: flex; align-items: center; gap: 10px; padding: 0 16px 0 6px; box-shadow: 0 8px 24px #000a; min-width: 330px; white-space: nowrap; animation: grow 0.5s cubic-bezier(0.3, 1.4, 0.4, 1); }
.ic { width: 30px; height: 30px; border-radius: 50%; background: color-mix(in srgb, var(--accent) 20%, transparent); color: var(--accent); display: grid; place-items: center; flex: none; }
.ic :deep(svg) { width: 15px; height: 15px; }
b { font-size: 13px; }
.mini { flex: 1; height: 4px; border-radius: 2px; background: #ffffff1f; overflow: hidden; min-width: 90px; }
.mini i { display: block; height: 100%; background: var(--accent); }
.pct { margin-left: auto; font-size: 12px; color: var(--accent); font-variant-numeric: tabular-nums; }
@keyframes grow { from { transform: scaleX(0.35); opacity: 0.5; } }
</style>
