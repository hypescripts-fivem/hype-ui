import { ref } from 'vue'
import { defineStore } from 'pinia'
import { onAction, post } from '@/nui/bridge'
import { normalizeContext, type ContextData } from './normalize'

export const useContextStore = defineStore('context', () => {
  const current = ref<ContextData | null>(null)

  function show(data: unknown) {
    current.value = normalizeContext(data)
  }

  function hide() {
    current.value = null
  }

  function select(index: number) {
    const menu = current.value
    const item = menu?.options[index]
    if (!menu || !item || item.disabled || item.readOnly) return
    void post('context:select', { id: menu.id, index })
  }

  function back() {
    if (!current.value?.hasParent) return
    void post('context:back', { id: current.value.id })
  }

  function close() {
    const menu = current.value
    if (!menu || !menu.canClose) return
    current.value = null
    void post('context:close', { id: menu.id })
  }

  onAction('context:show', show)
  onAction('context:hide', hide)

  return { current, show, hide, select, back, close }
})
