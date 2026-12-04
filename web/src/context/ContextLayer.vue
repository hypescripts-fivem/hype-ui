<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import Icon from '@/components/Icon.vue'
import { t } from '@/utils/locale'
import { layerAbove } from '@/utils/layers'
import { useThemeStore } from '@/stores/theme'
import { useContextStore } from './store'

const store = useContextStore()
const themeStore = useThemeStore()
const hover = ref<number | null>(null)
const hoverTop = ref(0)
const hoverBottom = ref(0)
const card = ref<HTMLElement | null>(null)
const list = ref<HTMLElement | null>(null)

watch(() => store.current, () => { hover.value = null })

const right = computed(() => store.current?.position.endsWith('right') ?? true)

const placement = computed(() => {
  const position = store.current?.position ?? 'top-right'
  return {
    [position.startsWith('top') ? 'top' : 'bottom']: '15%',
    [position.endsWith('right') ? 'right' : 'left']: '25%',
  }
})

const hovered = computed(() => (hover.value === null ? null : store.current?.options[hover.value] ?? null))
const panel = computed(() => {
  const item = hovered.value
  return item && (item.metadata.length > 0 || item.image) ? item : null
})
const minimal = computed(() => themeStore.theme.context?.style === 'minimal')

const headerTile = computed(() => {
  const own = store.current?.iconColor
  if (minimal.value) return own ? { color: own } : undefined
  const c = own ?? 'var(--accent)'
  return { color: c, background: `color-mix(in srgb, ${c} 15%, transparent)` }
})
const bottom = computed(() => store.current?.position.startsWith('bottom') ?? false)
const panelStyle = computed(() => (bottom.value ? { bottom: `${hoverBottom.value}px` } : { top: `${hoverTop.value}px` }))
const aside = ref<HTMLElement | null>(null)

function enter(index: number, event: MouseEvent) {
  hover.value = index
  const row = event.currentTarget as HTMLElement | null
  const rowTop = (row?.offsetTop ?? 0) - (list.value?.scrollTop ?? 0)
  hoverTop.value = rowTop
  hoverBottom.value = Math.max(0, (card.value?.offsetHeight ?? 0) - rowTop - (row?.offsetHeight ?? 0))
  void nextTick(keepOnScreen)
}

function keepOnScreen() {
  const el = aside.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const limit = window.innerHeight
  const scale = (themeStore.theme.scale || 100) / 100
  if (rect.bottom > limit) {
    const over = (rect.bottom - limit) / scale
    if (bottom.value) hoverBottom.value += over
    else hoverTop.value -= over
  } else if (rect.top < 0) {
    const over = rect.top / scale
    if (bottom.value) hoverBottom.value += over
    else hoverTop.value -= over
  }
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && store.current && !layerAbove('low')) store.close()
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="layer" style="pointer-events: none">
    <div v-if="store.current" class="wrap" data-test="ctx" :class="[right ? 'is-right' : 'is-left', minimal ? 'st-minimal' : 'st-panel']" :style="{ ...placement, pointerEvents: 'auto' }">
      <div ref="card" class="card main">
        <header class="hd">
          <button
            v-if="store.current.hasParent"
            type="button"
            class="bk"
            data-test="back"
            :title="t('context.back')"
            :aria-label="t('context.back')"
            @click="store.back()"
          >
            <ChevronLeft />
          </button>
          <span v-if="store.current.icon || store.current.iconUrl" class="hic" data-test="header-icon" :style="headerTile">
            <img v-if="store.current.iconUrl" :src="store.current.iconUrl" alt="" class="iimg">
            <Icon v-else-if="store.current.icon" :name="store.current.icon" />
          </span>
          <div class="ht">
            <h2>{{ store.current.title }}</h2>
            <p v-if="store.current.description" data-test="header-desc">{{ store.current.description }}</p>
          </div>
        </header>
        <div ref="list" class="list">
          <div
            v-for="(item, index) in store.current.options"
            :key="index"
            class="it"
            data-test="item"
            :class="{ dis: item.disabled, ro: item.readOnly, on: hover === index }"
            @mouseenter="enter(index, $event)"
            @mouseleave="hover = null"
            @click="store.select(index)"
          >
            <span v-if="item.icon || item.iconUrl" class="ic" :style="item.iconColor ? { color: item.iconColor } : undefined">
              <img v-if="item.iconUrl" :src="item.iconUrl" alt="" class="iimg" data-test="icon-img">
              <Icon v-else-if="item.icon" :name="item.icon" />
            </span>
            <div class="tx">
              <p class="ti">{{ item.title }}</p>
              <p v-if="item.description" class="ds">{{ item.description }}</p>
              <div v-if="item.progress !== undefined" class="prg">
                <i :style="{ width: item.progress + '%', ...(item.colorScheme ? { background: item.colorScheme } : {}) }" />
              </div>
            </div>
            <ChevronRight v-if="item.arrow" class="ar" />
          </div>
        </div>
      </div>
      <aside
        v-if="panel"
        ref="aside"
        class="card meta"
        data-test="meta"
        :style="panelStyle"
      >
        <img v-if="panel.image" :src="panel.image" alt="" class="img">
        <div v-for="(m, i) in panel.metadata" :key="i" class="mrow">
          <div class="mhead"><span class="lb">{{ m.label }}</span><b v-if="m.value" class="vl">{{ m.value }}</b></div>
          <div v-if="m.progress !== undefined" class="prg">
            <i :style="{ width: m.progress + '%', ...(m.colorScheme || panel.colorScheme ? { background: m.colorScheme || panel.colorScheme } : {}) }" />
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.layer { position: fixed; inset: 0; pointer-events: none; zoom: var(--ui-scale, 1); opacity: var(--ui-opacity, 1); }
.wrap { position: absolute; width: 324px; pointer-events: auto; }

