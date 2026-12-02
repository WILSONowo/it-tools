<script setup lang="ts">
import { config } from '@/config';
import { toolsByCategory } from '@/tools';
import { useToolStore } from '@/tools/tools.store';
import { Heart } from '@vicons/tabler';
import { useHead } from '@vueuse/head';
import { useThemeVars } from 'naive-ui';
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ColoredCard from '../components/ColoredCard.vue';
import ToolCard from '../components/ToolCard.vue';

const toolStore = useToolStore();
const themeVars = useThemeVars();
const route = useRoute();
const router = useRouter();

useHead({ title: '在线工具箱' });

const totalTools = toolsByCategory.reduce((sum, { components }) => sum + components.length, 0);

const ALL = '全部';
const categoryNames = toolsByCategory.map(({ name }) => name);

// 支持 /?category=加密安全 深链(工具页面包屑会链到这里)
function categoryFromQuery(): string {
  const { category } = route.query;
  return typeof category === 'string' && categoryNames.includes(category) ? category : ALL;
}

const activeCategory = ref<string>(categoryFromQuery());

watch(
  () => route.query.category,
  () => {
    activeCategory.value = categoryFromQuery();
  },
);

const categoryChips = computed(() => [
  { name: ALL, count: totalTools },
  ...toolsByCategory.map(({ name, components }) => ({ name, count: components.length })),
]);

const visibleTools = computed(() =>
  activeCategory.value === ALL
    ? toolStore.tools
    : toolsByCategory.find(({ name }) => name === activeCategory.value)?.components ?? [],
);

function selectCategory(name: string) {
  activeCategory.value = name;
  // 同步到地址栏,便于分享/刷新后保持分类
  router.replace({ path: '/', query: name === ALL ? {} : { category: name } });
}
</script>

<template>
  <div class="home-page">
    <header class="home-hero">
      <n-h1 class="home-title">在线工具箱</n-h1>
      <n-text class="home-subtitle">{{ toolsByCategory.length }} 个分类 · {{ totalTools }} 个工具</n-text>
    </header>

    <div v-if="config.showBanner" class="banner-wrapper">
      <n-grid x-gap="12" y-gap="12" cols="1 400:2 800:3 1200:4 2000:8">
        <n-gi>
          <colored-card title="喜欢 IT-Tools?" :icon="Heart">
            喜欢 IT-Tools 吗?到 GitHub 给我们点个星
            <a
              href="https://github.com/CorentinTh/it-tools"
              rel="noopener"
              target="_blank"
              aria-label="IT-Tools GitHub 仓库"
              >GitHub</a
            >
            或在 Twitter 关注我们
            <a
              href="https://twitter.com/ittoolsdottech"
              rel="noopener"
              target="_blank"
              aria-label="IT-Tools Twitter 账号"
              >Twitter</a
            >! 谢谢
            <n-icon :component="Heart" />
          </colored-card>
        </n-gi>
      </n-grid>
    </div>

    <transition name="height">
      <section v-if="toolStore.favoriteTools.length > 0" class="favorite-section">
        <n-h2 class="section-title">我的收藏</n-h2>
        <n-grid class="tool-grid" x-gap="12" y-gap="12" cols="2 s:3 m:4 l:5 xxl:6" responsive="screen">
          <n-gi v-for="tool in toolStore.favoriteTools" :key="tool.path">
            <tool-card :tool="tool" compact />
          </n-gi>
        </n-grid>
      </section>
    </transition>

    <section v-if="toolStore.recentTools.length && activeCategory === ALL" class="recent">
      <h2 class="section-title">最近使用</h2>
      <div class="directory-links">
        <router-link v-for="tool in toolStore.recentTools.slice(0, 4)" :key="tool.path" :to="tool.path">{{
          tool.name
        }}</router-link>
      </div>
    </section>
    <nav class="category-bar" aria-label="工具分类">
      <div class="category-chips">
        <n-button
          v-for="chip in categoryChips"
          :key="chip.name"
          size="small"
          :type="activeCategory === chip.name ? 'primary' : 'default'"
          :aria-pressed="activeCategory === chip.name"
          :secondary="activeCategory !== chip.name"
          :bordered="false"
          round
          @click="selectCategory(chip.name)"
        >
          {{ chip.name }}
          <span class="chip-count">{{ chip.count }}</span>
        </n-button>
      </div>
    </nav>

    <section v-if="activeCategory === ALL" class="directory">
      <div v-for="group in toolsByCategory" :key="group.name" class="directory-group">
        <h2>
          <router-link :to="{ path: '/', query: { category: group.name } }"
            >{{ group.name }} <small>{{ group.components.length }}</small></router-link
          >
        </h2>
        <div class="directory-links">
          <router-link v-for="tool in group.components" :key="tool.path" :to="tool.path">{{ tool.name }}</router-link>
        </div>
      </div>
    </section>
    <section v-else class="all-tools">
      <n-h2 class="section-title">
        {{ activeCategory === ALL ? '全部工具' : activeCategory }}
        <span class="section-count">{{ visibleTools.length }}</span>
      </n-h2>
      <n-grid class="tool-grid" x-gap="12" y-gap="12" cols="2 s:3 m:4 l:5 xxl:6" responsive="screen">
        <n-gi v-for="tool in visibleTools" :key="tool.path">
          <tool-card :tool="tool" compact />
        </n-gi>
      </n-grid>
    </section>
  </div>
