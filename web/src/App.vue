<script setup lang="ts">
import { defineAsyncComponent, onMounted, ref } from 'vue'
import { isNative, onAction, post } from './nui/bridge'
import { normalizeSettingsOpen, type SettingsOpen } from './settings/open'
import SettingsPanel from './settings/SettingsPanel.vue'
import NotifyLayer from './notify/NotifyLayer.vue'
import ProgressLayer from './progress/ProgressLayer.vue'
import TextUi from './textui/TextUi.vue'
import AlertLayer from './alert/AlertLayer.vue'
import InputLayer from './input/InputLayer.vue'
import ContextLayer from './context/ContextLayer.vue'
import MenuLayer from './menu/MenuLayer.vue'
import RadialLayer from './radial/RadialLayer.vue'
import MinigameLayer from './minigame/MinigameLayer.vue'
import { useSettingsStore } from './settings/store'
const DevPanel = import.meta.env.DEV ? defineAsyncComponent(() => import('./dev/DevPanel.vue')) : null

const settings = ref<SettingsOpen | null>(null)
const settingsState = useSettingsStore()
onAction('settings:open', (payload) => { settings.value = normalizeSettingsOpen(payload); settingsState.open = true; settingsKey.value++ })
function closeSettings() { settings.value = null; settingsState.open = false }
const settingsKey = ref(0)

onMounted(() => void post('ui:ready'))
</script>

<template>
  <div class="pointer-events-none fixed inset-0 overflow-hidden">
    <NotifyLayer />
    <ProgressLayer />
    <TextUi />
    <ContextLayer />
    <MenuLayer />
    <RadialLayer />
    <MinigameLayer />
    <AlertLayer />
    <InputLayer />
    <SettingsPanel
      v-if="settings"
      :key="settingsKey"
      :initial="settings.server"
      :personal="settings.personal"
      :is-admin="settings.isAdmin"
      :player-themes="settings.playerThemes"
      @close="closeSettings" />
  </div>
  <DevPanel v-if="DevPanel && !isNative" />
</template>
