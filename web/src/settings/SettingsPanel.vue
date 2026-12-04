<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch, type Component } from 'vue'
import { Bell, Blend, Check, CircleUser, Server, ClipboardCopy, Download, Share2, Upload, CircleDot, Keyboard, Loader, LogOut, MessageSquare, Palette as PaletteIcon, Pipette, Play, RotateCcw, Shapes, SlidersHorizontal, SquareMenu, SwatchBook, Timer, Volume2 } from '@lucide/vue'
import { Button, Slider, Switch, Textarea } from '@vezironi/veyra-ui'
import { onAction, post } from '@/nui/bridge'
import { applyTheme } from '@/theme/apply'
import { DEFAULT_THEME, sanitizeTheme, STATUS_KEYS, type Palette, type Status, type DialogStyle, type NotifyStyle, type ProgressStyle, type RadialStyle, type RadiusPreset, type Theme } from '@/theme/schema'
import { useNotifyStore } from '@/notify/store'
import { useProgressStore } from '@/progress/store'
import { useTextUiStore } from '@/textui/store'
import { useThemeStore } from '@/stores/theme'
import { t } from '@/utils/locale'
import { toSavePayload } from './payload'
import { applyPreset, matchPreset, THEME_PRESETS, veyraColors } from './themes'
import ColorField from './ColorField.vue'
import { decodeTheme, encodeTheme, mergeImported } from './share'
import SettingsCard from './SettingsCard.vue'
import SettingRow from './SettingRow.vue'
import ThemeCard from './ThemeCard.vue'
import PositionMap from './PositionMap.vue'

const props = withDefaults(defineProps<{ initial: Theme; personal?: Theme | null; isAdmin?: boolean; playerThemes?: boolean }>(), {
  personal: null,
  isAdmin: true,
  playerThemes: false,
})
const emit = defineEmits<{ close: [] }>()

const RADII: RadiusPreset[] = ['none', 'sm', 'md', 'lg', 'custom']
const NOTIFY_STYLES: NotifyStyle[] = ['ox', 'island', 'ribbon', 'ring']
const PROGRESS_STYLES: ProgressStyle[] = ['island', 'segments', 'line']
const RADIAL_STYLES: RadialStyle[] = ['ring', 'disc', 'wheel']
const DIALOG_STYLES: DialogStyle[] = ['panel', 'minimal']

type Tab = 'themes' | 'appearance' | 'share' | 'notify' | 'progress' | 'textui' | 'menus'
const GROUPS: { id: string; items: { id: Tab; icon: Component }[] }[] = [
  { id: 'look', items: [{ id: 'themes', icon: SwatchBook }, { id: 'appearance', icon: PaletteIcon }, { id: 'share', icon: Share2 }] },
  {
    id: 'parts',
    items: [
      { id: 'notify', icon: Bell },
      { id: 'progress', icon: Loader },
      { id: 'textui', icon: Keyboard },
      { id: 'menus', icon: SquareMenu },
    ],
  },
]
const tab = ref<Tab>('themes')

type Scope = 'personal' | 'server'
const scope = ref<Scope>(props.playerThemes && !props.isAdmin ? 'personal' : 'server')
const showScopes = computed(() => props.isAdmin && props.playerThemes)
const serverTheme = shallowRef<Theme>(sanitizeTheme(props.initial))
const personal = shallowRef<Theme | null>(props.personal ? sanitizeTheme(props.personal) : null)
let confirmedPersonal = personal.value
const offPersonal = onAction('settings:personal', (p) => {
  confirmedPersonal = p && typeof p === 'object' ? sanitizeTheme(p) : null
  personal.value = confirmedPersonal
})
const offPersonalFailed = onAction('settings:personalFailed', () => {
  personal.value = confirmedPersonal
  justSaved.value = false
  if (scope.value === 'personal') saved.value = themeFor('personal')
})
const themeFor = (s: Scope): Theme => (s === 'server' ? serverTheme.value : (personal.value ?? serverTheme.value))

