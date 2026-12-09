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
const tagType = (s: string) => (s === 'Active' ? 'success' : s === 'Invited' ? 'warning' : 'danger')
const initials = (name: string) => name.split(' ').map((p) => p[0]).join('')
</script>

<template>
  <section class="gb gb-table">
    <div class="gb__head">
      <span class="gb__label">成员管理</span>
      <span class="gb__meta">4 rows</span>
    </div>

    <div class="gb-toolbar">
      <el-input placeholder="搜索成员…" clearable style="flex: 1; min-width: 150px" />
      <el-radio-group v-model="active" size="small">
        <el-radio-button v-for="f in filters" :key="f" :value="f">{{ f }}</el-radio-button>
      </el-radio-group>
    </div>

    <el-table :data="rows" style="width: 100%">
      <el-table-column label="成员" min-width="190">
        <template #default="{ row }">
          <div class="gb-cell">
            <el-avatar :size="28">{{ initials(row.name) }}</el-avatar>
            <div>
              <div>{{ row.name }}</div>
              <div class="gb-sub">{{ row.mail }}</div>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="role" label="角色" width="110" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="tagType(row.status)" effect="light">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="80" align="right">
        <template #default>
          <el-button link type="primary" size="small">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="gb-pagination">
      <el-pagination
        v-model:current-page="page"
        small
        layout="prev, pager, next"
        :page-size="10"
        :total="30"
      />
    </div>
  </section>
</template>