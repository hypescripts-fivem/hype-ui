<script setup lang="ts">
import Icon from '@/components/Icon.vue'
import type { NotifyItem } from '../normalize'
import { colorOf, iconOf } from '../meta'

defineProps<{ item: NotifyItem }>()
</script>

<template>
  <div class="ring" :style="item.css ?? undefined">
    <div class="rc" :style="{ color: colorOf(item) }">
      <svg class="track" viewBox="0 0 36 36" width="36" height="36">
        <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-opacity="0.2" stroke-width="3" />
        <circle
          :key="item.createdAt"
          class="arc"
          cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"
          pathLength="100"
          :style="{ animationDuration: item.duration + 'ms' }"
        />
      </svg>
      <Icon :name="iconOf(item)" class="glyph" />
    </div>
    <div class="body">
      <b v-if="item.title">{{ item.title }}</b>
      <span v-if="item.message">{{ item.message }}</span>
    </div>
  </div>
</template>

<style scoped>
.ring { background: #0f0f0f; color: #a3a3a3; display: flex; align-items: center; gap: 10px; border-radius: calc(14px * var(--ui-radius-k)); padding: 8px 16px 8px 8px; border: 1px solid #1f1f1f; box-shadow: 0 6px 18px #0008; pointer-events: auto; animation: fIn 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.3); }
.rc { position: relative; width: 36px; height: 36px; flex: none; }
.track { transform: rotate(-90deg); }
.arc { stroke-dasharray: 100; stroke-dashoffset: 0; animation: drain linear forwards; }
.glyph { position: absolute; inset: 0; margin: auto; width: 16px; height: 16px; }
.body { display: flex; flex-direction: column; min-width: 0; }
b { font-size: 13px; color: #fff; }
span { font-size: 11px; }
@keyframes drain { to { stroke-dashoffset: 100; } }
@keyframes fIn { from { opacity: 0; transform: translateY(20px) scale(0.9); } }
</style>
