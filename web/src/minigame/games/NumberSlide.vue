<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Settings } from '../presets'
import { startTicker } from '../ticker'

const props = defineProps<{ settings: Settings['numberSlide']; round: number; rounds: number }>()
const emit = defineEmits<{ round: [ok: boolean]; meta: [text: string] }>()

const WIDTH = 360
const HIT = 60
const NOTE = 36
const FIRST = 400

interface Note { id: number; x: number; key: number; state: '' | 'ok' | 'bad' }
const notes = ref<Note[]>([])
let spawned = 0
let resolved = 0
let nextAt = FIRST
let done = false

const total = () => Math.max(1, props.rounds || 1)

function settle(note: Note, ok: boolean) {
  note.state = ok ? 'ok' : 'bad'
  setTimeout(() => { notes.value = notes.value.filter((n) => n !== note) }, 150)
  resolved++
  emit('meta', `${resolved}/${total()}`)
  emit('round', ok)
  if (!ok || resolved >= total()) { done = true; stop() }
}

const stop = startTicker((dt, elapsed) => {
  for (const note of notes.value) {
    if (note.state) continue
    note.x -= props.settings.speed * dt
    if (note.x < HIT - props.settings.zone / 2 - NOTE / 2) { settle(note, false); if (done) return false }
  }
  if (spawned < total() && elapsed >= nextAt) {
    notes.value.push({ id: spawned, x: WIDTH + 10, key: 1 + Math.floor(Math.random() * props.settings.keys), state: '' })
    spawned++
    nextAt = elapsed + props.settings.gap
  }
})

function onKey(event: KeyboardEvent) {
  if (done || event.repeat || !/^[1-9]$/.test(event.key)) return
  const note = notes.value.find((n) => !n.state)
  if (!note) return
  event.preventDefault()
  settle(note, note.key === Number(event.key) && Math.abs(note.x - HIT) <= props.settings.zone / 2 + 4)
}

onMounted(() => { window.addEventListener('keydown', onKey); emit('meta', `0/${total()}`) })
onBeforeUnmount(() => { done = true; stop(); window.removeEventListener('keydown', onKey) })
</script>

<template>
  <div class="ns" :style="{ width: WIDTH + 'px' }">
    <div class="zone" :style="{ left: HIT - settings.zone / 2 + 'px', width: settings.zone + 'px' }" />
    <div
      v-for="note in notes"
      :key="note.id"
      class="note"
      :class="note.state"
      data-test="note"
      :style="{ left: note.x + 'px' }"
    >{{ note.key }}</div>
  </div>
</template>

<style scoped>
.ns { position: relative; height: 64px; overflow: hidden; background: var(--color-bg-muted); border: 1px solid var(--color-border); border-radius: calc(8px * var(--ui-radius-k, 1)); }
.zone { position: absolute; top: 0; bottom: 0; background: color-mix(in srgb, var(--accent) 20%, transparent); border-left: 2px solid var(--accent); border-right: 2px solid var(--accent); }
.note { position: absolute; top: 13px; width: 36px; height: 36px; margin-left: -18px; display: grid; place-items: center; border: 1px solid var(--color-border); border-radius: calc(6px * var(--ui-radius-k, 1)); background: var(--color-bg-muted-hover); font-family: var(--font-mono, ui-monospace, monospace); font-size: 16px; font-weight: 800; color: var(--color-text-primary); transition: background-color 0.1s; }
.note.ok { background: #34d399; color: #0f0f0f; }
.note.bad { background: #f87171; color: #0f0f0f; }
</style>
