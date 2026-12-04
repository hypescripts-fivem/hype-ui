import { ref } from 'vue'
import { defineStore } from 'pinia'
import { onAction } from '@/nui/bridge'
import { applyTheme } from '@/theme/apply'
import { DEFAULT_THEME, sanitizeTheme, type Theme } from '@/theme/schema'
import { useSettingsStore } from '@/settings/store'

export const useThemeStore = defineStore('theme', () => {
  const theme = ref<Theme>(structuredClone(DEFAULT_THEME))

  function set(input: unknown) {
    theme.value = sanitizeTheme(input)
    if (useSettingsStore().open) return
    applyTheme(theme.value, document.documentElement)
  }

  onAction('theme:set', set)

  return { theme, set }
})
