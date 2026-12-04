<script setup lang="ts">
const styles = ['ox', 'island', 'ribbon', 'ring'] as const
const types = ['success', 'error', 'info', 'warning'] as const

const SAMPLES = {
  success: { title: 'Vehicle parked', description: 'Garage: Pillbox Hill' },
  error: { title: 'Payment failed', description: 'Not enough cash' },
  info: { title: 'New message', description: 'Check your phone' },
  warning: { title: 'Low fuel', description: 'Find a gas station' },
}

const progressStyles = ['island', 'segments', 'line'] as const

const send = (action: string, payload: unknown) => window.postMessage({ action, payload }, '*')

const notify = (style: string, type: string) => send('notify', { style, type, ...SAMPLES[type as keyof typeof SAMPLES] })

function burst(style: string) {
  types.forEach((type, i) => setTimeout(() => notify(style, type), i * 350))
}

const startProgress = (style: string, canCancel = true) =>
  send('progress:start', { style, duration: 5000, label: 'Repairing vehicle', canCancel })
const cancelProgress = () => send('progress:stop', {})

const showTextUi = (data: unknown) => send('textui:show', data)
const hideTextUi = () => send('textui:hide', {})

import { useThemeStore } from '@/stores/theme'
const themeStore = useThemeStore()
const openSettings = () => send('settings:open', { server: themeStore.theme, personal: null, isAdmin: true, playerThemes: true })

function setTheme(patch: Record<string, unknown>) {
  send('theme:set', patch)
}

const opts = [{ value: 'a', label: 'Seçenek A' }, { value: 'b', label: 'Seçenek B' }, { value: 'c', label: 'Seçenek C' }]
const inputAll = {
  id: 1, heading: 'Karakter oluştur', subtitle: 'Tüm satır türleri', size: 'md', allowCancel: true,
  rows: [
    { type: 'input', label: 'Ad', description: 'Tam adın', required: true, icon: 'user' },
    { type: 'input', label: 'Parola', password: true },
    { type: 'number', label: 'Yaş', min: 18, max: 99, default: 25 },
    { type: 'checkbox', label: 'Şartları kabul ediyorum', required: true },
    { type: 'select', label: 'Şehir', options: opts, default: 'a' },
    { type: 'multi-select', label: 'Yetenekler', options: opts, maxSelectedValues: 2 },
    { type: 'slider', label: 'Seviye', min: 0, max: 10, default: 3 },
    { type: 'date', label: 'Doğum tarihi', returnString: true, format: 'DD/MM/YYYY' },
    { type: 'date-range', label: 'Tarih aralığı' },
    { type: 'time', label: 'Saat', default: '12:00' },
    { type: 'textarea', label: 'Biyografi', maxLength: 200 },
    { type: 'color', label: 'Renk', default: '#3b82f6' },
  ],
}

const ctxRoot = {
  id: 1, title: 'Araç etkileşimi', position: 'top-right', canClose: true, hasParent: false,
  options: [
    { title: 'Araç bilgisi', description: 'Plaka, sahip, durum', icon: 'car', metadata: [{ label: 'Plaka', value: 'HYPE 042' }, { label: 'Motor', value: 87, progress: 87 }] },
    { title: 'Tamir', description: 'Alt menü', icon: 'wrench', hasMenu: true },
    { title: 'Yakıt', description: 'Depo doluluğu', icon: 'fuel', progress: 62 },
    { title: 'Çek', description: 'Yetkin yok', icon: 'ban', disabled: true },
  ],
}
const ctxSub = {
  id: 2, title: 'Tamir', position: 'top-right', canClose: true, hasParent: true,
  options: [{ title: 'Motor', description: 'Motoru tamir et' }, { title: 'Lastikler', description: '4 lastiği değiştir' }],
}

const radialItems = [
  { label: 'Araç', icon: 'car' }, { label: 'Kişisel', icon: 'user' }, { label: 'İş', icon: 'briefcase' },
  { label: 'Ev', icon: 'house' }, { label: 'Telefon', icon: 'smartphone' }, { label: 'Alt menü', icon: 'folder', hasMenu: true },
]
const radialMore = Array.from({ length: 11 }, (_, i) => ({ label: `Öğe ${i + 1}`, icon: 'star' }))

const minigames = ['circleProgress', 'keyCircle', 'keySpam', 'numberSlide', 'pathFind', 'lightsOut', 'untangle', 'wordWiz'] as const
let minigameId = 0
const playMinigame = (game: string, difficulty: string) => send('minigame:open', { id: ++minigameId, game, difficulty })

const vehicleMenu = {
  id: 1, title: 'Araç menüsü', position: 'top-left', canClose: true,
  options: [
    { label: 'Araç rengi', icon: 'car', values: ['Siyah', 'Beyaz', 'Kırmızı', 'Mavi'], description: 'Aracın ana rengini seç' },
    { label: 'Farlar', icon: 'lightbulb', checked: true, description: 'Xenon farları aç / kapat' },
    { label: 'Jant', icon: 'circle-dot', defaultIndex: 2, values: [{ label: 'Spor', description: 'Hafif alaşım' }, { label: 'Off-road', description: 'Kalın lastik' }, { label: 'Klasik', description: 'Krom' }] },
    { label: 'Yakıt', icon: 'fuel', progress: 62, description: 'Depo doluluğu' },
    { label: 'Tamir et', icon: 'wrench', description: '$250 — motoru tamir eder' },
    { label: 'Yıka', icon: 'droplets', description: '$50' },
    { label: 'İkincil renk', icon: 'palette', defaultIndex: 3, values: ['Siyah', 'Gri', 'Altın'] },
    { label: 'Korna', icon: 'volume-2', values: ['1', '2', '3', '4', '5'] },
    { label: 'Cam filmi', icon: 'square', checked: false },
  ],
}
</script>