</template>

<style scoped lang="less">
.directory-group {
  display: grid;
  grid-template-columns: minmax(100px, 0.7fr) minmax(0, 4fr);
  align-items: baseline;
  padding: 18px 0;
  border-top: 1px solid var(--app-border);
}
.directory-group h2 {
  margin: 0;
  font-size: 18px;
}
.directory-group small {
  font-size: 12px;
  color: v-bind('themeVars.textColor2');
  font-weight: normal;
}
.directory-links {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 158px), 1fr));
  gap: 2px 12px;
}
.directory-group a,
.recent a {
  display: flex;
  gap: 8px;
  align-items: center;
  color: inherit;
  text-decoration: none;
  min-height: 36px;
}
.directory-group a:hover,
.recent a:hover {
  color: v-bind('themeVars.primaryColor');
  text-decoration: underline;
}
.recent {
  margin: 16px 0;
  padding: 12px 16px;
  background: var(--app-surface);
}
@media (max-width: 760px) {
  .directory-group {
    grid-template-columns: 1fr;
  }
  .directory-links {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .directory-group a,
  .recent a {
    min-height: 44px;
  }
}
.home-page {
  padding-top: 8px;
}

.home-hero {
  margin: 8px 0 20px;

  .home-title {
    margin: 0 0 6px;
    font-size: 30px;
    font-weight: 600;
    line-height: 1.2;
  }

  .home-subtitle {
    opacity: 0.65;
  }
}

.banner-wrapper {
  margin-bottom: 24px;
}

.section-title {
  margin: 0 0 12px;
  font-size: 17px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;

  .section-count {
    font-size: 12px;
    font-weight: 400;
    opacity: 0.5;
  }
}

.category-bar {
  --sticky-gap: 26px;
  position: sticky;
  top: 0;
  z-index: 5;
  margin: 0 -4px 20px;
  padding: 10px 4px;
  // n-layout 会把当前主题的布局底色写到 --n-color 上,直接复用可保证与面板同色
  background-color: var(--n-color, v-bind('themeVars.bodyColor'));

  // 内容滚动容器的 padding 会留在粘性条上方,补一块同色背景把它盖住
  &::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 100%;
    height: var(--sticky-gap);
    background-color: var(--n-color, v-bind('themeVars.bodyColor'));
  }
}

.category-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  .chip-count {
    margin-left: 4px;
    font-size: 11px;
    opacity: 0.55;
  }
}
.all-tools,
.favorite-section {
  margin-bottom: 28px;
}

.tool-grid {
  margin-bottom: 8px;
}

.height-enter-active,
.height-leave-active {
  transition: all 0.4s ease-in-out;
  overflow: hidden;
  max-height: 800px;
}

.height-enter-from,
.height-leave-to {
  max-height: 42px;
  overflow: hidden;
  opacity: 0;
  margin-bottom: 0;
}

@media (max-width: 700px) {
  .home-hero .home-title {
    font-size: 22px;
  }

  .category-bar {
    --sticky-gap: 12px;
    margin-bottom: 14px;
    // 分类改成一行横向滚动,避免 11 个 chip 占掉 4 行
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .category-chips {
    flex-wrap: nowrap;
    width: max-content;
  }
}
</style>
