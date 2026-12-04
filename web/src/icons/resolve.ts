import type { Component } from 'vue'
import * as lucide from '@lucide/vue'

export type ResolvedIcon =
  | { kind: 'lucide'; component: Component }
  | { kind: 'fa'; className: string }

const lucideMap = lucide as unknown as Record<string, Component>

const NOT_ICONS = new Set(['Icon', 'icons', 'createLucideIcon', 'default'])

const toPascal = (name: string) =>
  name
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')

export function resolveIcon(name: unknown): ResolvedIcon | null {
  if (typeof name !== 'string' || name === '') return null

  if (name.includes(' ')) return { kind: 'fa', className: name }
  if (name.startsWith('fa-')) return { kind: 'fa', className: `fa-solid ${name}` }

  const pascal = toPascal(name)
  const component = NOT_ICONS.has(pascal) ? undefined : lucideMap[pascal]
  if (component) return { kind: 'lucide', component }

  return { kind: 'fa', className: `fa-solid fa-${name}` }
}
