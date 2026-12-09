<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { t } from '../../../i18n'

type Tab = 'all' | 'news' | 'talk'

interface Article {
  id: number
  catKey: string
  titleKey: string
  excerptKey: string
  author: string
  timeKey: string
  readKey: string
  emoji: string
}
interface Post {
  id: number
  author: string
  handle: string
  timeKey: string
  contentKey: string
  tagKeys: string[]
  likes: number
  liked: boolean
  comments: number
  reposts: number
  media?: boolean
  replies: { who: string; textKey: string }[]
}

const tab = ref<Tab>('all')

const featured: Article = {
  id: 0,
  catKey: 'pp.news.cat.product',
  titleKey: 'pp.news.art1.title',
  excerptKey: 'pp.news.art1.excerpt',
  author: '林深',
  timeKey: 'pp.news.time.2h',
  readKey: 'pp.news.read',
  emoji: '🧭',
}

const articles: Article[] = [
  { id: 1, catKey: 'pp.news.cat.design', titleKey: 'pp.news.art2.title', excerptKey: 'pp.news.art2.excerpt', author: 'Mia', timeKey: 'pp.news.time.5h', readKey: 'pp.news.read', emoji: '🎨' },
  { id: 2, catKey: 'pp.news.cat.frontend', titleKey: 'pp.news.art3.title', excerptKey: 'pp.news.art3.excerpt', author: 'Kevin', timeKey: 'pp.news.time.yesterday', readKey: 'pp.news.read', emoji: '⚙️' },
  { id: 3, catKey: 'pp.news.cat.community', titleKey: 'pp.news.art4.title', excerptKey: 'pp.news.art4.excerpt', author: '小雨', timeKey: 'pp.news.time.now', readKey: 'pp.news.read', emoji: '💬' },
]

const posts = ref<Post[]>([
  {
    id: 1, author: '林深', handle: '@linshen', timeKey: 'pp.news.time.2h', contentKey: 'pp.news.post1',
    tagKeys: ['pp.news.tag.theme', 'pp.news.tag.dark'], likes: 42, liked: false, comments: 8, reposts: 5, media: true,
    replies: [
      { who: 'Mia', textKey: 'pp.news.reply1' },
      { who: '林深', textKey: 'pp.news.reply2' },
    ],
  },
  {
    id: 2, author: 'Mia', handle: '@mia', timeKey: 'pp.news.time.5h', contentKey: 'pp.news.post2',
    tagKeys: ['pp.news.tag.color', 'pp.news.tag.ui'], likes: 27, liked: true, comments: 5, reposts: 2,
    replies: [{ who: 'Kevin', textKey: 'pp.news.reply3' }],
  },
])

const trending = [
  { tag: '#主题设计', count: '1.2k' },
  { tag: '#深色模式', count: '860' },
  { tag: '#设计系统', count: '540' },
  { tag: '#AI生成', count: '420' },
]
const suggested = [
  { name: '设计日报', handle: '@design-daily' },
  { name: '前端周刊', handle: '@fe-weekly' },
]

const loadingMore = ref(false)
let timer = 0

