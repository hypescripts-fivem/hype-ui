<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowLeft, Ellipsis, X } from '@lucide/vue'
import Icon from '@/components/Icon.vue'
import { t } from '@/utils/locale'
import { isEditable, layerAbove } from '@/utils/layers'
import { useThemeStore } from '@/stores/theme'
import { radiusK } from '@/theme/apply'
import { roundedSlicePath, sliceCentre, slicePath } from './pie'
import { useRadialStore } from './store'

const store = useRadialStore()
const themeStore = useThemeStore()

const GEOMETRY = {
  ring: { size: 420, outer: 208, inner: 64, gap: 4, label: (208 + 64) / 2 },
  disc: { size: 420, outer: 209, inner: 0, gap: 0, label: 209 * 0.6 },
  wheel: { size: 420, outer: 208, inner: 96, gap: 8, label: (208 + 96) / 2 },
} as const

const style = computed(() => themeStore.theme.radial?.style ?? 'ring')
const g = computed(() => GEOMETRY[style.value])

const hovered = ref<number | null>(null)

const corner = computed(() => 8 * radiusK(themeStore.theme))

function path(index: number, count: number): string {
  const geo = g.value
  if (style.value === 'ring') return roundedSlicePath(index, count, geo.outer, geo.inner, geo.gap, corner.value)
  if (style.value === 'wheel') return roundedSlicePath(index, count, geo.outer, geo.inner, geo.gap, corner.value)
  return slicePath(index, count, geo.outer, geo.inner, geo.gap)
}

const hotLabel = computed(() => {
  if (hovered.value === null) return ''
  const slice = store.slices[hovered.value]
  if (!slice) return ''
  return slice.more ? t('radial.more') : slice.label
})

function position(index: number, count: number) {
  const p = sliceCentre(index, count, g.value.label)
  return { left: `${g.value.size / 2 + p.x}px`, top: `${g.value.size / 2 + p.y}px` }
}

function onKey(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !store.current) return
  if (layerAbove('low') || isEditable(event.target)) return
  event.stopImmediatePropagation()
  event.preventDefault()
  store.close()
}

onMounted(() => window.addEventListener('keydown', onKey, true))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey, true))
</script>

<template>
  <div class="layer" style="pointer-events: none">
    <div
      v-if="store.current"
      class="radial"
      :class="`st-${style}`"
      data-test="radial"
      :style="{ width: g.size + 'px', height: g.size + 'px', pointerEvents: 'auto' }"
      @contextmenu.prevent="store.rightClick()"
    >
      <svg class="pie" :viewBox="`${-g.size / 2} ${-g.size / 2} ${g.size} ${g.size}`" :width="g.size" :height="g.size">
        <g
          v-for="(slice, i) in store.slices"
          :key="`${store.current.id}-${i}`"
          class="sl"
          :class="{ hot: hovered === i }"
          data-test="slice"
          @mouseenter="hovered = i"
          @mouseleave="hovered = null"
          @click="store.select(slice)"
        >
          <path :d="path(i, store.slices.length)" />
        </g>
        <circle v-if="style === 'disc'" class="rim" r="208.5" />
      </svg>

      <div
        v-for="(slice, i) in store.slices"
        :key="`l-${store.current.id}-${i}`"
        class="lbl"
        :class="{ hot: hovered === i }"
        data-test="label"
        :style="position(i, store.slices.length)"
      >
        <template v-if="slice.more">
          <Ellipsis class="glyph" />
          <span class="txt">{{ t('radial.more') }}</span>
        </template>
        <template v-else>
          <div class="ic">
            <img v-if="slice.iconUrl" :src="slice.iconUrl" alt="" class="iimg" data-test="icon-img">
            <Icon v-else-if="slice.icon" :name="slice.icon" class="ico" />
            <b v-if="slice.badge" class="badge" data-test="badge">{{ slice.badge }}</b>
          </div>
          <span class="txt">{{ slice.label }}</span>
        </template>
      </div>

      <button
        type="button"
        class="center"
        data-test="center"
        :title="store.goesBack ? t('radial.back') : t('radial.close')"
        @click="store.back()"
      >
        <template v-if="style === 'disc'">
          <ArrowLeft v-if="store.goesBack" class="cico" />
          <X v-else class="cico" />
          <span class="sr">{{ store.goesBack ? t('radial.back') : t('radial.close') }}</span>
        </template>
        <template v-else-if="style === 'wheel'">
          <b v-if="hotLabel" class="hotname">{{ hotLabel }}</b>
          <span v-else>{{ store.goesBack ? t('radial.back') : t('radial.close') }}</span>
        </template>
        <b v-else>{{ store.goesBack ? t('radial.back') : t('radial.close') }}</b>
      </button>
    </div>
  </div>
</template>

