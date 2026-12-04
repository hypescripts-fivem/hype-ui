<script setup lang="ts">
import type { Position } from '@/theme/schema'
import { t } from '@/utils/locale'

const props = defineProps<{ modelValue: Position | null; auto?: boolean; test: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: Position | null] }>()

const GRID: (Position | null)[] = [
  'top-left', 'top-center', 'top-right',
  'center-left', null, 'center-right',
  'bottom-left', 'bottom-center', 'bottom-right',
]
</script>

<template>
  <div class="flex items-center gap-4">
    <div class="map">
      <template v-for="(spot, i) in GRID" :key="i">
        <button
          v-if="spot"
          type="button"
          class="spot"
          :class="{ on: props.modelValue === spot }"
          :title="spot"
          :aria-label="spot"
          :data-test="`${test}-${spot}`"
          @click="emit('update:modelValue', spot)"
        ><i /></button>
        <span v-else />
      </template>
    </div>
    <div class="flex flex-col items-start gap-2">
      <code v-if="props.modelValue" class="font-mono text-xs text-text-primary">{{ props.modelValue }}</code>
      <button
        v-if="auto"
        type="button"
        class="auto"
        :class="{ on: props.modelValue === null }"
        :data-test="`${test}-auto`"
        @click="emit('update:modelValue', null)"
      >{{ t('settings.position_auto') }}</button>
    </div>
  </div>
</template>

<style scoped>
.map { display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr); width: 168px; height: 94px; padding: 4px; background: var(--color-bg-base); border: 1px solid var(--color-border); border-radius: calc(8px * var(--ui-radius-k, 1)); }
.spot { display: grid; place-items: center; padding: 0; border: 0; background: none; cursor: pointer; border-radius: calc(4px * var(--ui-radius-k, 1)); }
.spot i { width: 22px; height: 8px; border-radius: 999px; background: var(--color-bg-muted-hover); transition: background-color 0.12s, width 0.12s; }
.spot:hover i { background: var(--color-text-faint); }
.spot.on i { width: 30px; background: var(--accent); }
.auto { padding: 3px 9px; font-size: 11px; color: var(--color-text-muted); border: 1px solid var(--color-border); border-radius: 999px; background: none; cursor: pointer; }
.auto:hover { color: var(--color-text-primary); }
.auto.on { color: var(--color-text-primary); border-color: var(--color-text-muted); background: var(--color-bg-muted); }
</style>
