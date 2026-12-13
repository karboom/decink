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

// The React adapters render the *same* template dialect as their Vue twins
// (`src/preview-react/page-compiler.tsx` interprets it for React), and their
// page registries expose the very same tag names — so a React framework needs
// no second kit, only an alias to its library twin.
const aliases: Record<string, string> = {
  'react-shadcn': 'shadcn',
  'react-antd': 'antd',
}

export function getKit(id: string | null | undefined): ComposerKit {
  const key = (id && aliases[id]) || id
  return (key && kits[key]) || fallback
}

export type { ComposerKit } from './types'