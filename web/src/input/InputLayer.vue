<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import DialogShell from '@/components/DialogShell.vue'
import { t } from '@/utils/locale'
import { layerAbove } from '@/utils/layers'
import Field from './fields/Field.vue'
import { useInputStore } from './store'

const store = useInputStore()

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && store.current?.allowCancel && !layerAbove('input')) store.cancel()
}

function onEnter(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (target.tagName === 'INPUT') store.submit()
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="layer" :class="{ open: !!store.current }">
    <div v-if="store.current" class="overlay">
      <DialogShell :title="store.current.title" :size="store.current.size" :closable="store.current.allowCancel" @close="store.cancel()">
        <form class="form" novalidate @submit.prevent="store.submit()" @keydown.enter="onEnter">
          <p v-if="store.current.subtitle" class="sub">{{ store.current.subtitle }}</p>
          <Field
            v-for="(row, i) in store.current.rows"
            :key="i"
            v-model="store.values[i]"
            :row="row"
            :error="store.errors[i]"
          />
        </form>
        <template #footer>
          <button
            v-if="store.current.allowCancel"
            type="button"
            class="btn ghost"
            data-test="cancel"
            @click="store.cancel()"
          >
            {{ t('input.cancel') }}
          </button>
          <button type="button" class="btn primary" data-test="submit" @click="store.submit()">{{ t('input.submit') }}</button>
        </template>
      </DialogShell>
    </div>
  </div>
</template>

<style scoped>
.layer { position: fixed; inset: 0; pointer-events: none; zoom: var(--ui-scale, 1); opacity: var(--ui-opacity, 1); }
.layer.open { pointer-events: auto; }
.overlay { position: absolute; inset: 0; display: grid; place-items: center; background: rgb(0 0 0 / 0.5); pointer-events: auto; }
.sub { margin: 0 0 16px; padding-bottom: 14px; border-bottom: 1px solid var(--color-border); font-size: 13px; color: var(--color-text-muted); }
</style>
