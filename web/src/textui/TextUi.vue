<script setup lang="ts">
import { ref, watch } from 'vue'
import { useTextUiStore } from './store'
import Icon from '@/components/Icon.vue'
import type { TextUiItem } from './normalize'

const store = useTextUiStore()

const shown = ref<TextUiItem | null>(store.current)
watch(() => store.current, (item) => { if (item) shown.value = item }, { immediate: true })
</script>

<template>
  <div class="layer">
    <Transition name="tui">
      <div
        v-if="store.current && shown"
        :class="['tui', 'bg-bg-surface', shown.position]"
      >
        <div v-if="shown.icon" class="ic"><Icon :name="shown.icon!" /></div>
        <div class="body">
          <b v-if="shown.title">{{ shown.title }}</b>
          <span v-if="shown.description">{{ shown.description }}</span>
        </div>
        <kbd v-if="shown.keybind">{{ shown.keybind }}</kbd>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.layer { position: fixed; inset: 0; pointer-events: none; zoom: var(--ui-scale, 1); opacity: var(--ui-opacity, 1); }
.tui { position: absolute; display: flex; align-items: center; gap: 12px; padding: 10px 10px 10px 15px; width: max-content; max-width: 380px; border-radius: calc(11px * var(--ui-radius-k, 1)); box-shadow: 0 6px 20px #0007; }
.ic { width: 23px; height: 23px; display: grid; place-items: center; color: var(--color-text-muted); flex: none; }
.ic :deep(svg) { width: 19px; height: 19px; }
.ic :deep(i) { font-size: 17px; }
.body { display: flex; flex-direction: column; min-width: 0; }
b { font-size: 13.5px; font-weight: 500; color: color-mix(in srgb, var(--color-text-primary) 85%, transparent); }
span { font-size: 11px; color: var(--color-text-muted); overflow-wrap: anywhere; }
kbd { margin-left: 4px; margin-bottom: 2.5px; min-width: 26px; height: 26px; padding: 0 7px; border-radius: calc(6px * var(--ui-radius-k, 1)); background: var(--color-bg-muted); border: 1px solid var(--color-border); display: grid; place-items: center; font-family: inherit; font-weight: 500; font-size: 12.5px; color: var(--color-text-primary); flex: none; box-shadow: 0 2.5px 0 0 var(--color-border); }

.top-left { top: 16px; left: 16px; }
.top-center { top: 16px; left: 50%; transform: translateX(-50%); }
.top-right { top: 16px; right: 16px; }
.center-left { top: 50%; left: 16px; transform: translateY(-50%); }
.center-right { top: 50%; right: 28px; transform: translateY(-50%); }
.bottom-left { bottom: 28px; left: 16px; }
.bottom-center { bottom: 28px; left: 50%; transform: translateX(-50%); }
.bottom-right { bottom: 28px; right: 16px; }

.tui-enter-active { animation: tuiIn 0.25s ease-out; }
.tui-leave-active { transition: opacity 0.2s ease; }
.tui-leave-to { opacity: 0; }
@keyframes tuiIn { from { opacity: 0; } }
</style>
