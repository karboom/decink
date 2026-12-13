<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import Icon from './Icon.vue'

interface SelectOption {
  label: string
  value: string | number | boolean
  /** Optional leading glyph (used by the framework picker for family marks). */
  icon?: string
}

interface SelectGroup {
  label: string
  icon?: string
  options: SelectOption[]
}

const props = withDefaults(
  defineProps<{
    modelValue: string | number | boolean | null | undefined
    /** Flat list. Ignored when `groups` is given. */
    options?: SelectOption[]
    /** Sectioned list: renders a heading per group and keeps one keyboard cursor. */
    groups?: SelectGroup[]
    /** `chip` sits in the top bar; `field` matches the panel inputs. */
    variant?: 'chip' | 'field'
    icon?: string
    ariaLabel?: string
    title?: string
    placeholder?: string
  }>(),
  { variant: 'field', options: () => [], groups: undefined },
)

const emit = defineEmits<{ 'update:modelValue': [value: string | number | boolean] }>()

const open = ref(false)
const activeIndex = ref(0)
const triggerEl = ref<HTMLButtonElement | null>(null)
const menuEl = ref<HTMLElement | null>(null)
const menuStyle = ref<Record<string, string>>({})

/** One cursor over every option, groups or not: keyboard nav never lands on a heading. */
const flat = computed<SelectOption[]>(() =>
  props.groups?.length ? props.groups.flatMap((group) => group.options) : props.options,
)

type Row =
  | { kind: 'group'; label: string; icon?: string }
  | { kind: 'option'; option: SelectOption; index: number }

const rows = computed<Row[]>(() => {
  if (!props.groups?.length) return flat.value.map((option, index) => ({ kind: 'option', option, index }))
  const out: Row[] = []
  let index = 0
  for (const group of props.groups) {
    if (!group.options.length) continue
    out.push({ kind: 'group', label: group.label, icon: group.icon })
    for (const option of group.options) out.push({ kind: 'option', option, index: index++ })
  }
  return out
})

const selected = computed(() => flat.value.find((o) => o.value === props.modelValue))

function toggle() {
  if (open.value) close()
  else openMenu()
}

function openMenu() {
  if (!flat.value.length) return
  open.value = true
  activeIndex.value = Math.max(0, flat.value.findIndex((o) => o.value === props.modelValue))
  positionMenu(false)
  nextTick(() => {
    positionMenu(true)
    scrollActive()
  })
  window.addEventListener('mousedown', onDocMouseDown, true)
  window.addEventListener('scroll', reposition, true)
  window.addEventListener('resize', reposition)
}

function close(focus = true) {
  if (!open.value) return
  open.value = false
  window.removeEventListener('mousedown', onDocMouseDown, true)
  window.removeEventListener('scroll', reposition, true)
  window.removeEventListener('resize', reposition)
  if (focus) triggerEl.value?.focus()
}

function choose(option: SelectOption) {
  emit('update:modelValue', option.value)
  close()
}

/* Teleporting the menu to <body> keeps it clear of the sidebar's overflow
   clipping; positioning is therefore computed against the viewport. */
function positionMenu(measure: boolean) {
  const trigger = triggerEl.value
  if (!trigger) return
  const rect = trigger.getBoundingClientRect()
  const gap = 6
  const pad = 8
  const vw = window.innerWidth
  const vh = window.innerHeight

  const menuRect = measure ? menuEl.value?.getBoundingClientRect() : undefined
  const menuW = menuRect?.width || rect.width
  const menuH = menuRect?.height || Math.min(rows.value.length, 8) * 34 + 10

  let left = rect.left
  if (left + menuW > vw - pad) left = Math.max(pad, vw - menuW - pad)

  const spaceBelow = vh - rect.bottom
  const spaceAbove = rect.top
  const openUp = spaceBelow < menuH + gap && spaceAbove > spaceBelow

  const style: Record<string, string> = {
    position: 'fixed',
    left: `${left}px`,
    minWidth: `${rect.width}px`,
    maxWidth: `${vw - pad * 2}px`,
    maxHeight: `${Math.max(120, (openUp ? spaceAbove : spaceBelow) - gap - pad)}px`,
  }
  if (openUp) {
    style.bottom = `${vh - rect.top + gap}px`
    style.top = 'auto'
  } else {
    style.top = `${rect.bottom + gap}px`
    style.bottom = 'auto'
  }
  menuStyle.value = style
}

