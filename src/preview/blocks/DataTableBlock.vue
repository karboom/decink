<script setup lang="ts">
import { ref } from 'vue'

const filters = ['全部', '活跃', '待邀请', '已停用']
const active = ref('全部')
const page = ref(1)

const rows = [
  { name: 'Alice Chen', mail: 'alice@acme.io', role: 'Designer', status: 'Active' },
  { name: 'Bob Lee', mail: 'bob@acme.io', role: 'Engineer', status: 'Invited' },
  { name: 'Carol Wu', mail: 'carol@acme.io', role: 'PM', status: 'Active' },
  { name: 'David Kim', mail: 'david@acme.io', role: 'Ops', status: 'Paused' },
]
const badge = (s: string) =>
  s === 'Active' ? 'u-badge--success' : s === 'Invited' ? 'u-badge--warning' : 'u-badge--danger'
const initials = (name: string) => name.split(' ').map((p) => p[0]).join('')
</script>

<template>
  <section class="gb gb-table">
    <div class="gb__head">
      <span class="gb__label">成员管理</span>
      <span class="gb__meta">4 rows</span>
    </div>

    <div class="gb-toolbar">
      <input class="u-input" placeholder="搜索成员…" />
      <button
        v-for="f in filters"
        :key="f"
        class="gb-chip"
        :class="{ active: active === f }"
        @click="active = f"
      >
        {{ f }}
      </button>
    </div>

    <table class="u-table">
      <thead>
        <tr><th>成员</th><th>角色</th><th>状态</th><th style="text-align: right">操作</th></tr>
      </thead>
      <tbody>
        <tr v-for="r in rows" :key="r.mail">
          <td>
            <div class="gb-cell">
              <span class="gb-avatar">{{ initials(r.name) }}</span>
              <div>
                <div>{{ r.name }}</div>
                <div class="gb-sub">{{ r.mail }}</div>
              </div>
            </div>
          </td>
          <td>{{ r.role }}</td>
          <td><span class="u-badge" :class="badge(r.status)">{{ r.status }}</span></td>
          <td style="text-align: right"><a class="u-link" href="#">编辑</a></td>
        </tr>
      </tbody>
    </table>

    <div class="gb-pagination">
      <button class="gb-page" :disabled="page === 1" @click="page = 1">‹</button>
      <button
        v-for="p in 3"
        :key="p"
        class="gb-page"
        :class="{ active: page === p }"
        @click="page = p"
      >
        {{ p }}
      </button>
      <button class="gb-page" :disabled="page === 3" @click="page = 3">›</button>
    </div>
  </section>
</template>