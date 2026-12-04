<script setup lang="ts">
import { computed } from 'vue'
import { Checkbox, ColorPicker, DatePicker, Inputs, MultiSelectMenu, SelectMenu, Slider, Textarea } from '@vezironi/veyra-ui'
import Icon from '@/components/Icon.vue'
import type { InputRow } from '../normalize'
import type { FieldState } from '../store'

const props = defineProps<{ row: InputRow; modelValue: FieldState; error?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: FieldState] }>()

const set = (v: FieldState) => emit('update:modelValue', v)

const text = computed(() => (typeof props.modelValue === 'string' || typeof props.modelValue === 'number' ? props.modelValue : ''))
const list = computed(() => (Array.isArray(props.modelValue) ? (props.modelValue as string[]) : []))
const range = computed(() => (Array.isArray(props.modelValue) ? (props.modelValue as (Date | null)[]) : [null, null]))

function setText(v: string | number | undefined) {
  const s = v === undefined ? '' : String(v)
  set(props.row.maxLength ? s.slice(0, props.row.maxLength) : s)
}

function setNumber(v: string | number | undefined) {
  const n = typeof v === 'number' ? v : v === undefined || v === '' ? NaN : Number(v)
  set(Number.isFinite(n) ? n : undefined)
}

function setMulti(v: string[]) {
  const max = props.row.maxSelectedValues
  set(max && v.length > max ? v.slice(0, max) : v)
}

function setRange(index: 0 | 1, d: Date | null) {
  const next = [...range.value]
  next[index] = d
  set(next)
}
</script>

<template>
  <div class="f" data-test="field">
    <label v-if="row.type !== 'checkbox'" class="lbl">
      <span v-if="row.icon" class="ic"><Icon :name="row.icon" /></span>{{ row.label }}<em v-if="row.required">*</em>
    </label>
    <p v-if="row.description && row.type !== 'checkbox'" class="desc">{{ row.description }}</p>

    <Inputs v-if="row.type === 'input'" size="md" :type="row.password ? 'password' : 'text'" :model-value="text" :placeholder="row.placeholder" :disabled="row.disabled" @update:model-value="setText" />
    <Inputs v-else-if="row.type === 'number'" size="md" type="number" :model-value="typeof modelValue === 'number' ? modelValue : undefined" :min="row.min" :max="row.max" :step="row.step" :placeholder="row.placeholder" :disabled="row.disabled" @update:model-value="setNumber" />
    <Textarea v-else-if="row.type === 'textarea'" size="md" :rows="3" :model-value="String(text)" :maxlength="row.maxLength" :placeholder="row.placeholder" :disabled="row.disabled" @update:model-value="set" />
    <Checkbox v-else-if="row.type === 'checkbox'" :model-value="modelValue === true" :label="row.label + (row.required ? ' *' : '')" :disabled="row.disabled" @update:model-value="set" />
    <SelectMenu v-else-if="row.type === 'select'" size="md" :options="row.options" :model-value="String(text)" :placeholder="row.placeholder" :disabled="row.disabled" @update:model-value="(v) => set(v ?? '')" />
    <MultiSelectMenu v-else-if="row.type === 'multi-select'" size="md" :options="row.options" :model-value="list" :placeholder="row.placeholder" :disabled="row.disabled" @update:model-value="setMulti" />
    <Slider v-else-if="row.type === 'slider'" :model-value="typeof modelValue === 'number' ? modelValue : 0" :min="row.min ?? 0" :max="row.max ?? 100" :step="row.step ?? 1" :disabled="row.disabled" @update:model-value="set" />
    <DatePicker v-else-if="row.type === 'date'" size="md" :model-value="modelValue instanceof Date ? modelValue : null" :placeholder="row.placeholder" :disabled="row.disabled" @update:model-value="set" />
    <div v-else-if="row.type === 'date-range'" class="range">
      <DatePicker size="md" :model-value="range[0] ?? null" :disabled="row.disabled" @update:model-value="(d) => setRange(0, d)" />
      <DatePicker size="md" :model-value="range[1] ?? null" :disabled="row.disabled" @update:model-value="(d) => setRange(1, d)" />
    </div>
    <input v-else-if="row.type === 'time'" class="time" type="time" :value="String(text)" :disabled="row.disabled" @input="set(($event.target as HTMLInputElement).value)" />
    <ColorPicker v-else-if="row.type === 'color'" :model-value="String(text) || '#000000'" :disabled="row.disabled" @update:model-value="set" />

    <p v-if="error" class="err" data-test="error">{{ error }}</p>
  </div>
</template>

<style scoped>
.f { margin-bottom: 16px; }
.f:last-child { margin-bottom: 0; }
.lbl { display: flex; align-items: center; gap: 6px; margin-bottom: 7px; font-size: 10.5px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: color-mix(in srgb, var(--color-text-muted) 75%, transparent); }
.lbl em { color: var(--accent); font-style: normal; }
.ic { display: inline-grid; }
.ic :deep(svg) { width: 13px; height: 13px; }
.desc { margin: -3px 0 7px; font-size: 12px; color: color-mix(in srgb, var(--color-text-muted) 70%, transparent); }
.range { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.time { width: 100%; height: 38px; padding: 0 12px; border: 1px solid var(--color-border); border-radius: calc(8px * var(--ui-radius-k, 1)); background: var(--color-bg-base); color: var(--color-text-primary); font-family: inherit; font-size: 14px; outline: none; transition: border-color 0.15s; }
.time:focus { border-color: var(--color-text-faint); }
.err { margin: 5px 0 0; font-size: 12px; color: var(--color-danger, #f87171); }
</style>