.card { background: var(--color-bg-surface); color: var(--color-text-primary); border: 1px solid var(--color-border); border-radius: calc(11px * var(--ui-radius-k, 1)); box-shadow: 0 22.5px 45px -12px rgb(0 0 0 / 0.6); }
.main { position: relative; display: flex; flex-direction: column; max-height: 70vh; overflow: hidden; animation: ctxIn 0.18s ease-out; }

.hd { flex: none; display: flex; align-items: center; gap: 9px; min-height: 41.5px; padding: 8px 12.5px; border-bottom: 1px solid var(--color-border); }
.ht { flex: 1; min-width: 0; }
.hd h2 { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; font-weight: 600; line-height: 1.3; }
.hd p { margin: 2px 0 0; font-size: 10.5px; line-height: 1.4; color: color-mix(in srgb, var(--color-text-muted) 70%, transparent); }
.hic { flex: none; display: grid; place-items: center; width: 29px; height: 29px; border-radius: calc(5.5px * var(--ui-radius-k, 1)); font-size: 13.5px; }
.hic :deep(svg) { width: 14.5px; height: 14.5px; }
.bk { flex: none; display: grid; place-items: center; width: 23.5px; height: 23.5px; margin: 0 -4px 0 -5px; padding: 0; border: 0; border-radius: calc(5.5px * var(--ui-radius-k, 1)); background: none; color: var(--color-text-faint); cursor: pointer; transition: background-color 0.15s, color 0.15s; }
.bk:hover { background: var(--color-bg-muted); color: var(--color-text-primary); }
.bk svg { width: 14.5px; height: 14.5px; }

.list { min-height: 0; overflow-y: auto; padding: 6.5px; display: flex; flex-direction: column; gap: 2px; }
.it { position: relative; display: flex; align-items: center; gap: 11px; padding: 8px 11px; border-radius: calc(5.5px * var(--ui-radius-k, 1)); cursor: pointer; transition: background-color 0.15s; }
.it.on { background: var(--color-bg-muted); }
.it.dis { opacity: 0.4; pointer-events: none; }
.it.ro { cursor: default; }
.it.ro.on { background: transparent; }

