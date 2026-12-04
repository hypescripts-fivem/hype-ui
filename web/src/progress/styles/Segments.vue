<script setup lang="ts">
import { computed } from 'vue'
import type { ProgressItem } from '../normalize'
import { t } from '@/utils/locale'

const props = defineProps<{ item: ProgressItem; progress: number }>()
const SEGMENTS = 12
const lit = computed(() => Math.round(props.progress * SEGMENTS))
</script>

<template>
  <div class="rib">
    <div class="box">
      <small>{{ t('progress.label') }}</small>
      <b>{{ item.label }}</b>
      <span v-if="item.description">{{ item.description }}</span>
      <div class="segs"><i v-for="n in SEGMENTS" :key="n" :class="{ on: n <= lit }" /></div>
    </div>
  </div>
</template>

<style scoped>
.rib { color: #fff; animation: wipe 0.45s; }
.box { position: relative; min-width: 420px; padding: 12px 70px 14px 24px; background: linear-gradient(90deg, #000000e0, #00000099 75%, transparent); }
.box::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 5px; background: var(--accent); }
small { color: var(--accent); font-weight: 800; letter-spacing: 3px; font-size: 10px; }
b { display: block; font-size: 18px; font-weight: 800; text-transform: uppercase; margin: 2px 0 8px; }
span { display: block; font-size: 12px; color: #bbb; margin: -4px 0 8px; }
.segs { display: flex; gap: 4px; }
.segs i { width: 22px; height: 8px; background: #ffffff26; transform: skewX(-20deg); border-radius: calc(var(--ui-radius, 8px) / 8); }
.segs i.on { background: var(--accent); }
@keyframes wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
</style>
