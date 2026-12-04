<script setup lang="ts">
import Icon from '@/components/Icon.vue'
import type { NotifyItem } from '../normalize'
import { colorOf, iconOf } from '../meta'

defineProps<{ item: NotifyItem }>()
</script>

<template>
  <div class="island" :style="item.css ?? undefined">
    <div class="ic" :style="{ '--c': colorOf(item) }"><Icon :name="iconOf(item)" /></div>
    <div class="t">
      <b v-if="item.title">{{ item.title }}</b>
      <span v-if="item.message">{{ item.message }}</span>
    </div>
  </div>
</template>

<style scoped>
.island { background: #000; color: #fff; border-radius: 30px; display: flex; align-items: center; overflow: hidden; box-shadow: 0 8px 24px #000a; height: 40px; padding: 0 18px 0 5px; gap: 10px; white-space: nowrap; pointer-events: auto; animation: isl 0.55s cubic-bezier(0.3, 1.4, 0.4, 1) forwards; }
.ic { width: 30px; height: 30px; border-radius: 50%; background: color-mix(in srgb, var(--c) 20%, transparent); color: var(--c); flex: none; display: grid; place-items: center; }
.ic :deep(svg) { width: 15px; height: 15px; }
.t { display: flex; align-items: baseline; gap: 8px; animation: fadeIn 0.3s 0.3s both; }
b { font-size: 13px; }
span { font-size: 12px; color: #9a9a9f; }
@keyframes isl { 0% { max-width: 110px; height: 30px; opacity: 0.6; } 100% { max-width: 520px; height: 40px; } }
@keyframes fadeIn { from { opacity: 0; } }
</style>
