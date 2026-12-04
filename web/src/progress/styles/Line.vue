<script setup lang="ts">
import type { ProgressItem } from '../normalize'
import { t } from '@/utils/locale'

defineProps<{ item: ProgressItem; progress: number }>()
</script>

<template>
  <div class="gl">
    <div class="row">
      <b>{{ item.label }}</b>
      <span>{{ Math.round(progress * 100) }}%</span>
    </div>
    <div class="track"><div class="fill" :style="{ width: progress * 100 + '%' }" /></div>
    <div v-if="item.canCancel" class="hint"><kbd>X</kbd> {{ t('progress.cancel') }}</div>
  </div>
</template>

<style scoped>
.gl { width: 420px; color: #fff; text-shadow: 0 1px 2px #000; animation: fade 0.3s; }
.row { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; font-variant-numeric: tabular-nums; }
.row b { font-weight: 600; }
.track { height: 6px; border-radius: var(--ui-radius, 8px); background: #ffffff26; backdrop-filter: blur(6px); overflow: hidden; }
.fill { height: 100%; border-radius: inherit; background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 70%, #fff), var(--accent)); box-shadow: 0 0 12px var(--accent); }
.hint { margin-top: 8px; font-size: 11px; color: #ffffffaa; text-align: center; }
kbd { background: #fff2; border-radius: 3px; padding: 1px 5px; font-family: inherit; }
@keyframes fade { from { opacity: 0; } }
</style>