const draft = reactive<Theme>(structuredClone(themeFor(scope.value)))
const saved = shallowRef<Theme>(themeFor(scope.value))
const dirty = computed(() => JSON.stringify(sanitizeTheme(draft)) !== JSON.stringify(saved.value))

watch(draft, () => applyTheme(sanitizeTheme(draft)), { deep: true, flush: 'sync' })
applyTheme(sanitizeTheme(draft))

function replace(theme: Theme) {
  Object.assign(draft, structuredClone(theme))
}

const preset = computed(() => matchPreset(sanitizeTheme(draft)))
function pickTheme(id: string) {
  replace(applyPreset(sanitizeTheme(draft), id))
}

const paletteFrom = computed(() => {
  const p = JSON.stringify(draft.palette)
  return THEME_PRESETS.find((x) => x.look.palette && JSON.stringify(x.look.palette) === p)?.id ?? null
})

function setMode(mode: Theme['mode']) {
  if (draft.mode === mode) return
  draft.mode = mode
  draft.palette = null
  draft.status = null
}

const COLOR_GROUPS: { id: string; keys: (keyof Palette)[] }[] = [
  { id: 'background', keys: ['base', 'surface', 'muted', 'mutedHover', 'border'] },
  { id: 'text', keys: ['text', 'textMuted', 'textFaint'] },
]
const paletteColors = computed(() => draft.palette ?? veyraColors(draft.mode).palette)
const statusColors = computed(() => draft.status ?? veyraColors(draft.mode).status)

function setPalette(key: keyof Palette, value: string) {
  draft.palette = { ...paletteColors.value, [key]: value }
}

function setStatus(key: keyof Status, value: string) {
  draft.status = { ...statusColors.value, [key]: value }
}

const shareCode = computed(() => encodeTheme(sanitizeTheme(draft)))
const codeBox = ref<HTMLTextAreaElement | null>(null)

function fitCode() {
  const box = codeBox.value
  if (!box) return
  box.style.height = 'auto'
  box.style.height = `${box.scrollHeight + 2}px`
}

watch([shareCode, codeBox], () => nextTick(fitCode))
const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

function copyCode(event: Event) {
  const box = (event.currentTarget as HTMLElement).closest('[data-share]')?.querySelector('textarea')
  let ok = false
  if (box) {
    box.focus()
    box.select()
    try { ok = document.execCommand('copy') } catch { ok = false }
  }
  if (!ok) void navigator.clipboard?.writeText(shareCode.value).catch(() => {})
  copied.value = true
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => { copied.value = false }, 1800)
}

const importText = ref('')
const importEverything = ref(false)
const importState = ref<'idle' | 'done' | 'error'>('idle')
watch(importText, () => { importState.value = 'idle' })

function applyImport() {
  const theme = decodeTheme(importText.value)
  if (!theme) {
    importState.value = 'error'
    return
  }
  replace(mergeImported(sanitizeTheme(draft), theme, importEverything.value))
  importState.value = 'done'
}

const confirmReset = ref(false)
let confirmTimer: ReturnType<typeof setTimeout> | undefined
function resetToDefault() {
  if (!confirmReset.value) {
    confirmReset.value = true
    clearTimeout(confirmTimer)
    confirmTimer = setTimeout(() => { confirmReset.value = false }, 3000)
    return
  }
  confirmReset.value = false
  replace(DEFAULT_THEME)
}

function revert() {
  replace(saved.value)
}

function setScope(next: Scope) {
  if (next === scope.value) return
  scope.value = next
  confirmUseDefault.value = false
  replace(themeFor(next))
  saved.value = themeFor(next)
}

