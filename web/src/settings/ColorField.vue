<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { hexToHsv, hsvToHex, normalizeHex, type Hsv } from './color'

const props = defineProps<{ modelValue: string; label: string; test: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const text = ref(props.modelValue.toUpperCase())
const hsv = ref<Hsv>(hexToHsv(props.modelValue))

watch(() => props.modelValue, (value) => {
  if (normalizeHex(text.value) !== value) text.value = value.toUpperCase()
  if (hsvToHex(hsv.value) !== value) hsv.value = hexToHsv(value)
})

function onText(event: Event) {
  text.value = (event.target as HTMLInputElement).value
  const hex = normalizeHex(text.value)
  if (hex && hex !== props.modelValue) emit('update:modelValue', hex)
}

function setHsv(next: Hsv) {
  hsv.value = next
  const hex = hsvToHex(next)
  if (hex !== props.modelValue) emit('update:modelValue', hex)
}

const open = ref(false)
const above = ref(false)
const root = ref<HTMLElement>()

function toggle() {
  if (open.value) return close()
  const rect = root.value?.getBoundingClientRect()
  const area = root.value?.closest('[data-scroll]')?.getBoundingClientRect()
  const floor = area ? area.bottom - 90 : window.innerHeight
  above.value = !!rect && rect.bottom + 230 > floor
  open.value = true
  window.addEventListener('keydown', onKey, true)
  document.addEventListener('pointerdown', onOutside, true)
}

function close() {
  open.value = false
  window.removeEventListener('keydown', onKey, true)
  document.removeEventListener('pointerdown', onOutside, true)
}

function onKey(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  event.preventDefault()
  event.stopImmediatePropagation()
  close()
}

function onOutside(event: Event) {
  if (!root.value?.contains(event.target as Node)) close()
}

function drag(event: PointerEvent, apply: (x: number, y: number) => void) {
  const el = event.currentTarget as HTMLElement
  const at = (e: PointerEvent) => {
    const r = el.getBoundingClientRect()
    apply(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)))
  }
  at(event)
  el.setPointerCapture?.(event.pointerId)
  const move = (e: PointerEvent) => at(e)
  const up = () => {
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerup', up)
    el.removeEventListener('pointercancel', up)
  }
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerup', up)
  el.addEventListener('pointercancel', up)
}

const onPlane = (e: PointerEvent) => drag(e, (x, y) => setHsv({ ...hsv.value, s: x, v: 1 - y }))
const onHue = (e: PointerEvent) => drag(e, (x) => setHsv({ ...hsv.value, h: x * 360 }))

function nudge(event: KeyboardEvent, key: 'sv' | 'h') {
  const step = event.shiftKey ? 0.1 : 0.02
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key]
  if (!d) return
  event.preventDefault()
  const c = hsv.value
  if (key === 'h') setHsv({ ...c, h: Math.min(360, Math.max(0, c.h + d[0] * step * 360)) })
  else setHsv({ ...c, s: Math.min(1, Math.max(0, c.s + d[0] * step)), v: Math.min(1, Math.max(0, c.v + d[1] * step)) })
}

onBeforeUnmount(close)
</script>

<template>
  <div ref="root" class="cf" :data-test="test">
    <button
      type="button"
      class="sw"
      :style="{ background: modelValue }"
      :aria-label="label"
      :aria-expanded="open"
      :data-test="`${test}-swatch`"
      @click="toggle"
    />
    <input
      :value="text"
      class="hex"
      maxlength="7"
      spellcheck="false"
      :aria-label="label"
      :data-test="`${test}-hex`"
      @input="onText"
      @blur="text = modelValue.toUpperCase()"
    >
    <div v-if="open" class="pop" :class="{ above }" :data-test="`${test}-picker`">
      <div
        class="plane"
        tabindex="0"
        role="slider"
        :aria-label="label"
        :style="{ background: `hsl(${hsv.h} 100% 50%)` }"
        :data-test="`${test}-plane`"
        @pointerdown="onPlane"
        @keydown="nudge($event, 'sv')"
      >
        <i class="knob" :style="{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: modelValue }" />
      </div>
      <div
        class="hue"
        tabindex="0"
        role="slider"
        :aria-valuemin="0"
        :aria-valuemax="360"
        :aria-valuenow="Math.round(hsv.h)"
        :data-test="`${test}-hue`"
        @pointerdown="onHue"
        @keydown="nudge($event, 'h')"
      >
        <i class="knob" :style="{ left: `${(hsv.h / 360) * 100}%`, background: `hsl(${hsv.h} 100% 50%)` }" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.cf { position: relative; display: flex; align-items: center; gap: 8px; }
.sw { width: 34px; height: 34px; flex: none; cursor: pointer; border: 1px solid var(--color-border); border-radius: calc(8px * var(--ui-radius-k, 1)); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.06); }
.sw:focus-visible, .hex:focus, .plane:focus-visible, .hue:focus-visible { outline: 2px solid var(--color-text-muted); outline-offset: 2px; }
.hex { width: 104px; height: 34px; padding: 0 12px; font-family: var(--font-mono, ui-monospace, monospace); font-size: 12.5px; letter-spacing: 0.04em; color: var(--color-text-primary); background: var(--color-bg-base); border: 1px solid var(--color-border); border-radius: calc(8px * var(--ui-radius-k, 1)); }
.hex:focus { outline-offset: 0; }

.pop { position: absolute; top: calc(100% + 8px); right: 112px; z-index: 30; display: flex; flex-direction: column; gap: 12px; width: 220px; padding: 12px; background: var(--color-bg-surface); border: 1px solid var(--color-border); border-radius: calc(12px * var(--ui-radius-k, 1)); box-shadow: 0 16px 32px -12px rgb(0 0 0 / 0.6); }
.pop.above { top: auto; bottom: calc(100% + 8px); }
.plane { position: relative; height: 132px; cursor: crosshair; touch-action: none; border-radius: calc(8px * var(--ui-radius-k, 1)); }
.plane::before, .plane::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
.plane::before { background: linear-gradient(to right, #fff, transparent); }
.plane::after { background: linear-gradient(to top, #000, transparent); }
.hue { position: relative; height: 12px; cursor: pointer; touch-action: none; border-radius: 999px; background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }
.knob { position: absolute; z-index: 1; width: 16px; height: 16px; border: 2px solid #fff; border-radius: 50%; transform: translate(-50%, -50%); box-shadow: 0 0 0 1px rgb(0 0 0 / 0.35); pointer-events: none; }
.hue .knob { top: 50%; }
</style>
