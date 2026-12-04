<script setup lang="ts">
import { computed } from 'vue'
import type { NotifyItem } from '../normalize'
import { colorOf } from '../meta'
import { t } from '@/utils/locale'

const props = defineProps<{ item: NotifyItem }>()
const label = computed(() => t(`notify.label.${props.item.type}`))
</script>

<template>
  <div class="ribbon" :style="{ '--c': colorOf(item), ...(item.css ?? {}) }">
    <small>{{ label }}</small>
    <b v-if="item.title">{{ item.title }}</b>
    <span v-if="item.message">{{ item.message }}</span>
  </div>
</template>

<style scoped>
.ribbon { position: relative; padding: 12px 60px 12px 26px; color: #fff; min-width: 360px; pointer-events: auto; background: linear-gradient(90deg, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.6) 70%, transparent); animation: rIn 0.45s cubic-bezier(0.2, 0.9, 0.3, 1); }
.ribbon::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 5px; background: var(--c); }
small { display: block; margin-bottom: 2px; font-weight: 800; letter-spacing: 3px; font-size: 10px; color: var(--c); }
b { display: block; font-size: 18px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 800; }
span { display: block; font-size: 12px; color: #bbb; margin-top: 2px; }
@keyframes rIn { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
</style>