const confirmUseDefault = ref(false)
let useDefaultTimer: ReturnType<typeof setTimeout> | undefined
function useDefault() {
  if (!confirmUseDefault.value) {
    confirmUseDefault.value = true
    clearTimeout(useDefaultTimer)
    useDefaultTimer = setTimeout(() => { confirmUseDefault.value = false }, 3000)
    return
  }
  confirmUseDefault.value = false
  clearPreviews()
  void post('settings:resetPersonal')
  personal.value = null
  replace(serverTheme.value)
  saved.value = serverTheme.value
}

const notifyStore = useNotifyStore()
const progressStore = useProgressStore()
const textUiStore = useTextUiStore()
const themeStore = useThemeStore()
let hideTimer: ReturnType<typeof setTimeout> | undefined

function previewNotify() {
  notifyStore.push({
    type: 'success',
    title: t('settings.preview.sample'),
    description: t('settings.preview.sample_desc'),
    style: draft.notify.style,
    position: draft.notify.position ?? undefined,
    duration: draft.notify.duration,
  })
}

let textSnap: { value: typeof textUiStore.current; item: typeof textUiStore.current } | null = null
let progressSnap: { value: typeof progressStore.current; item: typeof progressStore.current } | null = null
let progressTimer: ReturnType<typeof setTimeout> | undefined

function restoreProgress() {
  clearTimeout(progressTimer)
  if (!progressSnap) return
  if (progressStore.current === progressSnap.item) progressStore.current = progressSnap.value
  progressSnap = null
}

function restoreTextUi() {
  clearTimeout(hideTimer)
  if (!textSnap) return
  if (textUiStore.current === textSnap.item) textUiStore.current = textSnap.value
  textSnap = null
}

function previewProgress() {
  const before = progressSnap ? progressSnap.value : progressStore.current
  progressStore.stop()
  progressStore.start({ style: draft.progress.style, position: draft.progress.position, duration: 3000, label: t('settings.preview.sample'), canCancel: false })
  progressSnap = { value: before, item: progressStore.current }
  clearTimeout(progressTimer)
  progressTimer = setTimeout(restoreProgress, 3100)
}

function previewTextUi() {
  const before = textSnap ? textSnap.value : textUiStore.current
  textUiStore.show({ title: t('settings.preview.sample'), description: t('settings.preview.sample_desc'), keybind: 'E', position: draft.textui.position })
  textSnap = { value: before, item: textUiStore.current }
  clearTimeout(hideTimer)
  hideTimer = setTimeout(restoreTextUi, 4000)
}

function clearPreviews() {
  restoreTextUi()
  restoreProgress()
}

function cancel() {
  clearPreviews()
  applyTheme(themeStore.theme)
  void post('settings:close')
  emit('close')
}

const justSaved = ref(false)
let savedTimer: ReturnType<typeof setTimeout> | undefined

function save() {
  clearPreviews()
  saved.value = sanitizeTheme(draft)
  if (scope.value === 'personal') {
    personal.value = saved.value
    void post('settings:savePersonal', toSavePayload(draft))
  } else {
    serverTheme.value = saved.value
    void post('settings:save', toSavePayload(draft))
  }
  justSaved.value = true
  clearTimeout(savedTimer)
  savedTimer = setTimeout(() => { justSaved.value = false }, 2500)
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && !event.defaultPrevented) cancel()
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  clearTimeout(hideTimer)
  clearTimeout(progressTimer)
  clearTimeout(confirmTimer)
  clearTimeout(copiedTimer)
  clearTimeout(savedTimer)
  clearTimeout(useDefaultTimer)
  offPersonal()
  offPersonalFailed()
})

const PRESET_CUSTOM = { none: 0, sm: 25, md: 50, lg: 100, custom: 50 } as const
function pickRadius(radius: RadiusPreset) {
  if (radius === 'custom' && draft.radius !== 'custom') draft.radiusCustom = PRESET_CUSTOM[draft.radius]
  draft.radius = radius
}
</script>

