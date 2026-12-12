// Framework components available to AI-generated pages in the Nuxt UI sandbox.
//
// `@nuxt/ui/vue-plugin` only installs internal plugins (icons, head, router); it
// does NOT register components globally — built-in presets import whichever SFC
// they need. Generated pages are compiled from tag names at runtime, so without
// an explicit registry `<UButton>` resolves to nothing and Vue falls back to an
// unknown element, which inherits no `--ui-*` token (looks unthemed).
//
// Keep this list in sync with `componentCheatSheet('nuxtui')` in
// src/ai/page-composer.ts: a tag offered to the model must be resolvable here.

import type { Component } from 'vue'
import UAccordion from '@nuxt/ui/components/Accordion.vue'
import UAlert from '@nuxt/ui/components/Alert.vue'
import UAvatar from '@nuxt/ui/components/Avatar.vue'
import UBadge from '@nuxt/ui/components/Badge.vue'
import UButton from '@nuxt/ui/components/Button.vue'
import UCard from '@nuxt/ui/components/Card.vue'
import UCheckbox from '@nuxt/ui/components/Checkbox.vue'
import UFormField from '@nuxt/ui/components/FormField.vue'
import UInput from '@nuxt/ui/components/Input.vue'
import UProgress from '@nuxt/ui/components/Progress.vue'
import USelect from '@nuxt/ui/components/Select.vue'
import USeparator from '@nuxt/ui/components/Separator.vue'
import USwitch from '@nuxt/ui/components/Switch.vue'
import UTextarea from '@nuxt/ui/components/Textarea.vue'

export const nuxtuiComponents: Record<string, Component> = {
  UAccordion,
  UAlert,
  UAvatar,
  UBadge,
  UButton,
  UCard,
  UCheckbox,
  UFormField,
  UInput,
  UProgress,
  USelect,
  USeparator,
  USwitch,
  UTextarea,
}
