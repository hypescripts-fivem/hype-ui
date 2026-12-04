<script setup lang="ts">
import { computed } from 'vue'
import { resolveIcon } from '@/icons/resolve'

const props = defineProps<{ name: string }>()

const resolved = computed(() => resolveIcon(props.name))
</script>

<template>
  <component :is="resolved.component" v-if="resolved?.kind === 'lucide'" />
  <i v-else-if="resolved?.kind === 'fa'" :class="resolved.className" aria-hidden="true" />
</template>
