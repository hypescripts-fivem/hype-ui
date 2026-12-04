import { ref } from 'vue'
import { defineStore } from 'pinia'
import { onAction } from '@/nui/bridge'
import { useThemeStore } from '@/stores/theme'
import { normalizeTextUi, type TextUiItem } from './normalize'

export const useTextUiStore = defineStore('textui', () => {
  const current = ref<TextUiItem | null>(null)
  const theme = useThemeStore()

  function show(data: unknown) {
    const next = normalizeTextUi(data, theme.theme.textui)
    if (!next.title && !next.keybind && !next.description) return
    current.value = next
  }

  function hide() {
    current.value = null
  }

  onAction('textui:show', show)
  onAction('textui:hide', hide)

  return { current, show, hide }
})
