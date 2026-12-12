// Local shadcn-vue component set.
//
// shadcn-vue ships components as copy-in source, not a plugin. This is the
// minimal styled set the sandbox needs: token-driven (HSL triplets), solid 1px
// borders, one shared radius. Reka UI primitives can replace the interactive
// bits later without changing the token contract or the `Sc*` tag names.

import { defineComponent, h, type Component, type PropType } from 'vue'

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(' ')

export const ScButton = defineComponent({
  name: 'ScButton',
  props: {
    variant: { type: String, default: 'default' },
    size: { type: String, default: 'md' },
    type: { type: String, default: 'button' },
    disabled: Boolean,
  },
  setup(props, { slots }) {
    return () =>
      h(
        'button',
        {
          type: props.type,
          disabled: props.disabled,
          class: cx('sc-btn', `sc-btn--${props.variant}`, `sc-btn--${props.size}`),
        },
        slots.default?.(),
      )
  },
})

export const ScInput = defineComponent({
  name: 'ScInput',
  props: {
    modelValue: { type: String, default: '' },
    type: { type: String, default: 'text' },
    placeholder: String,
    disabled: Boolean,
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h('input', {
        class: 'sc-input',
        type: props.type,
        value: props.modelValue,
        placeholder: props.placeholder,
        disabled: props.disabled,
        onInput: (e: Event) => emit('update:modelValue', (e.target as HTMLInputElement).value),
      })
  },
})

export const ScTextarea = defineComponent({
  name: 'ScTextarea',
  props: {
    modelValue: { type: String, default: '' },
    rows: { type: Number, default: 3 },
    placeholder: String,
    disabled: Boolean,
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h('textarea', {
        class: 'sc-input sc-textarea',
        rows: props.rows,
        value: props.modelValue,
        placeholder: props.placeholder,
        disabled: props.disabled,
        onInput: (e: Event) => emit('update:modelValue', (e.target as HTMLTextAreaElement).value),
      })
  },
})

type Option = string | { label: string; value: string }

function normalize(option: Option): { label: string; value: string } {
  return typeof option === 'string' ? { label: option, value: option } : option
}

export const ScSelect = defineComponent({
  name: 'ScSelect',
  props: {
    modelValue: { type: String, default: '' },
    options: { type: Array as PropType<Option[]>, default: () => [] },
    placeholder: String,
    disabled: Boolean,
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h(
        'select',
        {
          class: 'sc-input sc-select',
          value: props.modelValue,
          disabled: props.disabled,
          onChange: (e: Event) => emit('update:modelValue', (e.target as HTMLSelectElement).value),
        },
        [
          props.placeholder ? h('option', { value: '', disabled: true }, props.placeholder) : null,
          ...props.options.map(normalize).map((o) => h('option', { value: o.value }, o.label)),
        ],
      )
  },
})

export const ScBadge = defineComponent({
  name: 'ScBadge',
  props: { variant: { type: String, default: 'default' } },
  setup(props, { slots }) {
    return () => h('span', { class: cx('sc-badge', `sc-badge--${props.variant}`) }, slots.default?.())
  },
})

export const ScCard = defineComponent({
  name: 'ScCard',
  setup(_, { slots }) {
    return () => h('div', { class: 'sc-card' }, slots.default?.())
  },
})

export const ScCardHeader = defineComponent({
  name: 'ScCardHeader',
  setup(_, { slots }) {
    return () => h('div', { class: 'sc-card__header' }, slots.default?.())
  },
})

export const ScCardTitle = defineComponent({
  name: 'ScCardTitle',
  setup(_, { slots }) {
    return () => h('div', { class: 'sc-card__title' }, slots.default?.())
  },
})

export const ScCardContent = defineComponent({
  name: 'ScCardContent',
  setup(_, { slots }) {
    return () => h('div', { class: 'sc-card__content' }, slots.default?.())
  },
})

export const ScAlert = defineComponent({
  name: 'ScAlert',
  props: { variant: { type: String, default: 'default' }, title: String },
  setup(props, { slots }) {
    return () =>
      h('div', { class: cx('sc-alert', `sc-alert--${props.variant}`) }, [
        h('span', { class: 'sc-alert__dot' }),
        h('div', { class: 'sc-alert__body' }, [
          props.title ? h('div', { class: 'sc-alert__title' }, props.title) : null,
          slots.default ? h('div', { class: 'sc-alert__desc' }, slots.default()) : null,
        ]),
      ])
  },
})

