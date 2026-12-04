import { ref } from 'vue'
import { defineStore } from 'pinia'
import { onAction, post } from '@/nui/bridge'
import { t } from '@/utils/locale'
import { normalizeInput, type InputData, type InputRow, type InputValue } from './normalize'

export type FieldState = string | number | boolean | string[] | Date | null | undefined | (Date | null)[]

const toDate = (v: unknown): Date | null => {
  if (v === true) return new Date()
  if (v instanceof Date) return v
  if (typeof v === 'number' || typeof v === 'string') {
    const d = new Date(v)
    if (!Number.isNaN(d.getTime())) return d
  }
  return null
}

function initial(row: InputRow): FieldState {
  switch (row.type) {
    case 'checkbox': return row.checked ?? row.default === true
    case 'number': return typeof row.default === 'number' ? row.default : undefined
    case 'slider': return typeof row.default === 'number' ? row.default : (row.min ?? 0)
    case 'multi-select': return Array.isArray(row.default) ? row.default.map(String) : []
    case 'date': return toDate(row.default)
    case 'date-range': return Array.isArray(row.default) ? [toDate(row.default[0]), toDate(row.default[1])] : row.default === true ? [new Date(), new Date()] : [null, null]
    case 'time': {
      if (typeof row.default === 'string' && /^\d{1,2}:\d{2}$/.test(row.default)) return row.default.padStart(5, '0')
      const d = toDate(row.default)
      if (d) return `${pad(d.getHours())}:${pad(d.getMinutes())}`
      return typeof row.default === 'string' ? row.default : ''
    }
    case 'color': return typeof row.default === 'string' ? row.default : ''
    default: return typeof row.default === 'string' || typeof row.default === 'number' ? String(row.default) : ''
  }
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0')

export function formatDate(d: Date, format = 'DD/MM/YYYY'): string {
  return format.replace(/YYYY|MM|DD|HH|mm|ss/g, (tok) => {
    switch (tok) {
      case 'YYYY': return pad(d.getFullYear(), 4)
      case 'MM': return pad(d.getMonth() + 1)
      case 'DD': return pad(d.getDate())
      case 'HH': return pad(d.getHours())
      case 'mm': return pad(d.getMinutes())
      default: return pad(d.getSeconds())
    }
  })
}

const isEmpty = (row: InputRow, v: FieldState): boolean => {
  if (row.type === 'checkbox') return v !== true
  if (row.type === 'date-range') return !Array.isArray(v) || !v[0] || !v[1]
  if (Array.isArray(v)) return v.length === 0
  return v === undefined || v === null || v === ''
}

const clamp = (n: number, min?: number, max?: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n))

const timeToDate = (hhmm: string): Date | null => {
  const m = /^(\d{1,2}):(\d{2})/.exec(hhmm)
  if (!m) return null
  const d = new Date()
  d.setHours(Number(m[1]), Number(m[2]), 0, 0)
  return d
}

function output(row: InputRow, v: FieldState): InputValue {
  const dateOut = (d: Date | null | undefined) => {
    if (!d) return null
    const ms = clamp(d.getTime(), row.minDate, row.maxDate)
    return row.returnString ? formatDate(new Date(ms), row.format) : ms
  }

  switch (row.type) {
    case 'checkbox': return v === true
    case 'number': return typeof v === 'number' && Number.isFinite(v) ? clamp(v, row.min, row.max) : null
    case 'slider': return typeof v === 'number' ? clamp(v, row.min, row.max) : null
    case 'multi-select': return Array.isArray(v) ? (v as string[]) : []
    case 'date': return dateOut(v instanceof Date ? v : null)
    case 'date-range': {
      if (!Array.isArray(v) || (!v[0] && !v[1])) return null
      return [dateOut(toDate(v[0])), dateOut(toDate(v[1]))] as string[] | number[]
    }
    case 'time': {
      const d = typeof v === 'string' ? timeToDate(v) : null
      if (!d) return null
      return row.returnString ? formatDate(d, row.format ?? 'HH:mm') : d.getTime()
    }
    case 'select':
    case 'color': return typeof v === 'string' && v !== '' ? v : null
    default: return typeof v === 'string' ? v : v == null ? null : String(v)
  }
}

export const useInputStore = defineStore('input', () => {
  const current = ref<InputData | null>(null)
  const values = ref<FieldState[]>([])
  const errors = ref<string[]>([])

  function open(data: unknown) {
    const d = normalizeInput(data)
    current.value = d
    values.value = d.rows.map(initial)
    errors.value = d.rows.map(() => '')
  }

  function close() {
    current.value = null
  }

  function submit() {
    const data = current.value
    if (!data) return

    errors.value = data.rows.map((row, i) => {
      const v = values.value[i]
      if (row.required && !row.disabled && isEmpty(row, v)) return t('input.required')
      if (row.minLength && typeof v === 'string' && v !== '' && v.length < row.minLength) return t('input.too_short', row.minLength)
      return ''
    })
    if (errors.value.some(Boolean)) return

    const id = data.id
    const result = data.rows.map((row, i) => output(row, values.value[i]))
    current.value = null
    void post('input:result', { id, values: result })
  }

  function cancel() {
    const data = current.value
    if (!data) return
    current.value = null
    void post('input:result', { id: data.id, values: null })
  }

  onAction('input:open', open)
  onAction('input:close', close)

  return { current, values, errors, open, close, submit, cancel }
})
