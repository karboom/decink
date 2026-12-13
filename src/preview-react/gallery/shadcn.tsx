// shadcn/ui 组件墙（React）：本地组件集 + 裸 HSL 令牌，与 shadcn-vue 的墙同构。

import { useState } from 'react'
import type { SandboxState } from '../boot'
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
} from '../components/shadcn'

const ROWS = [
  { name: '星辰科技', plan: '专业版', amount: '¥12,800', status: '进行中', tone: 'success' },
  { name: '云图设计', plan: '基础版', amount: '¥3,200', status: '待付款', tone: 'warning' },
  { name: '蓝湖传媒', plan: '企业版', amount: '¥48,000', status: '已完成', tone: 'success' },
  { name: '方舟物流', plan: '专业版', amount: '¥9,600', status: '已取消', tone: 'secondary' },
]

export default function ShadcnGallery({ dark }: SandboxState) {
  const [name, setName] = useState('陈晓')
  const [mail, setMail] = useState('chen@xinghe.com')
  const [city, setCity] = useState('')
  const [note, setNote] = useState('')
  const [prefs, setPrefs] = useState(true)
  const [push, setPush] = useState(false)
  const [agree, setAgree] = useState(true)
  const [dialog, setDialog] = useState(false)
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')

  return (
    <div className="gallery wall sc-gallery">
      {/* ① 表单 */}
      <section className="g-section">
        <div className="g-modules">
          <div className="gt">
            <span className="gt__t">资料</span>
            <div className="sc-field" style={{ marginBottom: 8 }}>
              <Label>客户名称</Label>
              <Input value={name} onChange={setName} placeholder="客户名称" />
            </div>
            <div className="sc-field">
              <Label>联系方式</Label>
              <Input value={mail} onChange={setMail} placeholder="name@example.com" />
            </div>
            <span className="gt__hint">边框为 hsl(var(--border))，聚焦环用 --ring</span>
          </div>

          <div className="gt">
            <span className="gt__t">地区与备注</span>
            <Select
              value={city}
              onChange={setCity}
              placeholder="选择城市"
              options={[
                { label: '上海', value: 'sh' },
                { label: '北京', value: 'bj' },
                { label: '深圳', value: 'sz' },
              ]}
            />
            <Textarea value={note} onChange={setNote} rows={2} placeholder="补充说明…" style={{ marginTop: 6 }} />
          </div>

          <div className="gt">
            <span className="gt__t">偏好设置</span>
            <div className="gt-r">
              <span className="gt-r__n" style={{ flex: 1 }}>邮件通知</span>
              <Switch checked={prefs} onChange={setPrefs} />
            </div>
            <div className="gt-r">
              <span className="gt-r__n" style={{ flex: 1 }}>推送通知</span>
              <Switch checked={push} onChange={setPush} />
            </div>
            <div style={{ marginTop: 6 }}>
              <Checkbox checked={agree} onChange={setAgree}>同意服务条款</Checkbox>
            </div>
            <div style={{ marginTop: 6 }}>
              <Checkbox checked={false} disabled>短信提醒</Checkbox>
            </div>
          </div>

          <div className="gt">
            <span className="gt__t">按钮与徽标</span>
            <div className="pp-row" style={{ flexWrap: 'wrap' }}>
              <Button size="sm">主要</Button>
              <Button size="sm" variant="secondary">次要</Button>
              <Button size="sm" variant="outline">描边</Button>
              <Button size="sm" variant="ghost">幽灵</Button>
              <Button size="sm" variant="destructive">删除</Button>
            </div>
            <div className="pp-row" style={{ flexWrap: 'wrap', marginTop: 8 }}>
              <Badge>Primary</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="danger">Danger</Badge>
              <Badge variant="outline">Outline</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* ② 反馈 */}
      <section className="g-section">
        <div className="g-modules">
          <div className="gt">
            <span className="gt__t">提示</span>
            <Alert variant="success" title="主题已保存到云端" style={{ marginBottom: 6 }}>
              主色与圆角已同步到所有组件。
            </Alert>
            <Alert variant="warning" title="本月导出额度剩余 18%" style={{ marginBottom: 6 }} />
            <Alert variant="danger" title="同步失败，请稍后重试" />
          </div>

          <div className="gt">
            <span className="gt__t">进度与头像</span>
            <Progress value={38} />
            <Progress value={72} style={{ marginTop: 6 }} />
            <Progress value={100} style={{ marginTop: 6 }} />
            <div className="pp-row" style={{ alignItems: 'center', marginTop: 8 }}>
              <Avatar text="陈" />
              <Avatar text="李" />
              <Avatar text="王" />
            </div>
          </div>

          <div className="gt">
            <span className="gt__t">卡片</span>
            <Card>
              <CardHeader>
                <CardTitle>主题令牌</CardTitle>
                <Badge variant="secondary">Tokens</Badge>
              </CardHeader>
              <CardContent>主色 / 圆角 / 密度会同步到卡片内的所有控件。</CardContent>
            </Card>
            <Separator style={{ margin: '8px 0' }} />
            <div className="pp-sub">分隔线与卡片边框同源。</div>
          </div>

          <div className="gt">
            <span className="gt__t">标签页</span>
            <Tabs
              value={tab}
              onChange={setTab}
              options={[
                { label: '全部', value: 'all' },
                { label: '活跃', value: 'active' },
                { label: '已停用', value: 'paused' },
              ]}
            />
            <span className="gt__hint">当前：{tab}</span>
          </div>
        </div>
      </section>

      {/* ③ 数据 */}
      <section className="g-section">
        <div className="g-modules">
          <div className="gt gt--flush" style={{ gridColumn: 'span 2' }}>
            <table className="sc-table">
              <thead>
                <tr>
                  <th>客户</th>
                  <th>套餐</th>
                  <th>金额</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.name}>
                    <td>
                      <span className="pp-cell-name">
                        <span className="pp-avatar">{r.name.slice(0, 1)}</span>
                        {r.name}
                      </span>
                    </td>
                    <td>{r.plan}</td>
                    <td>{r.amount}</td>
                    <td>
                      <Badge variant={r.tone}>{r.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="gt">
            <span className="gt__t">搜索</span>
            <Input value={query} onChange={setQuery} placeholder="搜索名称 / 编号" />
            <div className="pp-row" style={{ marginTop: 8 }}>
              <Button size="sm" variant="outline">上一页</Button>
              <Button size="sm" variant="outline">下一页</Button>
            </div>
          </div>
        </div>
      </section>

      {/* ④ 浮层 */}
      <section className="g-section">
        <div className="g-modules">
          <div className="gt">
            <span className="gt__t">对话框</span>
            <Button size="sm" onClick={() => setDialog(true)}>打开对话框</Button>
            <Dialog open={dialog} onClose={() => setDialog(false)} title="新建客户">
              <Input placeholder="客户名称" style={{ marginBottom: 8 }} />
              <div className="pp-row pp-between">
                <Button size="sm" variant="ghost" onClick={() => setDialog(false)}>取消</Button>
                <Button size="sm" onClick={() => setDialog(false)}>保存</Button>
              </div>
            </Dialog>
            <span className="gt__hint">遮罩与弹层使用 --popover / --foreground · {dark ? 'dark' : 'light'}</span>
          </div>
        </div>
      </section>
    </div>
  )
}
