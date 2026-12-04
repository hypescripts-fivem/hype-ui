<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import DialogShell from '@/components/DialogShell.vue'
import Icon from '@/components/Icon.vue'
import { useThemeStore } from '@/stores/theme'
import { t } from '@/utils/locale'
import { layerAbove } from '@/utils/layers'
import { TYPE_COLOR, TYPE_ICON } from '@/notify/meta'
import { renderMarkdown } from './markdown'
import { useAlertStore } from './store'

const store = useAlertStore()
const themeStore = useThemeStore()
const minimal = computed(() => (themeStore.theme.alert?.style ?? 'minimal') === 'minimal')

const icon = computed(() => store.current?.icon ?? (store.current?.type ? TYPE_ICON[store.current.type] : undefined))
const iconColor = computed(() => store.current?.iconColor ?? (store.current?.type ? TYPE_COLOR[store.current.type] : undefined))
const html = computed(() => renderMarkdown(store.current?.content ?? ''))

const WIDTH = { xs: 340, sm: 400, md: 480, lg: 600, xl: 760 } as const

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && store.current && !layerAbove('alert')) store.resolve('cancel')
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="layer" :class="{ open: !!store.current }">
    <div v-if="store.current && !minimal" class="overlay">
      <DialogShell
        :title="store.current.title"
        :icon="icon"
        :icon-color="iconColor"
        :size="store.current.size"
        data-test="alert-panel"
        @close="store.resolve('cancel')"
      >
        <p class="content" v-html="html" />
        <template #footer>
          <button v-if="store.current.cancel" type="button" class="btn ghost" data-test="cancel" @click="store.resolve('cancel')">
            {{ store.current.labels.cancel || t('alert.cancel') }}
          </button>
          <button type="button" class="btn primary" data-test="confirm" @click="store.resolve('confirm')">
            {{ store.current.labels.confirm || t('alert.confirm') }}
          </button>
        </template>
      </DialogShell>
    </div>
    <div v-else-if="store.current" class="overlay">
      <div class="card" role="alertdialog" data-test="alert-minimal" :style="{ width: WIDTH[store.current.size] + 'px' }">
        <div class="hd">
          <span v-if="icon" class="ic" :style="iconColor ? { color: iconColor } : undefined"><Icon :name="icon" /></span>
          <h3>{{ store.current.title }}</h3>
        </div>
        <p class="content" v-html="html" />
        <div class="actions" :class="{ single: !store.current.cancel }">
          <button
            v-if="store.current.cancel"
            type="button"
            class="btn bordered"
            data-test="cancel"
            @click="store.resolve('cancel')"
          >
            {{ store.current.labels.cancel || t('alert.cancel') }}
          </button>
          <button type="button" class="btn tinted" data-test="confirm" @click="store.resolve('confirm')">
            {{ store.current.labels.confirm || t('alert.confirm') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.layer { position: fixed; inset: 0; pointer-events: none; zoom: var(--ui-scale, 1); opacity: var(--ui-opacity, 1); }
.layer.open { pointer-events: auto; }
.overlay { position: absolute; inset: 0; display: grid; place-items: center; background: rgb(0 0 0 / 0.5); pointer-events: auto; }

.card { max-width: 96vw; max-height: 84vh; overflow: auto; padding: 18px; background: var(--color-bg-surface); color: var(--color-text-primary); border: 1px solid var(--color-border); border-radius: calc(12px * var(--ui-radius-k, 1)); box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.6); animation: alIn 0.18s ease-out; }

.hd { display: flex; align-items: center; gap: 10px; }
.ic { flex: none; display: grid; place-items: center; color: var(--color-text-muted); }
.ic :deep(svg) { width: 18px; height: 18px; }
.ic :deep(i) { font-size: 17px; }
h3 { min-width: 0; margin: 0; overflow-wrap: anywhere; font-size: 16px; font-weight: 600; line-height: 1.3; }

.card .content { margin: 10px 0 0; font-size: 14px; line-height: 1.55; color: var(--color-text-muted); }
.content { margin: 0; }
.content :deep(strong) { font-weight: 600; color: var(--color-text-primary); }
.content :deep(code) { padding: 1px 5px; border-radius: calc(4px * var(--ui-radius-k, 1)); background: var(--color-bg-muted); font-family: var(--font-mono, monospace); font-size: 12.5px; }

.actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 18px; }
.actions.single { grid-template-columns: 1fr; }
.btn { display: inline-flex; align-items: center; justify-content: center; height: 36px; padding: 0 14px; border-radius: calc(8px * var(--ui-radius-k, 1)); font-family: inherit; font-size: 14px; font-weight: 500; cursor: pointer; transition: background-color 0.15s, border-color 0.15s, color 0.15s; }
.btn.bordered { background: transparent; border: 1px solid var(--color-border); color: var(--color-text-primary); }
.btn.bordered:hover { background: var(--color-bg-muted); border-color: color-mix(in srgb, var(--color-text-faint) 60%, transparent); }
.btn.tinted { background: color-mix(in srgb, var(--accent) 18%, transparent); border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent); color: color-mix(in srgb, var(--accent) 65%, #fff); }
.btn.tinted:hover { background: color-mix(in srgb, var(--accent) 28%, transparent); }

@keyframes alIn { from { opacity: 0; transform: translateY(6px); } }
</style>
