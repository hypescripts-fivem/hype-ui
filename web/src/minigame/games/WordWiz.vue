<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { isTurkishList, upperWord, type Settings } from '../presets'
import { scoreGuess } from '../logic'

const props = defineProps<{ settings: Settings['wordWiz']; round: number }>()
const emit = defineEmits<{ round: [ok: boolean]; meta: [text: string] }>()

const LENGTH = 5
const answer = props.settings.words[Math.floor(Math.random() * props.settings.words.length)] ?? 'LASER'
const turkish = isTurkishList(props.settings.words)
const guesses = ref<{ word: string; marks: ('g' | 'y' | 'x')[] }[]>([])
const typing = ref('')
let done = false

const tell = () => emit('meta', `${Math.min(guesses.value.length + 1, props.settings.tries)}/${props.settings.tries}`)

function tile(row: number, col: number) {
  const guess = guesses.value[row]
  if (guess) return { ch: guess.word[col], mark: guess.marks[col] }
  if (row === guesses.value.length && !done) return { ch: typing.value[col] ?? '', mark: col === typing.value.length ? 'cur' : '' }
  return { ch: '', mark: '' }
}

function onKey(event: KeyboardEvent) {
  if (done || event.repeat) return
  if (event.key === 'Backspace') {
    typing.value = typing.value.slice(0, -1)
  } else if (event.key === 'Enter') {
    if (typing.value.length < LENGTH) return
    const word = typing.value
    guesses.value.push({ word, marks: scoreGuess(word, answer) })
    typing.value = ''
    if (word === answer) { done = true; emit('round', true) }
    else if (guesses.value.length >= props.settings.tries) { done = true; emit('round', false) }
    else tell()
  } else if (/^[a-zçğıöşüİ]$/i.test(event.key)) {
    if (typing.value.length < LENGTH) typing.value += upperWord(event.key, turkish)
  } else {
    return
  }
  event.preventDefault()
}

onMounted(() => { window.addEventListener('keydown', onKey); tell() })
onBeforeUnmount(() => { done = true; window.removeEventListener('keydown', onKey) })
</script>

<template>
  <div class="ww">
    <div v-for="r in settings.tries" :key="r" class="row" data-test="row">
      <div
        v-for="c in LENGTH"
        :key="c"
        class="tile"
        :class="tile(r - 1, c - 1).mark"
        data-test="tile"
      >{{ tile(r - 1, c - 1).ch }}</div>
    </div>
  </div>
</template>

<style scoped>
.ww { display: grid; gap: 5px; }
.row { display: flex; gap: 5px; }
.tile { width: 40px; height: 40px; display: grid; place-items: center; border: 1px solid var(--color-border); border-radius: calc(6px * var(--ui-radius-k, 1)); background: var(--color-bg-muted); font-family: var(--font-mono, ui-monospace, monospace); font-size: 16px; font-weight: 800; color: var(--color-text-primary); transition: background-color 0.15s, border-color 0.15s; }
.tile.cur { border-color: var(--accent); }
.tile.g { background: #15803d; border-color: #34d399; color: #fff; }
.tile.y { background: #a16207; border-color: #fbbf24; color: #fff; }
.tile.x { background: color-mix(in srgb, var(--color-bg-muted) 60%, transparent); color: var(--color-text-faint); }
</style>
