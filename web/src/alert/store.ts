import { ref } from 'vue'
import { defineStore } from 'pinia'
import { onAction, post } from '@/nui/bridge'
import { normalizeAlert, type AlertData } from './normalize'

export const useAlertStore = defineStore('alert', () => {
  const current = ref<AlertData | null>(null)

  function open(data: unknown) {
    current.value = normalizeAlert(data)
  }

  function close() {
    current.value = null
  }

  function resolve(result: 'confirm' | 'cancel') {
    if (!current.value) return
    const id = current.value.id
    current.value = null
    void post('alert:result', { result, id })
  }

  onAction('alert:open', open)
  onAction('alert:close', close)

  return { current, open, close, resolve }
})
