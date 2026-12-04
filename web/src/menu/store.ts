import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { onAction, post } from '@/nui/bridge'
import { normalizeMenu, normalizeOptions, type MenuData, type MenuOption } from './normalize'

export const VISIBLE_ROWS = 7
export const DEBOUNCE_MS = 100

export const useMenuStore = defineStore('menu', () => {
  const current = ref<MenuData | null>(null)
  const selected = ref(0)
  const top = ref(0)

  const pending = new Map<string, { payload: Record<string, unknown>; timer: ReturnType<typeof setTimeout> }>()

  const visible = computed(() => {
    const out: number[] = []
    current.value?.options.forEach((o, i) => { if (!o.hidden) out.push(i) })
    return out
  })

  function debounced(action: string, payload: Record<string, unknown>) {
    const old = pending.get(action)
    if (old) clearTimeout(old.timer)
    pending.delete(action)
    const timer = setTimeout(() => {
      pending.delete(action)
      void post(action, payload)
    }, DEBOUNCE_MS)
    pending.set(action, { payload, timer })
  }

  function flush() {
    const queued = [...pending.entries()]
    pending.clear()
    for (const [action, { payload, timer }] of queued) {
      clearTimeout(timer)
      void post(action, payload)
    }
  }

  function drop() {
    for (const { timer } of pending.values()) clearTimeout(timer)
    pending.clear()
  }

  function reveal() {
    const pos = Math.max(0, visible.value.indexOf(selected.value))
    if (pos < top.value) top.value = pos
    else if (pos >= top.value + VISIBLE_ROWS) top.value = pos - VISIBLE_ROWS + 1
    top.value = Math.max(0, Math.min(top.value, visible.value.length - VISIBLE_ROWS))
  }

  function announce() {
    const menu = current.value
    const row = menu?.options[selected.value]
    if (!menu || !row || row.hidden) return
    debounced('menu:selected', {
      id: menu.id,
      index: selected.value + 1,
      ...(row.values ? { scrollIndex: row.scrollIndex } : {}),
      ...(!row.values && row.checked !== undefined ? { checked: row.checked } : {}),
    })
  }

  function show(data: unknown) {
    drop()
    const menu = normalizeMenu(data)
    current.value = menu
    const start = menu.startIndex - 1
    const vis = visible.value
    selected.value = menu.options[start] && !menu.options[start].hidden ? start : (vis[0] ?? 0)
    top.value = 0
    reveal()
    announce()
  }

  function hide() {
    drop()
    current.value = null
  }

  function setOptions(data: unknown) {
    const menu = current.value
    const raw = (typeof data === 'object' && data !== null ? data : {}) as Record<string, unknown>
    if (!menu || raw.id !== menu.id) return
    const options = normalizeOptions(raw.options)
    if (options.length === 0) return
    const replaced = typeof raw.index === 'number' ? Math.floor(raw.index) - 1 : -1

    options.forEach((next: MenuOption, i) => {
      const prev = menu.options[i]
      if (!prev || i === replaced) return
      if (next.values && prev.values) next.scrollIndex = Math.min(Math.max(1, prev.scrollIndex), next.values.length)
      if (next.checked !== undefined && prev.checked !== undefined) next.checked = prev.checked
    })

    menu.options = options
    selected.value = Math.min(selected.value, options.length - 1)
    if (options[selected.value]?.hidden) selected.value = visible.value[0] ?? 0
    reveal()
  }

  function rowIndex() {
    const menu = current.value
    const row = menu?.options[selected.value]
    return menu && row && !row.hidden ? { menu, row, index: selected.value + 1 } : null
  }

  function move(step: number) {
    const menu = current.value
    const vis = visible.value
    if (!menu || vis.length === 0) return
    const pos = Math.max(0, vis.indexOf(selected.value))
    selected.value = vis[(pos + step + vis.length) % vis.length]
    reveal()
    announce()
  }

  function side(step: number) {
    const at = rowIndex()
    if (!at?.row.values) return
    const count = at.row.values.length
    at.row.scrollIndex = ((at.row.scrollIndex - 1 + step + count) % count) + 1
    debounced('menu:side', { id: at.menu.id, index: at.index, scrollIndex: at.row.scrollIndex })
  }

  function confirm() {
    const at = rowIndex()
    if (!at) return
    if (!at.row.values && at.row.checked !== undefined) {
      at.row.checked = !at.row.checked
      debounced('menu:check', { id: at.menu.id, index: at.index, checked: at.row.checked })
      return
    }
    flush()
    void post('menu:confirm', {
      id: at.menu.id,
      index: at.index,
      ...(at.row.values ? { scrollIndex: at.row.scrollIndex } : {}),
      ...(at.row.checked !== undefined ? { checked: at.row.checked } : {}),
    })
  }

  function close(key: 'Escape' | 'Backspace') {
    const menu = current.value
    if (!menu || !menu.canClose) return
    flush()
    current.value = null
    void post('menu:close', { id: menu.id, key })
  }

  onAction('menu:show', show)
  onAction('menu:hide', hide)
  onAction('menu:setOptions', setOptions)

  return { current, selected, top, visible, show, hide, setOptions, move, side, confirm, close }
})
