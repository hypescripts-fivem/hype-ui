<script setup lang="ts">
import Icon from '@/components/Icon.vue'
import type { NotifyItem } from '../normalize'
import { colorOf, iconOf } from '../meta'

defineProps<{ item: NotifyItem }>()
</script>

<template>
  <div class="ox" :style="item.css ?? undefined">
    <div class="ic" :style="{ '--c': colorOf(item) }"><Icon :name="iconOf(item)" /></div>
    <div class="body">
      <b v-if="item.title">{{ item.title }}</b>
      <span v-if="item.message">{{ item.message }}</span>
    </div>
  </div>
</template>

<style scoped>
.ox { --s-text: #fff; --s-muted: #a3a3a3; background: #0f0f0f; color: var(--s-muted); border: 1px solid #1f1f1f; width: 300px; border-radius: var(--ui-radius); padding: 10px 12px; display: flex; align-items: center; gap: 10px; box-shadow: 0 4px 12px #0006; animation: oxIn 0.3s ease-out; pointer-events: auto; }
.ic { width: 24px; height: 24px; border-radius: 50%; background: color-mix(in srgb, var(--c) 20%, transparent); color: var(--c); flex: none; display: grid; place-items: center; font-size: 12px; }
.ic :deep(svg) { width: 14px; height: 14px; }
.body { display: flex; flex-direction: column; min-width: 0; }
b { font-size: 13px; font-weight: 600; color: var(--s-text); }
span { font-size: 12px; overflow-wrap: anywhere; }
@keyframes oxIn { from { opacity: 0; transform: translateX(40px); } }
</style>
