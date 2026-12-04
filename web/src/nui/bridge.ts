type Handler = (payload: unknown) => void

const handlers = new Map<string, Set<Handler>>()

export const resourceName = (): string => (window as any).GetParentResourceName?.() ?? 'hype-ui'

export const isNative = typeof window !== 'undefined' && !!(window as any).invokeNative

window.addEventListener('message', (event: MessageEvent) => {
  const data = event.data
  if (typeof data !== 'object' || data === null) return

  const set = handlers.get((data as { action?: unknown }).action as string)
  if (!set) return

  for (const handler of set) handler((data as { payload?: unknown }).payload)
})

export function onAction(action: string, handler: Handler): () => void {
  let set = handlers.get(action)
  if (!set) handlers.set(action, (set = new Set()))
  set.add(handler)
  return () => set.delete(handler)
}

export async function post<T = unknown>(name: string, payload: unknown = {}): Promise<T | null> {
  if (!(window as any).invokeNative) return null

  try {
    const response = await fetch(`https://${resourceName()}/${name}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify(payload),
    })
    return (await response.json()) as T
  } catch {
    return null
  }
}
