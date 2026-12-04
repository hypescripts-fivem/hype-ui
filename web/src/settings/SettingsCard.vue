<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{ title: string; description?: string; icon?: Component }>()
</script>

<template>
  <section class="flex flex-col gap-4 rounded-2xl border border-border bg-bg-surface p-4">
    <header class="flex items-start gap-2.5">
      <component :is="icon" v-if="icon" class="mt-0.5 size-4 shrink-0 text-text-muted" />
      <div class="min-w-0 flex-1">
        <h3 class="text-sm font-semibold text-text-primary">{{ title }}</h3>
        <p v-if="description" class="text-xs text-text-faint">{{ description }}</p>
      </div>
      <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2"><slot name="actions" /></div>
    </header>
    <slot />
  </section>
</template>
