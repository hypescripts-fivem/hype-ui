<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, ChevronLeft, ChevronRight, CornerDownLeft } from '@lucide/vue'
import Icon from '@/components/Icon.vue'
import { t } from '@/utils/locale'
import { isEditable, layerAbove } from '@/utils/layers'
import { useMenuStore, VISIBLE_ROWS } from './store'

const store = useMenuStore()

const placement = computed(() => {
  const position = store.current?.position ?? 'top-right'
  return {
    [position.startsWith('top') ? 'top' : 'bottom']: '5px',
    [position.endsWith('right') ? 'right' : 'left']: '5px',
    width: '324px',
  }
})

const scrolls = computed(() => store.current?.options.some((o) => !!o.values) ?? false)

const rows = computed(() => {
  const menu = store.current
  if (!menu) return []
  return store.visible.slice(store.top, store.top + VISIBLE_ROWS).map((index) => ({ option: menu.options[index], index }))
})

const description = computed(() => {
  const option = store.current?.options[store.selected]
  if (!option) return ''
  if (option.values) return option.values[option.scrollIndex - 1]?.description ?? ''
  return option.description ?? ''
})

function onKey(event: KeyboardEvent) {
  if (!store.current) return
  if (layerAbove('low') || isEditable(event.target)) return

  switch (event.key) {
    case 'ArrowDown': store.move(1); break
    case 'ArrowUp': store.move(-1); break
    case 'ArrowRight': store.side(1); break
    case 'ArrowLeft': store.side(-1); break
    case 'Enter': store.confirm(); break
    case 'Escape':
    case 'Backspace':
      event.stopImmediatePropagation()
      store.close(event.key)
      break
    default: return
  }

  event.preventDefault()
}

onMounted(() => window.addEventListener('keydown', onKey, true))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey, true))
</script>

<template>
  <div class="layer" style="pointer-events: none">
    <div
      v-if="store.current"
      class="wrap"
      data-test="menu"
      :style="placement"
    >
      <div class="card lm">
        <header class="hd">
          <span v-if="store.current.icon || store.current.iconUrl" class="hic" data-test="header-icon" :style="store.current.iconColor ? { color: store.current.iconColor } : undefined">
            <img v-if="store.current.iconUrl" :src="store.current.iconUrl" alt="" class="iimg">
            <Icon v-else-if="store.current.icon" :name="store.current.icon" />
          </span>
          <div class="ht">
            <h2>{{ store.current.title }}</h2>
            <p v-if="store.current.description" data-test="header-desc">{{ store.current.description }}</p>
          </div>
          <span class="ct" data-test="count"><b>{{ store.visible.indexOf(store.selected) + 1 }}</b>/{{ store.visible.length }}</span>
        </header>

        <div class="list">
          <div
            v-for="{ option, index } in rows"
            :key="index"
            class="it"
            :class="{ sel: index === store.selected }"
            data-test="row"
          >
            <span v-if="option.icon || option.iconUrl" class="ic" :style="option.iconColor ? { color: option.iconColor } : undefined">
              <img v-if="option.iconUrl" :src="option.iconUrl" alt="" class="iimg">
              <Icon v-else-if="option.icon" :name="option.icon" />
            </span>
            <div class="tx">
              <div class="line">
                <span class="lb">{{ option.label }}</span>
                <span v-if="option.values" class="sc" data-test="values">
                  <ChevronLeft class="chev" />
                  <b>{{ option.values[option.scrollIndex - 1]?.label }}</b>
                  <ChevronRight class="chev" />
                  <small>{{ option.scrollIndex }}/{{ option.values.length }}</small>
                </span>
                <span
                  v-else-if="option.checked !== undefined"
                  class="cb"
                  :class="{ on: option.checked }"
                  data-test="check"
                >
                  <Check v-if="option.checked" />
                </span>
              </div>
              <span v-if="option.values === undefined && option.checked === undefined && option.progress !== undefined" class="pr" data-test="bar">
                <i :style="{ width: option.progress + '%' }" />
              </span>
            </div>
          </div>
        </div>

        <p v-if="description" class="desc" data-test="desc">{{ description }}</p>

        <footer class="ft">
          <span class="key"><kbd><ArrowUp /><ArrowDown /></kbd>{{ t('menu.keys.navigate') }}</span>
          <span v-if="scrolls" class="key"><kbd><ArrowLeft /><ArrowRight /></kbd>{{ t('menu.keys.scroll') }}</span>
          <span class="key"><kbd><CornerDownLeft /></kbd>{{ t('menu.keys.select') }}</span>
          <span v-if="store.current.canClose" class="key"><kbd>ESC</kbd>{{ t('menu.keys.close') }}</span>
        </footer>
      </div>
    </div>
  </div>
