import { asBool, asList, asNumber, asRecord, asString } from '@/nui/normalize'

export type RowType = 'input' | 'number' | 'checkbox' | 'select' | 'slider' | 'multi-select' | 'date' | 'date-range' | 'time' | 'textarea' | 'color'
export type InputSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export interface InputRow {
  type: RowType
  label: string
  description?: string
  placeholder?: string
  icon?: string
  default?: unknown
  required: boolean
  disabled: boolean
  password: boolean
  options: { value: string; label: string }[]
  min?: number
  max?: number
  step?: number
  minLength?: number
  maxLength?: number
  checked?: boolean
  format?: string
  returnString: boolean
  clearable: boolean
  searchable: boolean
  maxSelectedValues?: number
  minDate?: number
  maxDate?: number
}

export interface InputData {
  id: number
  title: string
  subtitle?: string
  rows: InputRow[]
  allowCancel: boolean
  size: InputSize
}

export type InputValue = string | number | boolean | string[] | number[] | null

const TYPES: RowType[] = ['input', 'number', 'checkbox', 'select', 'slider', 'multi-select', 'date', 'date-range', 'time', 'textarea', 'color']
const SIZES: InputSize[] = ['xs', 'sm', 'md', 'lg', 'xl']

const isDate = (type: string) => type === 'date' || type === 'date-range'
const optNum = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
const optStr = (v: unknown): string | undefined => asString(v) || undefined

function normalizeRow(row: unknown): InputRow {
  const raw = typeof row === 'string' ? { label: row } : asRecord<Record<string, unknown>>(row)
  const type = asString(raw.type)

  return {
    type: (TYPES as string[]).includes(type) ? (type as RowType) : 'input',
    label: asString(raw.label),
    description: optStr(raw.description),
    placeholder: optStr(raw.placeholder),
    icon: optStr(raw.icon),
    default: raw.default,
    required: asBool(raw.required, false),
    disabled: asBool(raw.disabled, false),
    password: asBool(raw.password, false),
    options: asList<unknown>(raw.options).map((o) => {
      const r = asRecord<Record<string, unknown>>(o)
      const value = asString(r.value)
      return { value, label: asString(r.label) || value }
    }),
    min: optNum(raw.min),
    max: optNum(raw.max),
    step: optNum(raw.step),
    minLength: optNum(raw.minLength),
    maxLength: optNum(raw.maxLength),
    checked: typeof raw.checked === 'boolean' ? raw.checked : undefined,
    format: optStr(raw.format),
    returnString: asBool(raw.returnString, false),
    clearable: asBool(raw.clearable, false),
    searchable: asBool(raw.searchable, false),
    maxSelectedValues: optNum(raw.maxSelectedValues),
    minDate: optNum(raw.minDate) ?? (isDate(type) ? optNum(raw.min) : undefined),
    maxDate: optNum(raw.maxDate) ?? (isDate(type) ? optNum(raw.max) : undefined),
  }
}

export function normalizeInput(data: unknown): InputData {
  const raw = asRecord<Record<string, unknown>>(data)
  const size = asString(raw.size)
  const rows = Array.isArray(raw.rows) ? raw.rows : raw.options

  return {
    id: asNumber(raw.id),
    title: asString(raw.heading) || asString(raw.title),
    subtitle: optStr(raw.subtitle),
    rows: asList<unknown>(rows).map(normalizeRow),
    allowCancel: asBool(raw.allowCancel, true),
    size: (SIZES as string[]).includes(size) ? (size as InputSize) : 'sm',
  }
}
