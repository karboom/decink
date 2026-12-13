// Component registry for react-antd generated pages.
//
// The antd kit (`src/ai/kits/antd.ts`) emits the ant-design-vue tag vocabulary
// (`a-button`, `:data-source`, `a-step` children of `a-steps` …) because the
// Vue sandboxes register the library globally under exactly those names. Here
// the same tags resolve to antd React components. Three kinds of glue:
// - prop renaming: handled generically by the compiler (kebab → camel), which
//   is why `:data-source` lands on `dataSource` and `row-key` on `rowKey`;
// - string attrs that must be numbers (`total="20"`, `:percent` via attribute);
// - children-as-data: antd React deprecated the `a-step` / `a-tab-pane` /
//   `a-descriptions-item` children APIs in favour of `items` props, so those
//   wrappers collect their registered child elements before rendering.
// Uncontrolled forms: `value` / `checked` become `defaultValue` /
// `defaultChecked` — generated pages have no state to sync with.

import { Children, isValidElement, type ComponentType, type ReactNode } from 'react'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Col,
  Descriptions,
  Divider,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Pagination,
  Popover,
  Progress,
  Radio,
  Row,
  Select,
  Space,
  Statistic,
  Steps,
  Switch,
  Table,
  Tabs,
  Tag,
  Tooltip,
} from 'antd'
import { normalizeTag, type PageRegistry } from './page-compiler'

const num = (v: unknown) => (typeof v === 'string' && /^\d+$/.test(v.trim()) ? Number(v) : v)

type AnyProps = Record<string, unknown>

const splitChildren = (children: ReactNode, type: unknown): { picked: Array<{ props: AnyProps }>; rest: ReactNode[] } => {
  const picked: Array<{ props: AnyProps }> = []
  const rest: ReactNode[] = []
  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === type) picked.push(child as { props: AnyProps })
    else rest.push(child)
  })
  return { picked, rest }
}

// ---------- placeholder children (collected by their wrappers) -------------------

const AStep = (): null => null
const ATabPane = (): null => null
const ADescriptionsItem = (): null => null

// ---------- wrappers --------------------------------------------------------------

const AInput = ({ value, ...rest }: AnyProps) => <Input {...(rest as object)} defaultValue={value as string} />

const ATextarea = ({ value, rows, ...rest }: AnyProps) => <Input.TextArea {...(rest as object)} rows={num(rows) as number} defaultValue={value as string} />

const ASelect = ({ value, ...rest }: AnyProps) => <Select {...(rest as object)} defaultValue={value as string} />

const AInputNumber = ({ value, ...rest }: AnyProps) => <InputNumber {...(rest as object)} defaultValue={num(value) as number} />

const ASwitch = ({ checked, ...rest }: AnyProps) => <Switch {...(rest as object)} defaultChecked={!!checked} />

const ACheckbox = ({ checked, ...rest }: AnyProps) => <Checkbox {...(rest as object)} defaultChecked={!!checked} />

const ARadioGroup = ({ value, ...rest }: AnyProps) => <Radio.Group {...(rest as object)} defaultValue={value as string} />

const ASteps = (props: AnyProps) => {
  const { picked } = splitChildren(props.children as ReactNode, AStep)
  const items = picked.length
    ? picked.map((c) => ({ title: c.props.title as string, content: (c.props.content ?? c.props.description) as string }))
    : (props.items as AnyProps[] | undefined)
  return <Steps {...({ ...props, children: undefined, current: num(props.current), items } as object)} />
}

const ATabs = (props: AnyProps) => {
  const { picked } = splitChildren(props.children as ReactNode, ATabPane)
  if (!picked.length) return <Tabs {...({ ...props, children: undefined } as object)} />
  const items = picked.map((c, i) => ({
    key: String(c.props.name ?? c.props.key ?? i),
    label: c.props.label ?? c.props.title,
    children: c.props.children,
  }))
  const active = props.activeKey ?? props.value ?? items[0]?.key
  return <Tabs {...({ ...props, children: undefined, items, activeKey: String(active) } as object)} />
}

const ADescriptions = (props: AnyProps) => {
  const { picked } = splitChildren(props.children as ReactNode, ADescriptionsItem)
  const items = picked.length
    ? picked.map((c, i) => ({ key: String(c.props.key ?? i), label: c.props.label, children: c.props.children }))
    : (props.items as AnyProps[] | undefined)
  return <Descriptions {...({ ...props, children: undefined, items } as object)} />
}

const ATable = (props: AnyProps) => {
  const columns = Array.isArray(props.columns)
    ? (props.columns as AnyProps[]).map((c) => ({ ...c, key: c.key ?? (typeof c.dataIndex === 'string' ? c.dataIndex : undefined) }))
    : props.columns
  return <Table {...({ ...props, columns } as object)} />
}

const APagination = (props: AnyProps) => <Pagination {...({ ...props, total: num(props.total), pageSize: num(props.pageSize) } as object)} />

const AProgress = (props: AnyProps) => <Progress {...({ ...props, percent: num(props.percent) ?? 0 } as object)} />

const ARow = (props: AnyProps) => <Row {...({ ...props, gutter: Array.isArray(props.gutter) ? props.gutter.map(num) : num(props.gutter) } as object)} />

const ACol = (props: AnyProps) => <Col {...({ ...props, span: num(props.span), offset: num(props.offset) } as object)} />

const AStatistic = (props: AnyProps) => <Statistic {...({ ...props, value: num(props.value) } as object)} />

// ---------- tag → component ----------------------------------------------------------

// `unknown` values: antd's compound types (`Card.Meta`, `Input.Search`, …) are
// narrower than `ComponentType<AnyProps>`; the cast happens once, below.
const components: Record<string, unknown> = {
  'a-button': Button,
  'a-input': AInput,
  'a-textarea': ATextarea,
  'a-search': Input.Search,
  'a-input-password': Input.Password,
  'a-input-number': AInputNumber,
  'a-select': ASelect,
  'a-option': Select.Option,
  'a-switch': ASwitch,
  'a-checkbox': ACheckbox,
  'a-radio': Radio,
  'a-radio-group': ARadioGroup,
  'a-tag': Tag,
  'a-badge': Badge,
  'a-alert': Alert,
  'a-avatar': Avatar,
  'a-card': Card,
  'a-card-meta': Card.Meta,
  'a-form': Form,
  'a-form-item': Form.Item,
  'a-table': ATable,
  'a-pagination': APagination,
  'a-progress': AProgress,
  'a-modal': Modal,
  'a-steps': ASteps,
  'a-step': AStep,
  'a-tabs': ATabs,
  'a-tab-pane': ATabPane,
  'a-descriptions': ADescriptions,
  'a-descriptions-item': ADescriptionsItem,
  'a-divider': Divider,
  'a-empty': Empty,
  'a-space': Space,
  'a-row': ARow,
  'a-col': ACol,
  'a-statistic': AStatistic,
  'a-tooltip': Tooltip,
  'a-popover': Popover,
}

export const antdPageRegistry: PageRegistry = Object.fromEntries(
  Object.entries(components).map(([name, component]) => [normalizeTag(name), component as ComponentType<AnyProps>]),
)