function toggleLike(p: Post) {
  p.liked = !p.liked
  p.likes += p.liked ? 1 : -1
}
function loadMore() {
  if (loadingMore.value) return
  loadingMore.value = true
  timer = window.setTimeout(() => {
    loadingMore.value = false
  }, 700)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="pp pp--full">
    <div class="pp-row pp-between" style="margin-bottom: 16px">
      <div>
        <h1 class="pp-title">{{ t('pp.news.title') }}</h1>
        <p class="pp-sub">{{ t('pp.news.subtitle') }}</p>
      </div>
      <el-button type="primary">{{ t('pp.news.publish') }}</el-button>
    </div>

    <div class="pp-tabs" style="margin-bottom: 16px">
      <button class="pp-tab" :class="{ active: tab === 'all' }" @click="tab = 'all'">{{ t('pp.news.tab.all') }}</button>
      <button class="pp-tab" :class="{ active: tab === 'news' }" @click="tab = 'news'">{{ t('pp.news.tab.news') }}</button>
      <button class="pp-tab" :class="{ active: tab === 'talk' }" @click="tab = 'talk'">{{ t('pp.news.tab.talk') }}</button>
    </div>

    <div class="pp-feed-grid">
      <div class="pp-stack">
        <div v-if="tab !== 'talk'" class="pp-card pp-fade-in" style="padding: 0; overflow: hidden">
          <div style="height: 150px; display: flex; align-items: center; justify-content: center; font-size: 46px; background: linear-gradient(135deg, color-mix(in srgb, var(--app-primary) 70%, #fff), color-mix(in srgb, var(--app-primary) 26%, #fff))">{{ featured.emoji }}</div>
          <div style="padding: 16px">
            <div class="pp-row" style="gap: 8px; margin-bottom: 8px">
              <el-tag type="primary">{{ t('pp.news.pinned') }}</el-tag>
              <el-tag type="info">{{ t(featured.catKey) }}</el-tag>
            </div>
            <h2 style="font-size: 18px; font-weight: 700; margin: 0 0 8px; letter-spacing: -0.01em">{{ t(featured.titleKey) }}</h2>
            <p class="pp-sub" style="line-height: 1.6">{{ t(featured.excerptKey) }}</p>
            <div class="pp-row pp-sub" style="gap: 8px; margin-top: 10px">
              <span>{{ featured.author }}</span><span>·</span><span>{{ t(featured.timeKey) }}</span><span>·</span><span>{{ t(featured.readKey, { n: '1.2k' }) }}</span>
            </div>
          </div>
        </div>

        <el-card v-if="tab !== 'talk'" shadow="never">
          <div class="pp-row pp-between" style="margin-bottom: 4px">
            <div class="pp-h2">{{ t('pp.news.latest') }}</div>
            <el-button link type="primary">{{ t('pp.news.more') }}</el-button>
          </div>
          <div v-for="a in articles" :key="a.id" class="pp-row pp-fade-in" style="gap: 12px; padding: 14px 0; border-bottom: 1px solid var(--app-border)">
            <div style="width: 76px; height: 54px; flex-shrink: 0; border-radius: var(--app-radius); display: flex; align-items: center; justify-content: center; font-size: 24px; background: linear-gradient(135deg, color-mix(in srgb, var(--app-primary) 55%, #fff), color-mix(in srgb, var(--app-primary) 20%, #fff))">{{ a.emoji }}</div>
            <div style="flex: 1; min-width: 0">
              <el-tag type="info" style="margin-bottom: 4px">{{ t(a.catKey) }}</el-tag>
              <div style="font-weight: 600; font-size: 14px; line-height: 1.4">{{ t(a.titleKey) }}</div>
              <div class="pp-sub" style="margin-top: 4px">{{ a.author }} · {{ t(a.timeKey) }} · {{ t(a.readKey, { n: '640' }) }}</div>
            </div>
          </div>
        </el-card>

        <div v-if="tab !== 'news'" class="pp-stack">
          <div class="pp-row pp-between" style="margin: 2px 0">
            <div class="pp-h2">{{ t('pp.news.hot') }}</div>
            <el-tag type="info">{{ t('pp.news.discussions', { n: '236' }) }}</el-tag>
          </div>

          <el-card v-for="p in posts" :key="p.id" shadow="never" class="pp-fade-in">
            <div class="pp-post__head">
              <el-avatar :size="34" style="background: var(--el-color-primary)">{{ p.author[0] }}</el-avatar>
              <div style="flex: 1">
                <div class="pp-h2">{{ p.author }} <span class="pp-sub" style="font-weight: 400">{{ p.handle }}</span></div>
                <div class="pp-sub">{{ t(p.timeKey) }}</div>
              </div>
              <el-tag type="info">{{ t('pp.news.follow') }}</el-tag>
            </div>

            <div class="pp-post__body">
              <p style="margin: 0 0 10px">{{ t(p.contentKey) }}</p>
              <div v-if="p.media" class="pp-post__media" />
              <div class="pp-row pp-wrap" style="gap: 6px">
                <el-tag v-for="tagKey in p.tagKeys" :key="tagKey" type="primary">#{{ t(tagKey) }}</el-tag>
              </div>
            </div>

            <div class="pp-post__actions">
              <button class="pp-action" :class="{ liked: p.liked }" @click="toggleLike(p)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-10-9.2C.3 8.3 2 4.5 5.5 4.5c2 0 3.3 1.1 4.5 2.6C11.2 5.6 12.5 4.5 14.5 4.5 18 4.5 19.7 8.3 22 11.8 19.5 16.4 12 21 12 21z"/></svg>
                {{ p.likes }}
              </button>
              <button class="pp-action">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.9-.9L3 21l1.9-5.1A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z" /></svg>
                {{ p.comments }}
              </button>
              <button class="pp-action">↻ {{ p.reposts }}</button>
              <button class="pp-action">↗ {{ t('pp.news.share') }}</button>
            </div>

            <div v-if="p.replies.length" style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--app-border)">
              <div v-for="(c, i) in p.replies" :key="i" class="pp-comment">
                <el-avatar :size="24" style="background: var(--el-color-primary)">{{ c.who[0] }}</el-avatar>
                <div><b>{{ c.who }}</b> <span class="pp-sub">{{ t(c.textKey) }}</span></div>
              </div>
            </div>
          </el-card>

          <div style="text-align: center">
            <el-button :loading="loadingMore" @click="loadMore">{{ loadingMore ? t('pp.news.loading') : t('pp.news.loadMore') }}</el-button>
          </div>
        </div>
      </div>

      <div class="pp-stack">
        <el-card shadow="never">
          <div class="pp-h2" style="margin-bottom: 12px">{{ t('pp.news.trending') }}</div>
          <div class="pp-trend">
            <div v-for="tg in trending" :key="tg.tag" class="pp-trend-item">
              <span>{{ tg.tag }}</span><span>{{ t('pp.news.discussions', { n: tg.count }) }}</span>
            </div>
          </div>
        </el-card>
        <el-card shadow="never">
          <div class="pp-h2" style="margin-bottom: 12px">{{ t('pp.news.suggested') }}</div>
          <div class="pp-stack" style="gap: 10px">
            <div v-for="s in suggested" :key="s.handle" class="pp-row pp-between">
              <div class="pp-cell-name">
                <el-avatar :size="28" style="background: var(--el-color-primary)">{{ s.name[0] }}</el-avatar>
                <div>
                  <div style="font-size: 13px">{{ s.name }}</div>
                  <div class="pp-cell-sub">{{ s.handle }}</div>
                </div>
              </div>
              <el-button size="small">{{ t('pp.news.follow') }}</el-button>
            </div>
          </div>
        </el-card>
        <el-card shadow="never">
          <div class="pp-h2" style="margin-bottom: 10px">{{ t('pp.news.newsletter') }}</div>
          <p class="pp-sub" style="margin-bottom: 10px">{{ t('pp.news.newsletterDesc') }}</p>
          <div class="pp-row" style="gap: 8px">
            <el-input :placeholder="t('pp.news.emailPh')" style="flex: 1" />
            <el-button type="primary">{{ t('pp.news.subscribe') }}</el-button>
          </div>
        </el-card>
        <p class="pp-sub" style="line-height: 1.7">{{ t('pp.news.footer') }}<br />{{ t('pp.news.copyright') }}</p>
      </div>
    </div>
  </div>
</template>