export const ScSwitch = defineComponent({
  name: 'ScSwitch',
  props: { modelValue: { type: Boolean, default: false }, disabled: Boolean },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h(
        'button',
        {
          type: 'button',
          role: 'switch',
          'aria-checked': props.modelValue,
          disabled: props.disabled,
          class: cx('sc-switch', props.modelValue && 'is-on'),
          onClick: () => emit('update:modelValue', !props.modelValue),
        },
        [h('span', { class: 'sc-switch__thumb' })],
      )
  },
})

export const ScCheckbox = defineComponent({
  name: 'ScCheckbox',
  props: { modelValue: { type: Boolean, default: false }, disabled: Boolean },
  emits: ['update:modelValue'],
  setup(props, { emit, slots }) {
    return () =>
      h('label', { class: cx('sc-checkbox', props.disabled && 'is-disabled') }, [
        h('input', {
          type: 'checkbox',
          checked: props.modelValue,
          disabled: props.disabled,
          onChange: (e: Event) => emit('update:modelValue', (e.target as HTMLInputElement).checked),
        }),
        h('span', { class: 'sc-checkbox__box' }, props.modelValue ? '✓' : ''),
        slots.default ? h('span', { class: 'sc-checkbox__label' }, slots.default()) : null,
      ])
  },
})

export const ScTabs = defineComponent({
  name: 'ScTabs',
  props: {
    modelValue: { type: String, default: '' },
    options: { type: Array as PropType<Option[]>, default: () => [] },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h(
        'div',
        { class: 'sc-tabs' },
        props.options.map(normalize).map((o) =>
          h(
            'button',
            {
              type: 'button',
              class: cx('sc-tab', props.modelValue === o.value && 'is-active'),
              onClick: () => emit('update:modelValue', o.value),
            },
            o.label,
          ),
        ),
      )
  },
})

export const ScDialog = defineComponent({
  name: 'ScDialog',
  props: { modelValue: { type: Boolean, default: false }, title: String },
  emits: ['update:modelValue'],
  setup(props, { emit, slots }) {
    return () =>
      props.modelValue
        ? h('div', { class: 'sc-overlay', onClick: () => emit('update:modelValue', false) }, [
            h(
              'div',
              {
                class: 'sc-dialog',
                onClick: (e: Event) => e.stopPropagation(),
              },
              [
                h('div', { class: 'sc-dialog__head' }, [
                  h('div', { class: 'sc-dialog__title' }, props.title ?? ''),
                  h(
                    'button',
                    { type: 'button', class: 'sc-dialog__close', onClick: () => emit('update:modelValue', false) },
                    '✕',
                  ),
                ]),
                h('div', { class: 'sc-dialog__body' }, slots.default?.()),
              ],
            ),
          ])
        : null
  },
})

export const ScProgress = defineComponent({
  name: 'ScProgress',
  props: { value: { type: Number, default: 0 }, max: { type: Number, default: 100 } },
  setup(props) {
    return () =>
      h('div', { class: 'sc-progress' }, [
        h('div', {
          class: 'sc-progress__bar',
          style: { width: `${Math.max(0, Math.min(100, (props.value / props.max) * 100))}%` },
        }),
      ])
  },
})

export const ScAvatar = defineComponent({
  name: 'ScAvatar',
  props: { text: String },
  setup(props, { slots }) {
    return () => h('span', { class: 'sc-avatar' }, props.text ?? slots.default?.())
  },
})

export const ScSeparator = defineComponent({
  name: 'ScSeparator',
  setup() {
    return () => h('div', { class: 'sc-separator', role: 'separator' })
  },
})

export const ScLabel = defineComponent({
  name: 'ScLabel',
  setup(_, { slots }) {
    return () => h('label', { class: 'sc-label' }, slots.default?.())
  },
})

export const shadcnComponents: Record<string, Component> = {
  ScAlert,
  ScAvatar,
  ScBadge,
  ScButton,
  ScCard,
  ScCardContent,
  ScCardHeader,
  ScCardTitle,
  ScCheckbox,
  ScDialog,
  ScInput,
  ScLabel,
  ScProgress,
  ScSelect,
  ScSeparator,
  ScSwitch,
  ScTabs,
  ScTextarea,
}
