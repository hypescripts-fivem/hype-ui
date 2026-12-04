import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { onAction, post } from '@/nui/bridge'
import { normalizeRadial, paginate, type RadialData, type RadialSlice } from './normalize'

export const useRadialStore = defineStore('radial', () => {
  const current = ref<RadialData | null>(null)
  const page = ref(0)

  const view = computed(() => paginate(current.value?.items ?? [], page.value))
  const slices = computed(() => view.value.slices)
  const goesBack = computed(() => view.value.page > 0 || (current.value?.sub ?? false))

  function show(data: unknown) {
    current.value = normalizeRadial(data)
    page.value = current.value.page
  }

  function hide() {
    current.value = null
  }

  function select(slice: RadialSlice) {
    const menu = current.value
    if (!menu) return
    if (slice.more) {
      page.value = view.value.page + 1
      return
    }
    void post('radial:select', { id: menu.id, index: slice.index + 1 })
  }

  function rightClick() {
    if (!current.value) return
    if (view.value.page > 0 || current.value.sub) back()
  }

  function back() {
    const menu = current.value
    if (!menu) return
    if (view.value.page > 0) {
      page.value = view.value.page - 1
      return
    }
    if (menu.sub) void post('radial:back', { id: menu.id })
    else close()
  }

  function close() {
    const menu = current.value
    if (!menu) return
    current.value = null
    void post('radial:close', { id: menu.id })
  }

  onAction('radial:show', show)
  onAction('radial:hide', hide)

  return { current, page, slices, goesBack, show, hide, select, back, rightClick, close }
})
