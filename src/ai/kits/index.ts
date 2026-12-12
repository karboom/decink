import type { ComposerKit } from './types'

// Kits are auto-discovered; a framework adapter and its kit stay independent.
const discovered = import.meta.glob<ComposerKit>(['./*.ts', '!./index.ts', '!./types.ts'], {
  eager: true,
  import: 'kit',
})

const kits: Record<string, ComposerKit> = {}
for (const kit of Object.values(discovered)) {
  if (kit && typeof kit.id === 'string') kits[kit.id] = kit
}

const fallback = kits.nuxtui ?? Object.values(kits)[0]

export function getKit(id: string | null | undefined): ComposerKit {
  return (id && kits[id]) || fallback
}

export type { ComposerKit } from './types'