function reposition() {
  positionMenu(true)
}

function scrollActive() {
  // Indexed by attribute: group headings shift `children` positions.
  const item = menuEl.value?.querySelector<HTMLElement>(`[data-index="${activeIndex.value}"]`)
  item?.scrollIntoView({ block: 'nearest' })
}

function onDocMouseDown(e: MouseEvent) {
  const target = e.target as Node
  if (triggerEl.value?.contains(target) || menuEl.value?.contains(target)) return
  close(false)
}

function onTriggerKeydown(e: KeyboardEvent) {
  const options = flat.value
  if (!open.value) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault()
      openMenu()
    }
    return
  }
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault()
      activeIndex.value = (activeIndex.value + 1) % options.length
      scrollActive()
      break
    case 'ArrowUp':
      e.preventDefault()
      activeIndex.value = (activeIndex.value - 1 + options.length) % options.length
      scrollActive()
      break
    case 'Home':
      e.preventDefault()
      activeIndex.value = 0
      scrollActive()
      break
    case 'End':
      e.preventDefault()
      activeIndex.value = options.length - 1
      scrollActive()
      break
    case 'Enter':
    case ' ':
      e.preventDefault()
      if (options[activeIndex.value]) choose(options[activeIndex.value])
      break
    case 'Escape':
      e.preventDefault()
      close()
      break
    case 'Tab':
      close(false)
      break
  }
}

onBeforeUnmount(() => close(false))
</script>

<template>
  <div class="sm" :class="`sm--${variant}`">
    <button
      ref="triggerEl"
      type="button"
      class="sm-trigger"
      :class="{ 'sm-trigger--open': open }"
      :title="title"
      :aria-label="ariaLabel"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="toggle"
      @keydown="onTriggerKeydown"
    >
      <Icon v-if="icon" :name="icon" :size="variant === 'chip' ? 14 : 15" class="sm-trigger__lead" />
      <span class="sm-trigger__label">{{ selected?.label ?? placeholder }}</span>
      <Icon name="chevron" :size="14" class="sm-trigger__chev" :class="{ open }" />
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="menuEl"
        class="sm-menu"
        :style="menuStyle"
        role="listbox"
        :aria-label="ariaLabel"
      >
        <template v-for="(row, i) in rows" :key="row.kind === 'group' ? `g:${row.label}` : String(row.option.value)">
          <div v-if="row.kind === 'group'" class="sm-group" :class="{ 'sm-group--divided': i > 0 }" role="presentation">
            <Icon v-if="row.icon" :name="row.icon" :size="13" class="sm-group__icon" />
            <span class="sm-group__label">{{ row.label }}</span>
          </div>

          <button
            v-else
            type="button"
            tabindex="-1"
            class="sm-option"
            :class="{ 'is-active': row.index === activeIndex, 'is-selected': row.option.value === modelValue }"
            :data-index="row.index"
            role="option"
            :aria-selected="row.option.value === modelValue"
            @mouseenter="activeIndex = row.index"
            @click="choose(row.option)"
          >
            <Icon v-if="row.option.icon" :name="row.option.icon" :size="13" class="sm-option__icon" />
            <span class="sm-option__label">{{ row.option.label }}</span>
            <Icon v-if="row.option.value === modelValue" name="check" :size="14" class="sm-option__check" />
          </button>
        </template>
      </div>
    </Teleport>
  </div>
</template>