<style scoped>
.layer { position: fixed; inset: 0; pointer-events: none; zoom: var(--ui-scale, 1); opacity: var(--ui-opacity, 1); }
.radial { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); animation: rIn 0.2s ease-out; }
.pie { position: absolute; inset: 0; overflow: visible; filter: drop-shadow(0 25px 25px #0008); }
.sl { cursor: pointer; }
.sl path { transition: fill 0.12s; }

.lbl { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; text-align: center; font-weight: 500; line-height: 1.15; pointer-events: none; transition: color 0.12s; }
.lbl .txt { max-width: 100%; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.ic { position: relative; display: grid; place-items: center; }
.ico { display: grid; place-items: center; }
.badge { position: absolute; top: -7px; right: -9px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; background: #ef4444; color: #fff; font-size: 11px; font-weight: 700; line-height: 18px; text-align: center; box-shadow: 0 0 0 2px var(--color-bg-surface); }

.center { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); border-radius: 50%; border-width: 1px; border-style: solid; display: grid; place-items: center; cursor: pointer; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

.st-ring .sl path { fill: var(--color-bg-surface); stroke: var(--color-border); stroke-width: 1; }
.st-ring .sl.hot path { fill: color-mix(in srgb, var(--accent) 22%, var(--color-bg-surface)); stroke: color-mix(in srgb, var(--accent) 50%, transparent); }
.st-ring .lbl { width: 94px; gap: 4px; font-size: 12px; color: var(--color-text-muted); }
.st-ring .lbl.hot { color: var(--accent); }
.st-ring .lbl :deep(svg) { width: 22px; height: 22px; }
.st-ring .lbl :deep(i) { font-size: 21px; }
.st-ring .iimg { width: 24px; height: 24px; object-fit: contain; }
.st-ring .center { width: 128px; height: 128px; font-size: 11px; background: var(--color-bg-muted); border-color: var(--color-border); color: var(--color-text-muted); }
.st-ring .center b { font-size: 14px; font-weight: 600; color: var(--color-text-primary); }

.st-disc .sl path { fill: var(--color-bg-surface); stroke: var(--color-bg-surface); stroke-width: 1; stroke-linejoin: round; }
.st-disc .sl.hot path { fill: color-mix(in srgb, var(--color-text-primary) 5%, var(--color-bg-surface)); stroke: color-mix(in srgb, var(--color-text-primary) 5%, var(--color-bg-surface)); }
.st-disc .rim { fill: none; stroke: var(--color-border); stroke-width: 1; pointer-events: none; }
.st-disc .lbl { width: 110px; gap: 8px; font-size: 14px; color: color-mix(in srgb, var(--color-text-primary) 82%, transparent); }
.st-disc .lbl .ic { color: var(--color-text-muted); }
.st-disc .lbl.hot, .st-disc .lbl.hot .ic { color: var(--color-text-primary); }
.st-disc .lbl :deep(svg) { width: 28px; height: 28px; }
.st-disc .lbl :deep(i) { font-size: 27px; }
.st-disc .iimg { width: 30px; height: 30px; object-fit: contain; }
.st-disc .center { width: 66px; height: 66px; background: color-mix(in srgb, var(--color-text-primary) 4%, var(--color-bg-surface)); border-color: var(--color-border); color: var(--color-text-primary); transition: background 0.12s; }
.st-disc .center:hover { background: color-mix(in srgb, var(--color-text-primary) 9%, var(--color-bg-surface)); }
.st-disc .cico { width: 22px; height: 22px; stroke-width: 2.5; }

.st-wheel .pie { filter: drop-shadow(0 20px 25px #0006); }
.st-wheel .sl path { fill: color-mix(in srgb, var(--color-bg-surface) 85%, transparent); stroke: color-mix(in srgb, var(--color-border) 70%, transparent); stroke-width: 1; transition: fill 0.12s; }
.st-wheel .sl.hot path { fill: color-mix(in srgb, var(--accent) 85%, transparent); stroke: var(--accent); }
.st-wheel .lbl { width: 96px; gap: 6px; font-size: 12px; font-weight: 500; color: color-mix(in srgb, var(--color-text-primary) 85%, transparent); }
.st-wheel .lbl.hot { color: #fff; }
.st-wheel .lbl :deep(svg) { width: 26px; height: 26px; }
.st-wheel .lbl :deep(i) { font-size: 25px; }
.st-wheel .iimg { width: 34px; height: 34px; object-fit: contain; }
.st-wheel .center { width: 168px; height: 168px; padding: 18px; background: color-mix(in srgb, var(--color-bg-surface) 85%, transparent); border: none; color: var(--color-text-muted); font-size: 12px; font-weight: 500; }
.st-wheel .center .hotname { color: var(--color-text-primary); font-size: 14px; font-weight: 600; line-height: 1.25; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; }

@keyframes rIn { from { opacity: 0; transform: translate(-50%, -50%) scale(0.96); } }
</style>
