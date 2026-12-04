<script setup lang="ts">
import { computed } from 'vue'
import { Check } from '@lucide/vue'
import { t } from '@/utils/locale'
import { type ThemePreset, VEYRA_DARK } from './themes'

const props = defineProps<{ preset: ThemePreset; active: boolean }>()
defineEmits<{ pick: [] }>()

const K = { none: 0, sm: 0.5, md: 1, lg: 2, custom: 1 } as const

const paint = computed(() => {
  const p = props.preset.look.palette ?? VEYRA_DARK
  return {
    '--t-base': p.base,
    '--t-surface': p.surface,
    '--t-muted': p.muted,
    '--t-border': p.border,
    '--t-text': p.text,
    '--t-text-muted': p.textMuted,
    '--t-faint': p.textFaint,
    '--t-accent': props.preset.look.accent,
    '--t-k': String(K[props.preset.look.radius]),
  }
})
</script>

<template>
  <button
    type="button"
    class="tc"
    :class="{ on: active }"
    :aria-pressed="active"
    :data-test="`theme-${preset.id}`"
    @click="$emit('pick')"
  >
    <div class="spec" :style="paint" :data-notify="preset.look.notify">
      <div v-if="preset.look.notify === 'island'" class="n-island"><i class="dot" /><b /></div>
      <div v-else-if="preset.look.notify === 'ribbon'" class="n-ribbon"><span /><b /><em /></div>
      <div v-else-if="preset.look.notify === 'ring'" class="n-ring"><i class="ring-ico" /><b /></div>
      <div v-else class="n-ox"><i class="dot" /><div class="lines"><b /><span /></div></div>

      <div class="foot">
        <span class="btn" />
        <span v-if="preset.look.progress === 'segments'" class="p-seg"><i v-for="n in 12" :key="n" :class="{ f: n <= 7 }" /></span>
        <span v-else-if="preset.look.progress === 'island'" class="p-island"><i /></span>
        <span v-else class="bar"><i /></span>
      </div>
      <span v-if="active" class="tick"><Check /></span>
    </div>
    <div class="meta">
      <p class="name">
        {{ t(`settings.themes.${preset.id}.name`) }}
        <small>{{ t(`settings.mode_tag.${preset.look.mode}`) }}</small>
      </p>
      <p class="desc">{{ t(`settings.themes.${preset.id}.note`) }}</p>
    </div>
  </button>
</template>

<style scoped>
.tc { display: flex; flex-direction: column; gap: 10px; padding: 8px 8px 10px; text-align: left; cursor: pointer; background: transparent; border: 1px solid var(--color-border); border-radius: calc(14px * var(--ui-radius-k, 1)); transition: border-color 0.15s, background-color 0.15s; }
.tc:hover { background: var(--color-bg-muted); }
.tc.on { border-color: var(--color-text-muted); background: var(--color-bg-muted); }

.spec { position: relative; display: flex; flex-direction: column; justify-content: space-between; gap: 8px; height: 86px; padding: 10px; background: var(--t-base); border: 1px solid var(--t-border); border-radius: calc(8px * var(--ui-radius-k, 1)); }
.n-ox { display: flex; align-items: center; gap: 8px; width: 74%; padding: 7px 8px; background: var(--t-surface); border: 1px solid var(--t-border); border-radius: calc(6px * var(--t-k)); }
.n-ox .dot { flex: none; width: 14px; height: 14px; border-radius: 50%; background: var(--t-accent); }
.lines { display: flex; flex: 1; flex-direction: column; gap: 4px; }
.lines b { display: block; width: 70%; height: 4px; border-radius: 2px; background: var(--t-text); }
.lines span { display: block; width: 46%; height: 3px; border-radius: 2px; background: var(--t-text-muted); }
.n-island { align-self: center; display: flex; align-items: center; gap: 6px; padding: 5px 10px; background: #000; border-radius: 999px; }
.n-island .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--t-accent); }
.n-island b { width: 54px; height: 4px; border-radius: 2px; background: #fff; }
.n-ribbon { display: grid; grid-template-columns: 3px 1fr; grid-template-rows: auto auto; column-gap: 7px; row-gap: 4px; width: 78%; padding: 6px 0 6px 0; background: linear-gradient(90deg, rgb(0 0 0 / 0.85), transparent); }
.n-ribbon span { grid-row: 1 / 3; background: var(--t-accent); }
.n-ribbon b { width: 34%; height: 3px; background: var(--t-accent); opacity: 0.8; }
.n-ribbon em { width: 66%; height: 5px; background: #fff; }
.n-ring { align-self: flex-start; display: flex; align-items: center; gap: 7px; padding: 4px 10px 4px 4px; background: var(--t-surface); border: 1px solid var(--t-border); border-radius: 999px; }
.n-ring .ring-ico { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--t-accent); border-right-color: var(--t-muted); }
.n-ring b { width: 50px; height: 4px; border-radius: 2px; background: var(--t-text); }
.foot { display: flex; align-items: center; gap: 8px; }
.btn { flex: none; width: 34px; height: 12px; border-radius: calc(4px * var(--t-k)); background: var(--t-accent); }
.bar { flex: 1; height: 4px; overflow: hidden; border-radius: 2px; background: var(--t-muted); }
.bar i { display: block; width: 58%; height: 100%; background: var(--t-accent); }
.p-seg { flex: 1; display: flex; gap: 2px; transform: skewX(-18deg); }
.p-seg i { flex: 1; height: 6px; background: var(--t-muted); }
.p-seg i.f { background: var(--t-accent); }
.p-island { flex: 1; display: flex; align-items: center; height: 12px; padding: 0 6px; background: #000; border-radius: 999px; }
.p-island i { display: block; width: 58%; height: 3px; border-radius: 2px; background: var(--t-accent); }
.tick { position: absolute; top: 8px; right: 8px; display: grid; place-items: center; width: 18px; height: 18px; border-radius: 50%; background: var(--t-text); color: var(--t-base); }
.tick svg { width: 11px; height: 11px; stroke-width: 3; }

.meta { padding: 0 2px; }
.name { display: flex; align-items: baseline; gap: 6px; font-size: 13px; font-weight: 600; color: var(--color-text-primary); }
.name small { font-family: var(--font-mono, ui-monospace, monospace); font-size: 9.5px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; color: var(--color-text-faint); }
.desc { margin-top: 2px; font-size: 11.5px; line-height: 1.45; color: color-mix(in srgb, var(--color-text-muted) 75%, transparent); }
</style>