.ic { flex: none; display: grid; place-items: center; width: 29px; height: 29px; border-radius: calc(5.5px * var(--ui-radius-k, 1)); background: var(--color-bg-muted); color: var(--color-text-muted); font-size: 13.5px; transition: background-color 0.15s, color 0.15s; }
.it.on .ic { background: var(--color-bg-muted-hover); color: var(--color-text-primary); }
.ic :deep(svg) { width: 14.5px; height: 14.5px; }
.iimg { width: 16px; height: 16px; object-fit: contain; }

.tx { flex: 1; min-width: 0; }
.ti { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 500; line-height: 1.35; color: var(--color-text-muted); transition: color 0.15s; }
.it.on .ti { color: var(--color-text-primary); }
.ds { margin: 2px 0 0; font-size: 10.5px; line-height: 1.4; color: color-mix(in srgb, var(--color-text-muted) 70%, transparent); }
.ar { flex: none; width: 14.5px; height: 14.5px; color: var(--color-text-faint); transition: color 0.15s; }
.it.on .ar { color: var(--color-text-primary); }

.prg { height: 4.5px; margin-top: 6.5px; overflow: hidden; border-radius: 899px; background: var(--color-bg-muted); }
.prg i { display: block; height: 100%; border-radius: 899px; background: var(--accent); transition: width 0.5s; }

.meta { position: absolute; width: 234px; max-height: 70vh; overflow-y: auto; padding: 12.5px; }
.is-right .meta { right: calc(100% + 7px); }
.is-left .meta { left: calc(100% + 7px); }
.img { display: block; width: 100%; max-height: 108px; margin-bottom: 9px; object-fit: cover; border-radius: calc(7px * var(--ui-radius-k, 1)); border: 1px solid var(--color-border); }
.mrow + .mrow { margin-top: 11px; }
.mhead { display: flex; align-items: baseline; justify-content: space-between; gap: 7px; }
.lb { font-size: 9px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-text-faint); }
.vl { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 500; color: var(--color-text-primary); font-variant-numeric: tabular-nums; }
.mrow .prg { margin-top: 4.5px; }

.st-minimal .main { overflow: hidden; }
.st-minimal .hd { min-height: 0; gap: 12.5px; padding: 16px 18px 14.5px; align-items: center; }
.st-minimal .hd h2 { font-size: 13.5px; font-weight: 600; }
.st-minimal .hd p { margin-top: 3.5px; font-size: 12px; white-space: normal; }
.st-minimal .hic { width: auto; height: auto; background: none; color: var(--color-text-faint); }
.st-minimal .hic :deep(svg) { width: 23.5px; height: 23.5px; }
.st-minimal .hic :deep(i) { font-size: 21.5px; }
.st-minimal .hic .iimg { width: 25px; height: 25px; }
.st-minimal .list { gap: 0; padding: 5.5px 0; }
.st-minimal .it { gap: 14.5px; padding: 11.5px 18px; border-radius: 0; transition: background 0.15s; }
.st-minimal .it.on { background: var(--color-bg-muted); }
.st-minimal .it.ro.on { background: transparent; }
.st-minimal .ic { width: 18px; height: auto; background: none; color: var(--color-text-faint); }
.st-minimal .it.on .ic { background: none; color: var(--color-text-muted); }
.st-minimal .ic :deep(svg) { width: 17px; height: 17px; }
.st-minimal .ti { font-size: 13.5px; color: var(--color-text-primary); }
.st-minimal .ds { margin-top: 3px; font-size: 11.5px; }
.st-minimal .prg { height: 5.5px; margin-top: 8px; }
.st-minimal .ar { color: var(--color-text-faint); }
.st-minimal .meta { width: auto; min-width: 135px; max-width: 234px; padding: 11px 14.5px; }
.st-minimal .mrow + .mrow { margin-top: 5.5px; }
.st-minimal .mhead { justify-content: flex-start; gap: 4.5px; }
.st-minimal .lb { font-size: 12.5px; font-weight: 400; letter-spacing: 0; text-transform: none; color: var(--color-text-muted); }
.st-minimal .lb:not(:last-child)::after { content: ':'; }
.st-minimal .vl { font-size: 12.5px; font-weight: 400; color: var(--color-text-muted); }

@keyframes ctxIn { from { opacity: 0; transform: translateY(5.5px); } }
</style>