<template>
  <div class="dev-panel">
    <h1>hype-ui dev</h1>

    <section>
      <h2>Notify</h2>
      <div v-for="style in styles" :key="style" class="row">
        <span class="label">{{ style }}</span>
        <button v-for="type in types" :key="type" @click="notify(style, type)">{{ type }}</button>
        <button @click="burst(style)">burst of 4</button>
      </div>
    </section>

    <section>
      <h2>Progress</h2>
      <div v-for="style in progressStyles" :key="style" class="row">
        <span class="label">{{ style }}</span>
        <button @click="startProgress(style)">start</button>
        <button @click="startProgress(style, false)">no cancel</button>
      </div>
      <div class="row"><button @click="cancelProgress">cancel</button></div>
    </section>

    <section>
      <h2>Text UI</h2>
      <div class="row">
        <button @click="showTextUi({ title: 'Garaja eriş', description: 'Pillbox Hill Garajı', keybind: 'E' })">lation shape</button>
        <button @click="showTextUi({ title: '[E] Garaj', position: 'right-center', icon: 'warehouse' })">ox shape</button>
        <button @click="hideTextUi">hide</button>
      </div>
    </section>

    <section>
      <h2>Alert</h2>
      <div class="row">
        <button @click="send('alert:open', { header: 'Aracı sat?', content: 'Sultan RS **$42,000** karşılığında satılacak.\nBu işlem geri alınamaz.', cancel: true, type: 'warning', labels: { confirm: 'Sat' } })">cancel + confirm</button>
        <button @click="send('alert:open', { title: 'Bilgi', description: 'Tek butonlu uyarı', size: 'xs' })">single</button>
        <button @click="send('alert:close', {})">close</button>
      </div>
    </section>

    <section>
      <h2>Input</h2>
      <div class="row">
        <button @click="send('input:open', inputAll)">all 11 row types</button>
        <button @click="send('input:open', { id: 1, heading: 'Kayıt', rows: [{ type: 'input', label: 'Ad', required: true }, 'Soyad'], allowCancel: false })">ox, no cancel</button>
        <button @click="send('input:close', {})">close</button>
      </div>
    </section>

    <section>
      <h2>Context</h2>
      <div class="row">
        <button @click="send('context:show', ctxRoot)">menu</button>
        <button @click="send('context:show', { ...ctxRoot, position: 'bottom-left' })">bottom-left</button>
        <button @click="send('context:show', ctxSub)">submenu</button>
        <button @click="send('context:hide', {})">hide</button>
      </div>
    </section>

    <section>
      <h2>List menu</h2>
      <div class="row">
        <button @click="send('menu:show', vehicleMenu)">top-left</button>
        <button @click="send('menu:show', { ...vehicleMenu, position: 'top-right' })">top-right</button>
        <button @click="send('menu:show', { ...vehicleMenu, position: 'bottom-left' })">bottom-left</button>
        <button @click="send('menu:show', { ...vehicleMenu, position: 'bottom-right', startIndex: 5 })">bottom-right</button>
        <button @click="send('menu:hide', {})">hide</button>
      </div>
    </section>

    <section>
      <h2>Minigame</h2>
      <div v-for="level in ['easy', 'medium', 'hard']" :key="level" class="row">
        <span class="label">{{ level }}</span>
        <button v-for="game in minigames" :key="game" @click="playMinigame(game, level)">{{ game }}</button>
      </div>
      <div class="row">
        <button @click="send('minigame:close', {})">close</button>
      </div>
    </section>

    <section>
      <h2>Radial</h2>
      <div class="row">
        <button @click="send('radial:show', { id: 1, items: radialItems, sub: false, page: 0 })">6 items</button>
        <button @click="send('radial:show', { id: 2, items: radialItems.slice(0, 4), sub: true, page: 0 })">submenu</button>
        <button @click="send('radial:show', { id: 3, items: radialMore, sub: false, page: 0 })">11 items (more)</button>
        <button @click="send('radial:hide', {})">hide</button>
      </div>
    </section>

    <section>
      <h2>Theme</h2>
      <div class="row">
        <button @click="setTheme({ mode: 'dark' })">dark</button>
        <button @click="setTheme({ mode: 'light' })">light</button>
        <button @click="setTheme({ sound: false })">sound off</button>
        <button @click="setTheme({ sound: true })">sound on</button>
        <button @click="openSettings">Settings</button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.dev-panel { position: fixed; left: 12px; bottom: 12px; z-index: 9999; pointer-events: auto; width: 360px; padding: 12px; border-radius: 10px; background: #111418ee; border: 1px solid #ffffff22; color: #ddd; font-size: 12px; }
h1 { font-size: 13px; margin-bottom: 8px; }
h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #888; margin: 8px 0 4px; }
.row { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 4px; align-items: center; }
.label { width: 52px; color: #888; }
button { padding: 4px 8px; border-radius: 6px; border: 1px solid #ffffff22; background: #1c2128; color: #ddd; cursor: pointer; }
button:hover { background: #2a313b; }
</style>
