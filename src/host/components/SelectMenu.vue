<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import Icon from './Icon.vue'

interface SelectOption {
  label: string
  value: string | number | boolean
}

const props = withDefaults(
  defineProps<{
    modelValue: string | number | boolean | null | undefined
    options: SelectOption[]
    /** `chip` sits in the top bar; `field` matches the panel inputs. */
    variant?: 'chip' | 'field'
    icon?: string
    ariaLabel?: string
    title?: string
    placeholder?: string
  }>(),
  { variant: 'field' },
)

const emit = defineEmits<{ 'update:modelValue': [value: string | number | boolean] }>()

const open = ref(false)
const activeIndex = ref(0)
const triggerEl = ref<HTMLButtonElement | null>(null)
const menuEl = ref<HTMLElement | null>(null)
const menuStyle = ref<Record<string, string>>({})

const selected = computed(() => props.options.find((o) => o.value === props.modelValue))

function toggle() {
  if (open.value) close()
  else openMenu()
}

function openMenu() {
  if (!props.options.length) return
  open.value = true
  activeIndex.value = Math.max(0, props.options.findIndex((o) => o.value === props.modelValue))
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
  const menuH = menuRect?.height || Math.min(props.options.length, 8) * 34 + 10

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
  const item = menuEl.value?.children[activeIndex.value] as HTMLElement | undefined
  item?.scrollIntoView({ block: 'nearest' })
}

function onDocMouseDown(e: MouseEvent) {
  const target = e.target as Node
  if (triggerEl.value?.contains(target) || menuEl.value?.contains(target)) return
  close(false)
}

function onTriggerKeydown(e: KeyboardEvent) {
  const { options } = props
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
        <button
          v-for="(o, i) in options"
          :key="String(o.value)"
          type="button"
          tabindex="-1"
          class="sm-option"
          :class="{ 'is-active': i === activeIndex, 'is-selected': o.value === modelValue }"
          role="option"
          :aria-selected="o.value === modelValue"
          @mouseenter="activeIndex = i"
          @click="choose(o)"
        >
          <span class="sm-option__label">{{ o.label }}</span>
          <Icon v-if="o.value === modelValue" name="check" :size="14" class="sm-option__check" />
        </button>
      </div>
    </Teleport>
  </div>
</template>