</template>

<style scoped>
.layer { position: fixed; inset: 0; pointer-events: none; zoom: var(--ui-scale, 1); opacity: var(--ui-opacity, 1); }
.wrap { position: absolute; }
.card { background: var(--color-bg-surface); color: var(--color-text-primary); border: 1px solid var(--color-border); border-radius: calc(11px * var(--ui-radius-k, 1)); box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.6); }
.lm { overflow: hidden; animation: lmIn 0.18s ease-out; }

.hd { display: flex; align-items: center; gap: 12.5px; padding: 16px 18px 14.5px; border-bottom: 1px solid var(--color-border); }
.hic { flex: none; display: grid; place-items: center; color: var(--color-text-faint); }
.hic :deep(svg) { width: 23.5px; height: 23.5px; }
.hic :deep(i) { font-size: 21.5px; }
.hic .iimg { width: 25px; height: 25px; }
.ht { flex: 1; min-width: 0; }
.hd h2 { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13.5px; font-weight: 600; line-height: 1.3; }
.hd p { margin: 3.5px 0 0; font-size: 12px; line-height: 1.4; color: color-mix(in srgb, var(--color-text-muted) 70%, transparent); }
.ct { flex: none; padding: 2px 7px; border: 1px solid var(--color-border); border-radius: calc(6px * var(--ui-radius-k, 1)); font-size: 11px; color: var(--color-text-faint); font-variant-numeric: tabular-nums; }
.ct b { font-weight: 600; color: var(--color-text-primary); }

.list { display: flex; flex-direction: column; padding: 5.5px 0; }
.it { display: flex; align-items: center; gap: 14.5px; min-height: 44px; padding: 9px 18px; color: var(--color-text-primary); transition: background-color 0.12s; }
.it.sel { background: var(--color-bg-muted); }
.ic { flex: none; display: grid; place-items: center; width: 18px; color: var(--color-text-faint); transition: color 0.12s; }
.it.sel .ic { color: var(--color-text-muted); }
.ic :deep(svg) { width: 17px; height: 17px; }
.iimg { width: 18px; height: 18px; object-fit: contain; }

.tx { flex: 1; min-width: 0; }
.line { display: flex; align-items: center; gap: 10px; }
.lb { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13.5px; font-weight: 500; }

.sc { flex: none; display: flex; align-items: center; gap: 3px; font-size: 12.5px; }
.sc b { font-weight: 600; }
.chev { width: 14px; height: 14px; color: var(--color-text-faint); }
.it.sel .chev { color: var(--accent); }
.sc small { margin-left: 4px; font-size: 10.5px; color: var(--color-text-faint); font-variant-numeric: tabular-nums; }

.cb { flex: none; display: grid; place-items: center; width: 18px; height: 18px; border: 1px solid var(--color-text-faint); border-radius: calc(5px * var(--ui-radius-k, 1)); transition: background-color 0.12s, border-color 0.12s; }
.cb.on { background: var(--accent); border-color: var(--accent); color: #fff; }
.cb svg { width: 12px; height: 12px; stroke-width: 3; }

.pr { display: block; height: 5.5px; margin-top: 8px; overflow: hidden; border-radius: 999px; background: var(--color-bg-muted); }
.it.sel .pr { background: var(--color-bg-muted-hover); }
.pr i { display: block; height: 100%; border-radius: 999px; background: var(--accent); }

.desc { margin: 0; padding: 11px 18px; border-top: 1px solid var(--color-border); font-size: 12px; line-height: 1.5; color: var(--color-text-muted); }

.ft { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 18px; white-space: nowrap; border-top: 1px solid var(--color-border); font-size: 11px; color: var(--color-text-faint); }
.key { display: inline-flex; align-items: center; gap: 5px; }
kbd { display: inline-flex; align-items: center; gap: 1px; height: 18px; padding: 0 4px; border: 1px solid var(--color-border); border-radius: calc(4px * var(--ui-radius-k, 1)); font-family: var(--font-mono, ui-monospace, monospace); font-size: 9.5px; font-weight: 600; color: var(--color-text-muted); }
kbd svg { width: 10px; height: 10px; stroke-width: 2.5; }

@keyframes lmIn { from { opacity: 0; transform: translateY(6px); } }
</style>
