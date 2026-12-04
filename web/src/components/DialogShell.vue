<script setup lang="ts">
import { computed } from 'vue'
import { X } from '@lucide/vue'
import Icon from '@/components/Icon.vue'

const props = withDefaults(defineProps<{
  title: string
  icon?: string
  iconColor?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  closable?: boolean
}>(), { size: 'sm', closable: true })

defineEmits<{ close: [] }>()

const WIDTH = { xs: 340, sm: 410, md: 500, lg: 640, xl: 820 } as const

const tile = computed(() => {
  const c = props.iconColor ?? 'var(--accent)'
  return { color: c, background: `color-mix(in srgb, ${c} 15%, transparent)` }
})
</script>

<template>
  <div class="shell" :style="{ width: WIDTH[size] + 'px' }" role="dialog">
    <header class="hd">
      <span v-if="icon" class="ic" :style="tile"><Icon :name="icon" /></span>
      <h3>{{ title }}</h3>
      <button v-if="closable" class="x" type="button" data-test="close" @click="$emit('close')"><X /></button>
    </header>
    <div class="bd"><slot /></div>
    <footer v-if="$slots.footer" class="ft"><slot name="footer" /></footer>
  </div>
</template>

<style scoped>
.shell { display: flex; flex-direction: column; max-width: 96vw; max-height: 84vh; overflow: hidden; pointer-events: auto; background: var(--color-bg-surface); color: var(--color-text-primary); border: 1px solid var(--color-border); border-radius: calc(12px * var(--ui-radius-k, 1)); box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.6); animation: shellIn 0.18s ease-out; }
.hd { flex: none; display: flex; align-items: center; gap: 10px; height: 50px; padding: 0 16px; border-bottom: 1px solid var(--color-border); }
.ic { flex: none; display: grid; place-items: center; width: 30px; height: 30px; border-radius: calc(6px * var(--ui-radius-k, 1)); }
.ic :deep(svg) { width: 16px; height: 16px; }
.ic :deep(i) { font-size: 15px; }
h3 { flex: 1; min-width: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; font-weight: 600; }
.x { flex: none; display: grid; place-items: center; width: 28px; height: 28px; margin-right: -6px; padding: 0; border: 0; border-radius: calc(6px * var(--ui-radius-k, 1)); background: none; color: var(--color-text-faint); cursor: pointer; transition: background-color 0.15s, color 0.15s; }
.x:hover { background: var(--color-bg-muted); color: var(--color-text-primary); }
.x svg { width: 16px; height: 16px; }
.bd { flex: 1; min-height: 0; overflow: auto; padding: 16px; font-size: 13px; line-height: 1.6; color: var(--color-text-muted); }
.ft { flex: none; display: flex; align-items: center; justify-content: flex-end; gap: 8px; height: 56px; padding: 0 16px; border-top: 1px solid var(--color-border); }

.ft :deep(.btn) { display: inline-flex; align-items: center; justify-content: center; height: 34px; padding: 0 16px; border: 0; border-radius: calc(6px * var(--ui-radius-k, 1)); font-family: inherit; font-size: 13px; font-weight: 500; cursor: pointer; transition: background-color 0.15s, color 0.15s, filter 0.15s; }
.ft :deep(.btn.ghost) { background: transparent; color: var(--color-text-muted); }
.ft :deep(.btn.ghost:hover) { background: var(--color-bg-muted); color: var(--color-text-primary); }
.ft :deep(.btn.primary) { background: var(--accent); color: #fff; font-weight: 600; }
.ft :deep(.btn.primary:hover) { filter: brightness(1.1); }

@keyframes shellIn { from { opacity: 0; transform: translateY(6px); } }
</style>
