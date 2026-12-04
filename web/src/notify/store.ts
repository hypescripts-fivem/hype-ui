import { ref } from 'vue'
import { defineStore } from 'pinia'
import { onAction } from '@/nui/bridge'
import { useThemeStore } from '@/stores/theme'
import { playSound } from '@/utils/sound'
import { normalizeNotify, type NotifyItem } from './normalize'

const MAX_PER_POSITION = 5

export const useNotifyStore = defineStore('notify', () => {
  const items = ref<NotifyItem[]>([])
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  const theme = useThemeStore()

  function remove(id: string) {
    clearTimeout(timers.get(id))
    timers.delete(id)
    items.value = items.value.filter((item) => item.id !== id)
  }

  function arm(item: NotifyItem) {
    clearTimeout(timers.get(item.id))
    timers.set(item.id, setTimeout(() => remove(item.id), item.duration))
  }

  function push(data: unknown) {
    const next = normalizeNotify(data, theme.theme.notify)
    const index = items.value.findIndex((item) => item.id === next.id)

    if (index !== -1) {
      items.value[index] = next
      arm(next)
      return
    }

    const samePosition = items.value.filter((item) => item.position === next.position)
    for (const old of samePosition.slice(0, Math.max(0, samePosition.length - MAX_PER_POSITION + 1))) remove(old.id)

    items.value.push(next)
    arm(next)
    if (next.sound) playSound('notify')
  }

  onAction('notify', push)

  return { items, push, remove }
})
