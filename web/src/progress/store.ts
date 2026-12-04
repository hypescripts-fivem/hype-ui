import { ref } from 'vue'
import { defineStore } from 'pinia'
import { onAction } from '@/nui/bridge'
import { useThemeStore } from '@/stores/theme'
import { normalizeProgress, type ProgressItem } from './normalize'

export const useProgressStore = defineStore('progress', () => {
  const current = ref<ProgressItem | null>(null)
  const theme = useThemeStore()

  function start(data: unknown) {
    const next = normalizeProgress(data, theme.theme.progress)
    if (next.duration <= 0) return
    current.value = next
  }

  function stop() {
    current.value = null
  }

  onAction('progress:start', start)
  onAction('progress:stop', stop)

  return { current, start, stop }
})
