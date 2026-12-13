// Component registry for react-shadcn generated pages.
//
// The shadcn kit (`src/ai/kits/shadcn.ts`) emits `Sc*` tags because that is how
// the Vue sandbox registers the local set; the React side exposes the same
// names, bound to `components/shadcn` — the styled set was built to the same
// props contract (variant / size / options / rows), so no prop surgery is
// needed here. Unknown `Sc*` tags (`ScTable`) fall back to a plain `div` in the
// compiler, mirroring how the Vue sandbox renders an unresolved component.

import type { ComponentType } from 'react'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  Input,
  Label,
  Progress,
  Select,
  Separator,
  Switch,
  Tabs,
  Textarea,
} from './components/shadcn'
import { normalizeTag, type PageRegistry } from './page-compiler'

// The Vue ScSelect takes `{ label, value }` objects or plain strings; the React
// twin already accepts both, so only the component name mapping lives here.
const components: Record<string, ComponentType<Record<string, unknown>>> = {
  ScAlert: Alert,
  ScAvatar: Avatar,
  ScBadge: Badge,
  ScButton: Button,
  ScCard: Card,
  ScCardHeader: CardHeader,
  ScCardTitle: CardTitle,
  ScCardContent: CardContent,
  ScCheckbox: Checkbox,
  ScDialog: Dialog,
  ScInput: Input,
  ScLabel: Label,
  ScProgress: Progress,
  ScSelect: Select,
  ScSeparator: Separator,
  ScSwitch: Switch,
  ScTabs: Tabs,
  ScTextarea: Textarea,
}

export const shadcnPageRegistry: PageRegistry = Object.fromEntries(
  Object.entries(components).map(([name, component]) => [normalizeTag(name), component]),
)
