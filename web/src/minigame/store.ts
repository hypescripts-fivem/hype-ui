import { ref } from 'vue'
import { defineStore } from 'pinia'
import { onAction, post } from '@/nui/bridge'
import { playSound } from '@/utils/sound'
import { normalizeMinigame, type MinigameData } from './normalize'

export const RESULT_MS = 600

export const useMinigameStore = defineStore('minigame', () => {
  const current = ref<MinigameData | null>(null)
  const round = ref(0)
  const results = ref<('ok' | 'bad')[]>([])
  const finished = ref<boolean | null>(null)
  let hideTimer: ReturnType<typeof setTimeout> | undefined
  let pending: { id: number; success: boolean } | null = null

  function sendResult() {
    if (!pending) return
    void post('minigame:result', pending)
    pending = null
  }

  function open(data: unknown) {
    const game = normalizeMinigame(data)
    if (!game) return
    clearTimeout(hideTimer)
    sendResult()
    current.value = game
    round.value = 0
    results.value = []
    finished.value = null
  }

  function close() {
    clearTimeout(hideTimer)
    pending = null
    current.value = null
    finished.value = null
  }

  function finish(success: boolean) {
    const game = current.value
    if (!game || finished.value !== null) return
    finished.value = success
    playSound(success ? 'success' : 'error')
    pending = { id: game.id, success }
    hideTimer = setTimeout(() => {
      sendResult()
      if (current.value?.id === game.id) close()
    }, RESULT_MS)
  }

  function roundResult(ok: boolean) {
    const game = current.value
    if (!game || finished.value !== null) return
    results.value.push(ok ? 'ok' : 'bad')
    if (!ok) return finish(false)
    playSound('click')
    round.value++
    if (round.value >= game.rounds) finish(true)
  }

  function cancel() {
    if (!current.value || finished.value !== null) return
    results.value.push('bad')
    finish(false)
  }

  onAction('minigame:open', open)
  onAction('minigame:close', close)

  return { current, round, results, finished, open, close, roundResult, cancel }
})
