// Ant Design 5 组件墙（React）：主题通过 ConfigProvider token 下发
// （见 components/antd-provider.tsx），与 AntdGallery.vue 同构。

import { useState } from 'react'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Form,
  Input,
  Modal,
  Pagination,
  Progress,
  Radio,
  Select,
  Steps,
  Switch,
  Table,
  Tabs,
  Tag,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { SandboxState } from '../boot'

interface Row {
  key: string
  name: string
  plan: string
  amount: string
  status: string
}

const COLUMNS: ColumnsType<Row> = [
  { title: '客户', dataIndex: 'name', key: 'name' },
  { title: '套餐', dataIndex: 'plan', key: 'plan' },
  { title: '金额', dataIndex: 'amount', key: 'amount' },
  { title: '状态', dataIndex: 'status', key: 'status' },
]

const ROWS: Row[] = [
  { key: '1', name: '星辰科技', plan: '专业版', amount: '¥12,800', status: '进行中' },
  { key: '2', name: '云图设计', plan: '基础版', amount: '¥3,200', status: '待付款' },
  { key: '3', name: '蓝湖传媒', plan: '企业版', amount: '¥48,000', status: '已完成' },
  { key: '4', name: '方舟物流', plan: '专业版', amount: '¥9,600', status: '已取消' },
]

const { TextArea } = Input

export default function AntdGallery({ dark }: SandboxState) {
  const [name, setName] = useState('陈晓')
  const [mail, setMail] = useState('chen@xinghe.com')
  const [city, setCity] = useState('sh')
  const [note, setNote] = useState('')
  const [prefs, setPrefs] = useState(true)
  const [push, setPush] = useState(false)
  const [agree, setAgree] = useState(true)
  const [plan, setPlan] = useState('team')
  const [dialog, setDialog] = useState(false)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')

  return (
    <div className="gallery wall ant-gallery">
      {/* ① 表单 */}
      <section className="g-section">
        <div className="g-modules">
          <div className="gt">
            <span className="gt__t">资料</span>
            <Form layout="vertical">
              <Form.Item label="客户名称">
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </Form.Item>
              <Form.Item label="联系方式">
                <Input value={mail} onChange={(e) => setMail(e.target.value)} placeholder="name@example.com" />
              </Form.Item>
            </Form>
            <span className="gt__hint">输入框边框取自 token.colorBorder</span>
          </div>

          <div className="gt">
            <span className="gt__t">地区与备注</span>
            <Select
              value={city}
              onChange={setCity}
              style={{ width: '100%' }}
              options={[
                { value: 'sh', label: '上海' },
                { value: 'bj', label: '北京' },
                { value: 'sz', label: '深圳' },
              ]}
            />
            <TextArea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="补充说明…"
              style={{ marginTop: 6 }}
            />
          </div>

          <div className="gt">
            <span className="gt__t">偏好设置</span>
            <div className="gt-r">
              <span className="gt-r__n" style={{ flex: 1 }}>邮件通知</span>
              <Switch checked={prefs} onChange={setPrefs} size="small" />
            </div>
            <div className="gt-r">
              <span className="gt-r__n" style={{ flex: 1 }}>推送通知</span>
              <Switch checked={push} onChange={setPush} size="small" />
            </div>
            <div style={{ marginTop: 6 }}>
              <Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)}>
                同意服务条款
              </Checkbox>
            </div>
            <Radio.Group value={plan} onChange={(e) => setPlan(e.target.value)} style={{ marginTop: 6 }}>
              <Radio value="team">团队版</Radio>
              <Radio value="ent">企业版</Radio>
            </Radio.Group>
          </div>

          <div className="gt">
            <span className="gt__t">标签与按钮</span>
            <div className="pp-row" style={{ flexWrap: 'wrap' }}>
              <Tag color="blue">Primary</Tag>
              <Tag color="green">Success</Tag>
              <Tag color="gold">Warning</Tag>
              <Tag color="red">Danger</Tag>
              <Tag>Default</Tag>
            </div>
            <div className="pp-row" style={{ marginTop: 8, flexWrap: 'wrap' }}>
              <Button type="primary" size="small">主要</Button>
              <Button size="small">次要</Button>
              <Button type="text" size="small">文字</Button>
              <Button danger size="small">删除</Button>
            </div>
          </div>
        </div>
      </section>

      {/* ② 反馈 */}
      <section className="g-section">
        <div className="g-modules">
          <div className="gt">
            <span className="gt__t">提示</span>
            <Alert type="success" message="主题已保存到云端" showIcon style={{ marginBottom: 6 }} />
            <Alert type="warning" message="本月导出额度剩余 18%" showIcon style={{ marginBottom: 6 }} />
            <Alert type="error" message="同步失败，请稍后重试" showIcon />
          </div>

          <div className="gt">
            <span className="gt__t">进度与头像</span>
            <Progress percent={38} size="small" />
            <Progress percent={72} size="small" />
            <Progress percent={100} size="small" status="success" />
            <div className="pp-row" style={{ alignItems: 'center', marginTop: 8 }}>
              <Avatar style={{ background: 'var(--app-primary)' }}>陈</Avatar>
              <Avatar>李</Avatar>
              <Avatar>王</Avatar>
              <Badge count={12} />
            </div>
          </div>

          <div className="gt">
            <span className="gt__t">卡片</span>
            <Card title="主题令牌" size="small">
              <div className="pp-sub">主色 / 圆角 / 密度都会同步到卡片内部控件。</div>
            </Card>
          </div>

          <div className="gt">
            <span className="gt__t">步骤</span>
            <Steps
              current={1}
              size="small"
              items={[
                { title: '填写', description: '基础信息' },
                { title: '核验', description: '人工审核' },
                { title: '完成', description: '开通账号' },
              ]}
            />
          </div>
        </div>
      </section>

      {/* ③ 数据 */}
      <section className="g-section">
        <div className="g-modules">
          <div className="gt gt--flush" style={{ gridColumn: 'span 2' }}>
            <Table columns={COLUMNS} dataSource={ROWS} pagination={false} size="small" />
          </div>
          <div className="gt">
            <span className="gt__t">筛选与分页</span>
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索名称 / 编号" />
            <div style={{ marginTop: 8 }}>
              <Pagination total={42} pageSize={10} size="small" />
            </div>
          </div>
        </div>
      </section>

      {/* ④ 浮层 */}
      <section className="g-section">
        <div className="g-modules">
          <div className="gt">
            <span className="gt__t">对话框</span>
            <Button size="small" onClick={() => setDialog(true)}>打开对话框</Button>
            <Modal open={dialog} title="新建客户" footer={null} onCancel={() => setDialog(false)}>
              <Input placeholder="客户名称" />
            </Modal>
            <span className="gt__hint">弹层背景取自 token.colorBgElevated · {dark ? 'dark' : 'light'}</span>
          </div>

          <div className="gt">
            <span className="gt__t">标签页</span>
            <Tabs
              activeKey={tab}
              onChange={setTab}
              size="small"
              items={[
                { key: 'all', label: '全部' },
                { key: 'active', label: '活跃' },
                { key: 'paused', label: '已停用' },
              ]}
            />
            <span className="gt__hint">当前：{tab}</span>
          </div>
        </div>
      </section>
    </div>
  )
}