<template>
  <div class="pointer-events-auto fixed inset-0 grid place-items-center bg-black/50">
    <main class="win flex overflow-hidden rounded-[1rem] border border-border bg-bg-base text-text-primary" data-test="settings">
      <aside class="flex w-56 shrink-0 flex-col border-r border-border bg-bg-surface">
        <div class="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4">
          <div class="grid size-9 place-items-center rounded-lg border border-border bg-bg-muted">
            <SlidersHorizontal class="size-4" />
          </div>
          <div class="leading-tight">
            <p class="text-sm font-semibold">hype-ui</p>
            <p class="text-[11px] text-text-faint">{{ t('settings.panel_sub') }}</p>
          </div>
        </div>

        <nav class="flex flex-1 flex-col gap-4 overflow-y-auto p-3">
          <div v-for="group in GROUPS" :key="group.id" class="flex flex-col gap-0.5">
            <p class="px-2.5 pb-1 text-[10px] font-semibold tracking-wider text-text-faint uppercase">{{ t(`settings.groups.${group.id}`) }}</p>
            <button
              v-for="item in group.items"
              :key="item.id"
              type="button"
              :data-test="`tab-${item.id}`"
              :aria-current="tab === item.id ? 'page' : undefined"
              :class="[
                'flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors',
                tab === item.id ? 'bg-bg-muted-hover font-medium text-text-primary' : 'text-text-muted hover:bg-bg-muted hover:text-text-primary',
              ]"
              @click="tab = item.id"
            >
              <component :is="item.icon" class="size-4 shrink-0" />
              {{ t(`settings.tabs.${item.id}`) }}
            </button>
          </div>
        </nav>

        <div class="border-t border-border p-3">
          <button
            type="button"
            data-test="cancel"
            class="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm text-danger transition-colors hover:bg-danger/10"
            @click="cancel"
          >
            <LogOut class="size-4 shrink-0" /> {{ t('settings.close') }}
          </button>
        </div>
      </aside>

      <div class="relative flex min-w-0 flex-1 flex-col">
        <header class="flex h-16 shrink-0 items-center gap-4 border-b border-border px-6">
          <div class="min-w-0 leading-tight">
            <h2 class="text-sm font-semibold">{{ t(`settings.tabs.${tab}`) }}</h2>
            <p class="truncate text-xs text-text-faint">{{ t(`settings.tab_desc.${tab}`) }}</p>
          </div>
          <div class="ml-auto flex shrink-0 items-center gap-3">
            <Transition name="fade">
              <span v-if="justSaved && !dirty" role="status" class="flex items-center gap-1.5 text-xs text-success" data-test="saved">
                <Check class="size-3.5" /> {{ t('settings.saved') }}
              </span>
            </Transition>
            <span class="look" data-test="look">
              <i :style="{ background: draft.accent }" />
              {{ preset ? t(`settings.themes.${preset}.name`) : t('settings.custom_look') }}
            </span>
            <Button size="sm" :variant="confirmReset ? 'danger' : 'outline'" data-test="reset-default" @click="resetToDefault">
              <RotateCcw class="size-3.5" /> {{ confirmReset ? t('settings.reset_confirm') : t('settings.reset_default') }}
            </Button>
          </div>
        </header>

        <div v-if="playerThemes" class="flex h-11 shrink-0 items-center gap-3 border-b border-border bg-bg-surface px-6" data-test="scope-bar">
          <div v-if="showScopes" class="seg">
            <button type="button" data-test="scope-personal" :class="{ on: scope === 'personal' }" @click="setScope('personal')">
              <CircleUser class="mr-1.5 inline size-3.5 align-[-2px]" />{{ t('settings.scope_personal') }}
            </button>
            <button type="button" data-test="scope-server" :class="{ on: scope === 'server' }" @click="setScope('server')">
              <Server class="mr-1.5 inline size-3.5 align-[-2px]" />{{ t('settings.scope_server') }}
            </button>
          </div>
          <template v-if="scope === 'personal'">
            <p class="flex items-center gap-2 text-xs text-text-muted" data-test="scope-status">
              <span :class="['size-1.5 shrink-0 rounded-full', personal ? 'bg-accent' : 'bg-text-faint']" />{{ personal ? t('settings.using_personal') : t('settings.using_default') }}
            </p>
            <Button v-if="personal" class="ml-auto" size="sm" :variant="confirmUseDefault ? 'danger' : 'outline'" data-test="use-default" @click="useDefault">
              <RotateCcw class="size-3.5" /> {{ confirmUseDefault ? t('settings.use_default_confirm') : t('settings.use_default') }}
            </Button>
          </template>
          <p v-else class="text-xs text-text-muted">{{ t('settings.server_hint') }}</p>
        </div>

        <div class="flex min-h-0 flex-1">
          <section data-scroll :class="['min-h-0 flex-1 overflow-y-auto p-6', dirty && 'pb-24']">
            <div v-if="tab === 'themes'" class="flex flex-col gap-4">
              <p class="text-xs text-text-faint">{{ t('settings.themes_note') }}</p>
              <div class="grid grid-cols-3 gap-3">
                <ThemeCard v-for="p in THEME_PRESETS" :key="p.id" :preset="p" :active="preset === p.id" @pick="pickTheme(p.id)" />
              </div>
            </div>

            <div v-else-if="tab === 'share'" class="flex flex-col gap-3">
              <SettingsCard :title="t('settings.share.export_title')" :description="t('settings.share.export_desc')" :icon="Upload">
                <div class="flex flex-col gap-3" data-share>
                  <textarea
                    ref="codeBox"
                    :value="shareCode"
                    readonly
                    rows="1"
                    spellcheck="false"
                    class="code"
                    data-test="share-code"
                    @focus="($event.target as HTMLTextAreaElement).select()"
                  />
                  <div>
                    <Button size="sm" variant="outline" data-test="share-copy" @click="copyCode">
                      <Check v-if="copied" class="size-3.5" /><ClipboardCopy v-else class="size-3.5" />
                      {{ copied ? t('settings.share.copied') : t('settings.share.copy') }}
                    </Button>
                  </div>
                </div>
              </SettingsCard>

              <SettingsCard :title="t('settings.share.import_title')" :description="t('settings.share.import_desc')" :icon="Download">
                <Textarea v-model="importText" :rows="3" :maxlength="8000" :placeholder="t('settings.share.placeholder')" data-test="import-code" class="font-mono text-xs" />
                <SettingRow :label="t('settings.share.everything')" :description="t('settings.share.everything_desc')">
                  <Switch v-model="importEverything" data-test="import-everything" />
                </SettingRow>
                <div class="flex items-center gap-3">
                  <Button size="sm" :disabled="!importText.trim()" data-test="import-apply" @click="applyImport">{{ t('settings.share.apply') }}</Button>
                  <p v-if="importState === 'error'" role="alert" class="text-xs text-danger" data-test="import-error">{{ t('settings.share.error') }}</p>
                  <p v-else-if="importState === 'done'" role="status" class="text-xs text-success" data-test="import-done">{{ t('settings.share.done') }}</p>
                </div>
              </SettingsCard>
            </div>

            <div v-else-if="tab === 'appearance'" class="flex flex-col gap-3">
              <SettingsCard :title="t('settings.cards.colors.title')" :description="t('settings.cards.colors.desc')" :icon="Pipette">
                <template v-if="draft.status" #actions>
                  <Button size="sm" variant="outline" data-test="status-reset" @click="draft.status = null">{{ t('settings.status_reset') }}</Button>
                </template>
                <SettingRow :label="t('settings.colors.accent.name')" :description="t('settings.colors.accent.desc')">
                  <ColorField v-model="draft.accent" :label="t('settings.colors.accent.name')" test="color-accent" />
                </SettingRow>
                <SettingRow v-for="key in STATUS_KEYS" :key="key" :label="t(`settings.colors.${key}.name`)" :description="t(`settings.colors.${key}.desc`)">
                  <ColorField :model-value="statusColors[key]" :label="t(`settings.colors.${key}.name`)" :test="`color-${key}`" @update:model-value="setStatus(key, $event)" />
                </SettingRow>
              </SettingsCard>

              <SettingsCard :title="t('settings.cards.surface.title')" :description="draft.palette ? t('settings.palette_from', paletteFrom ? t(`settings.themes.${paletteFrom}.name`) : t('settings.custom_look')) : t('settings.palette_none')" :icon="Blend">
                <template v-if="draft.palette" #actions>
                  <Button size="sm" variant="outline" data-test="palette-clear" @click="draft.palette = null">{{ t('settings.palette_clear') }}</Button>
                </template>
                <SettingRow :label="t('settings.mode')" :description="draft.palette || draft.status ? t('settings.mode_hint') : undefined">
                  <div class="seg">
                    <button type="button" :class="{ on: draft.mode === 'dark' }" @click="setMode('dark')">{{ t('settings.mode_dark') }}</button>
                    <button type="button" :class="{ on: draft.mode === 'light' }" @click="setMode('light')">{{ t('settings.mode_light') }}</button>
                  </div>
                </SettingRow>
                <template v-for="group in COLOR_GROUPS" :key="group.id">
                  <p class="grp">{{ t(`settings.color_groups.${group.id}`) }}</p>
                  <SettingRow v-for="key in group.keys" :key="key" :label="t(`settings.colors.${key}.name`)" :description="t(`settings.colors.${key}.desc`)">
                    <ColorField :model-value="paletteColors[key]" :label="t(`settings.colors.${key}.name`)" :test="`color-${key}`" @update:model-value="setPalette(key, $event)" />
                  </SettingRow>
                </template>
              </SettingsCard>

              <SettingsCard :title="t('settings.cards.shape.title')" :description="t('settings.cards.shape.desc')" :icon="Shapes">
                <SettingRow :label="t('settings.radius')">
                  <div class="seg">
                    <button v-for="r in RADII" :key="r" type="button" :class="{ on: draft.radius === r }" @click="pickRadius(r)">{{ t(`settings.radius_options.${r}`) }}</button>
                  </div>
                </SettingRow>
                <div v-if="draft.radius === 'custom'" class="-mt-1 flex items-center gap-3 pl-[45%]">
                  <Slider v-model="draft.radiusCustom" :min="0" :max="100" :step="1" class="flex-1" />
                </div>
                <SettingRow :label="t('settings.scale')">
                  <div class="rng"><Slider v-model="draft.scale" :min="50" :max="150" :step="5" class="flex-1" /><span>{{ draft.scale }}%</span></div>
                </SettingRow>
                <SettingRow :label="t('settings.opacity')">
                  <div class="rng"><Slider v-model="draft.opacity" :min="50" :max="100" :step="1" class="flex-1" /><span>{{ draft.opacity }}%</span></div>
                </SettingRow>
              </SettingsCard>

              <SettingsCard :title="t('settings.cards.sound.title')" :description="t('settings.cards.sound.desc')" :icon="Volume2">
                <template #actions><Switch v-model="draft.sound" /></template>
              </SettingsCard>
            </div>

            <div v-else-if="tab === 'notify'" class="flex flex-col gap-3">
              <SettingsCard :title="t('settings.cards.style.title')" :description="t('settings.cards.style.desc')" :icon="MessageSquare">
                <template #actions>
                  <Button variant="outline" size="sm" data-test="preview-notify" @click="previewNotify"><Play class="size-3.5" /> {{ t('settings.preview_btn') }}</Button>
                </template>
                <div class="choices c4">
                  <button v-for="s in NOTIFY_STYLES" :key="s" type="button" class="choice" :class="{ on: draft.notify.style === s }" :data-test="`notify-style-${s}`" @click="draft.notify.style = s">
                    <b>{{ s }}</b><span>{{ t(`settings.notify_styles.${s}`) }}</span>
                  </button>
                </div>
              </SettingsCard>
              <SettingsCard :title="t('settings.cards.place.title')" :description="t('settings.cards.place.desc')" :icon="CircleDot">
                <PositionMap v-model="draft.notify.position" auto test="notify-pos" />
              </SettingsCard>
              <SettingsCard :title="t('settings.cards.timing.title')" :description="t('settings.cards.timing.desc')" :icon="Timer">
                <div class="rng"><Slider v-model="draft.notify.duration" :min="1000" :max="30000" :step="500" class="flex-1" /><span>{{ (draft.notify.duration / 1000).toFixed(1) }}s</span></div>
              </SettingsCard>
            </div>

            <div v-else-if="tab === 'progress'" class="flex flex-col gap-3">
              <SettingsCard :title="t('settings.cards.style.title')" :description="t('settings.cards.style.desc')" :icon="Loader">
                <template #actions>
                  <Button variant="outline" size="sm" data-test="preview-progress" @click="previewProgress"><Play class="size-3.5" /> {{ t('settings.preview_btn') }}</Button>
                </template>
                <div class="choices c3">
                  <button v-for="s in PROGRESS_STYLES" :key="s" type="button" class="choice" :class="{ on: draft.progress.style === s }" @click="draft.progress.style = s">
                    <b>{{ s }}</b><span>{{ t(`settings.progress_styles.${s}`) }}</span>
                  </button>
                </div>
              </SettingsCard>
              <SettingsCard :title="t('settings.cards.place.title')" :description="t('settings.cards.place.desc')" :icon="CircleDot">
                <PositionMap :model-value="draft.progress.position" test="progress-pos" @update:model-value="draft.progress.position = $event ?? draft.progress.position" />
              </SettingsCard>
            </div>

            <div v-else-if="tab === 'textui'" class="flex flex-col gap-3">
              <SettingsCard :title="t('settings.cards.place.title')" :description="t('settings.cards.place.desc')" :icon="CircleDot">
                <template #actions>
                  <Button variant="outline" size="sm" data-test="preview-textui" @click="previewTextUi"><Play class="size-3.5" /> {{ t('settings.preview_btn') }}</Button>
                </template>
                <PositionMap :model-value="draft.textui.position" test="textui-pos" @update:model-value="draft.textui.position = $event ?? draft.textui.position" />
              </SettingsCard>
            </div>

            <div v-else class="flex flex-col gap-3">
              <SettingsCard :title="t('settings.cards.dialogs.title')" :description="t('settings.cards.dialogs.desc')" :icon="SquareMenu">
                <SettingRow :label="t('settings.alert_style')">
                  <div class="seg">
                    <button v-for="s in DIALOG_STYLES" :key="s" type="button" :data-test="`alert-style-${s}`" :class="{ on: draft.alert.style === s }" @click="draft.alert.style = s">{{ t(`settings.dialog_styles.${s}`) }}</button>
                  </div>
                </SettingRow>
                <SettingRow :label="t('settings.context_style')">
                  <div class="seg">
                    <button v-for="s in DIALOG_STYLES" :key="s" type="button" :data-test="`context-style-${s}`" :class="{ on: draft.context.style === s }" @click="draft.context.style = s">{{ t(`settings.dialog_styles.${s}`) }}</button>
                  </div>
                </SettingRow>
              </SettingsCard>
              <SettingsCard :title="t('settings.cards.wheel.title')" :description="t('settings.cards.wheel.desc')" :icon="CircleDot">
                <div class="choices c3">
                  <button v-for="s in RADIAL_STYLES" :key="s" type="button" class="choice" :class="{ on: draft.radial.style === s }" :data-test="`radial-style-${s}`" @click="draft.radial.style = s">
                    <b>{{ s }}</b><span>{{ t(`settings.radial_styles.${s}`) }}</span>
                  </button>
                </div>
              </SettingsCard>
            </div>
          </section>

        </div>

        <Transition name="bar">
          <div v-if="dirty" class="absolute inset-x-5 bottom-5 z-10">
            <div role="status" class="flex items-center justify-between gap-4 rounded-2xl border border-border bg-bg-elevated px-4 py-3 shadow-2xl">
              <p class="flex items-center gap-2 text-sm"><span class="size-2 shrink-0 rounded-full bg-warning" /> {{ t('settings.unsaved') }}</p>
              <div class="flex shrink-0 items-center gap-2">
                <Button variant="outline" size="sm" data-test="revert" @click="revert">{{ t('settings.revert') }}</Button>
                <Button size="sm" data-test="save" @click="save">{{ t('settings.save') }}</Button>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </main>
  </div>
