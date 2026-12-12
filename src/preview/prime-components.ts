// Globally registered PrimeVue components for runtime-compiled pages.
//
// PrimeVue's install only wires its config service; components resolve only
// when registered by tag name. Keep this list in sync with the PrimeVue kit
// cheat-sheet in `src/ai/kits/prime.ts`.

import type { Component } from 'vue'
import Avatar from 'primevue/avatar'
import Badge from 'primevue/badge'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Checkbox from 'primevue/checkbox'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import Dialog from 'primevue/dialog'
import Divider from 'primevue/divider'
import InputNumber from 'primevue/inputnumber'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Paginator from 'primevue/paginator'
import ProgressBar from 'primevue/progressbar'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
import Textarea from 'primevue/textarea'
import ToggleSwitch from 'primevue/toggleswitch'

export const primeComponents: Record<string, Component> = {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Column,
  DataTable,
  Dialog,
  Divider,
  InputNumber,
  InputText,
  Message,
  Paginator,
  ProgressBar,
  Select,
  Tag,
  Textarea,
  ToggleSwitch,
}