</template>

<style scoped>
.win { width: 1000px; height: 720px; max-width: 96vw; max-height: 92vh; box-shadow: 0 30px 60px -20px rgb(0 0 0 / 0.7); }

.look { display: inline-flex; align-items: center; gap: 7px; padding: 4px 10px; font-size: 12px; font-weight: 500; color: var(--color-text-primary); border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-bg-muted); }
.look i { width: 8px; height: 8px; border-radius: 50%; }

.seg { display: inline-flex; gap: 2px; padding: 2px; background: var(--color-bg-muted); border: 1px solid var(--color-border); border-radius: calc(8px * var(--ui-radius-k, 1)); }
.seg button { padding: 4px 11px; font-size: 12px; color: var(--color-text-muted); border-radius: calc(6px * var(--ui-radius-k, 1)); cursor: pointer; transition: background-color 0.12s, color 0.12s; }
.seg button:hover { color: var(--color-text-primary); }
.seg button.on { background: var(--color-bg-surface); color: var(--color-text-primary); box-shadow: inset 0 0 0 1px var(--color-border), 0 1px 2px rgb(0 0 0 / 0.18); }

.choices { display: grid; gap: 8px; }
.choices.c4 { grid-template-columns: repeat(4, 1fr); }
.choices.c3 { grid-template-columns: repeat(3, 1fr); }
.choice { display: flex; flex-direction: column; gap: 2px; padding: 9px 11px; text-align: left; cursor: pointer; background: var(--color-bg-base); border: 1px solid var(--color-border); border-radius: calc(10px * var(--ui-radius-k, 1)); transition: border-color 0.12s, background-color 0.12s; }
.choice b { font-family: var(--font-mono, ui-monospace, monospace); font-size: 12px; font-weight: 600; color: var(--color-text-primary); }
.choice span { font-size: 11px; color: var(--color-text-faint); }
.choice:hover { background: var(--color-bg-muted); }
.choice.on { border-color: var(--accent); background: var(--color-bg-muted); }

.rng { display: flex; width: 260px; align-items: center; gap: 12px; }
.rng span { width: 44px; text-align: right; font-size: 12px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }

.grp { margin-top: 4px; padding-top: 12px; font-size: 10px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-text-faint); border-top: 1px solid var(--color-border); }

.code { width: 100%; resize: none; padding: 10px 12px; font-family: var(--font-mono, ui-monospace, monospace); font-size: 11.5px; line-height: 1.5; word-break: break-all; color: var(--color-text-muted); background: var(--color-bg-base); border: 1px solid var(--color-border); border-radius: calc(10px * var(--ui-radius-k, 1)); overflow: hidden; }
.code:focus { color: var(--color-text-primary); border-color: var(--color-text-faint); }

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.bar-enter-active { transition: transform 0.2s ease-out, opacity 0.2s ease-out; }
.bar-leave-active { transition: transform 0.15s ease-in, opacity 0.15s ease-in; }
.bar-enter-from, .bar-leave-to { transform: translateY(16px); opacity: 0; }
</style>
