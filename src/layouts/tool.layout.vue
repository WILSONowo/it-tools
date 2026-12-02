<script lang="ts" setup>
import { useRoute } from 'vue-router';
import { useHead } from '@vueuse/head';
import type { HeadObject } from '@vueuse/head';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useMessage } from 'naive-ui';
import FavoriteButton from '@/components/FavoriteButton.vue';
import ToolCard from '@/components/ToolCard.vue';
import type { Tool } from '@/tools/tools.types';
import { toolsWithCategory } from '@/tools';
import { useToolStore } from '@/tools/tools.store';
import { parseExplain, renderExplainText } from './explain';

const route = useRoute();
const toolStore = useToolStore();
const message = useMessage();

/**
 * 多数工具没有自己的"清空"按钮。这里统一提供:往文本类输入框里写空串并派发 input 事件,
 * v-model 会随之更新(等价于用户手动清空)。数字/下拉/日期等非文本控件不参与,避免写入错误类型。
 */
const TEXT_INPUT_SELECTOR = [
  '.tool-content textarea',
  '.tool-content input[type="text"]',
  '.tool-content input:not([type])',
  '.tool-content input[type="password"]',
  '.tool-content input[type="search"]',
].join(',');

const NON_TEXT_WIDGETS = '.n-input-number, .n-select, .n-date-picker, .n-color-picker, .n-input-otp, .n-time-picker';

function textInputsInContent(): (HTMLInputElement | HTMLTextAreaElement)[] {
  return Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(TEXT_INPUT_SELECTOR)).filter(
    (element) => !element.readOnly && !element.disabled && !element.closest(NON_TEXT_WIDGETS),
  );
}

const hasClearableInputs = ref(false);

function refreshClearableInputs() {
  hasClearableInputs.value = textInputsInContent().length > 0;
}

onMounted(() => {
  nextTick(refreshClearableInputs);
});

watch(
  () => route.path,
  () => {
    nextTick(() => {
      refreshClearableInputs();
      // 部分工具异步渲染输入框(例如文件解析后),这里再补一次
      setTimeout(refreshClearableInputs, 250);
    });
  },
);

function clearTextInputs() {
  const inputs = textInputsInContent();
  if (inputs.length === 0) {
    message.info('这个工具没有可清空的文本输入');
    return;
  }

  for (const element of inputs) {
    element.value = '';
    element.dispatchEvent(new Event('input', { bubbles: true }));
  }

  message.success(`已清空 ${inputs.length} 个输入框`);
}

// 记录访问,供搜索框空态与首页展示"最近使用"
watch(
  () => route.path,
  (path) => {
    if (route.meta?.isTool) {
      toolStore.recordToolVisit({ path });
    }
  },
  { immediate: true },
);

const currentTool = computed(() => toolsWithCategory.find(({ path }) => path === route.path));

// 同分类工具:用于面包屑所属分类、"同类工具"推荐和上一个/下一个
const siblings = computed(() => {
  const category = currentTool.value?.category;
  return category ? toolsWithCategory.filter((tool) => tool.category === category) : [];
});

const currentIndex = computed(() => siblings.value.findIndex(({ path }) => path === route.path));
const previousTool = computed(() => (currentIndex.value > 0 ? siblings.value[currentIndex.value - 1] : undefined));
const nextTool = computed(() =>
  currentIndex.value >= 0 && currentIndex.value < siblings.value.length - 1
    ? siblings.value[currentIndex.value + 1]
    : undefined,
);
const relatedTools = computed(() => {
  const keywords = new Set(currentTool.value?.keywords.map((word) => word.toLowerCase()));
  return siblings.value
    .filter((tool) => tool.path !== route.path)
    .map((tool) => ({
      tool,
      overlap: tool.keywords.filter((word) => keywords.has(word.toLowerCase())).length,
    }))
    .sort((left, right) => right.overlap - left.overlap)
    .slice(0, 6)
    .map(({ tool }) => tool);
});

const head = computed<HeadObject>(() => ({
  title: `${route.meta.name} - 在线工具箱`,
  meta: [
    {
      name: 'description',
      content: route.meta?.description as string,
    },
    {
      name: 'keywords',
      content: ((route.meta.keywords ?? []) as string[]).join(','),
    },
  ],
}));
useHead(head);

const explains = computed<string[]>(() => (route.meta.explain as string[] | undefined) ?? []);

const displayItems = computed(() => parseExplain(explains.value));
const rich = renderExplainText;
</script>

<template>
  <!-- Rendered inside the persistent BaseLayout from App.vue -->
  <div class="tool-layout">
    <div class="tool-header">
      <nav class="tool-breadcrumb" aria-label="面包屑">
        <router-link to="/">首页</router-link>
        <template v-if="currentTool">
          <span class="sep">/</span>
          <router-link :to="{ path: '/', query: { category: currentTool.category } }">
            {{ currentTool.category }}
          </router-link>
        </template>
        <span class="sep">/</span>
        <span class="current" aria-current="page">{{ route.meta.name }}</span>
      </nav>

      <n-space align="center" justify="space-between" :wrap="false">
        <n-h1>
          {{ route.meta.name }}
        </n-h1>

        <div class="tool-header-actions">
          <n-button v-if="hasClearableInputs" size="small" quaternary @click="clearTextInputs">清空输入</n-button>
          <favorite-button :tool="{ name: route.meta.name, path: route.path } as Tool" />
        </div>
      </n-space>

      <div class="separator" />

      <div class="description">
        {{ route.meta.description }}
      </div>
    </div>
  </div>

  <div class="tool-content">
    <slot />
  </div>

  <div v-if="displayItems.length > 0" class="tool-explain">
    <n-collapse>
      <n-collapse-item title="说明" name="explain">
        <template v-for="(item, i) in displayItems" :key="i">
          <div v-if="item.type === 'heading'" class="explain-heading">{{ item.text }}</div>
          <table v-else-if="item.type === 'table'" class="explain-table">
            <tbody>
              <tr v-for="(row, ri) in item.rows" :key="'r' + ri">
                <!-- eslint-disable-next-line vue/no-v-html -- renderExplainText escapes HTML first -->
                <component :is="ri === 0 ? 'th' : 'td'" v-for="(cell, ci) in row" :key="ci" v-html="rich(cell)" />
              </tr>
            </tbody>
          </table>
          <!-- eslint-disable-next-line vue/no-v-html -- renderExplainText escapes HTML first -->
          <div v-else-if="item.type === 'li'" class="explain-para explain-li" v-html="'• ' + rich(item.text)"></div>
          <!-- eslint-disable-next-line vue/no-v-html -- renderExplainText escapes HTML first -->
          <div v-else class="explain-para" v-html="rich(item.text)"></div>
        </template>
      </n-collapse-item>
    </n-collapse>
  </div>

  <div v-if="previousTool || nextTool" class="tool-pager">
    <router-link v-if="previousTool" class="pager-button" :to="previousTool.path">
      <span class="pager-label">← 上一个</span>
      <span class="pager-name">{{ previousTool.name }}</span>
    </router-link>
    <span v-else />
    <router-link v-if="nextTool" class="pager-button" :to="nextTool.path">
      <span class="pager-label">下一个 →</span>
      <span class="pager-name">{{ nextTool.name }}</span>
    </router-link>
  </div>

  <section v-if="relatedTools.length > 0" class="related-tools">
    <n-h3 class="related-title">同类工具</n-h3>
    <n-grid class="related-grid" x-gap="12" y-gap="12" cols="2 s:3 m:4 l:5 xxl:6" responsive="screen">
      <n-gi v-for="tool in relatedTools" :key="tool.path">
        <tool-card :tool="tool" compact />
      </n-gi>
    </n-grid>
  </section>
</template>

<style lang="less" scoped>
.tool-content {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
  width: 86%;
  max-width: 1400px;
  margin: 0 auto;

  ::v-deep(& > *) {
    flex: 1 1 100%;
  }
}
.tool-layout {
  width: 86%;
  max-width: 1400px;
  margin: 0 auto;
  box-sizing: border-box;

  .tool-header {
    padding: 40px 0;
    width: 100%;

    .n-h1 {
      opacity: 0.9;
      font-size: 40px;
      font-weight: 400;
      margin: 0;
      line-height: 1.1;
    }

    .separator {
      width: 200px;
      height: 2px;
      background: rgb(161, 161, 161);
      opacity: 0.2;

      margin: 10px 0;
    }

    .description {
      margin: 0;

      opacity: 0.7;
      // 描述里可能包含 MP3/FLAC/URL 这类不可断行的长串,窄屏会顶破布局
      overflow-wrap: anywhere;
      word-break: break-word;
    }
  }

  .tool-breadcrumb {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-bottom: 10px;
    font-size: 13px;
    opacity: 0.75;
    a {
      color: inherit;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    .sep {
      opacity: 0.45;
    }

    .current {
      opacity: 0.8;
    }
  }

  .tool-header-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: 0 0 auto;
  }
}

.tool-pager {
  display: flex;
  justify-content: space-between;
  align-items: stretch;
  gap: 12px;
  width: 86%;
  max-width: 1400px;
  margin: 4px auto 0;

  .pager-button {
    background: var(--app-surface);
    color: inherit;
    text-decoration: none;
    border-radius: 6px;
    &:hover {
      text-decoration: underline;
    }
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    height: auto;
    padding: 8px 14px;
    min-width: 0;
    flex: 1 1 0;
    max-width: 48%;

    .pager-label {
      font-size: 11px;
      opacity: 0.55;
      line-height: 1.4;
    }

    .pager-name {
      font-size: 13px;
      line-height: 1.4;
      max-width: 100%;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

.related-tools {
  width: 86%;
  max-width: 1400px;
  margin: 24px auto 8px;

  .related-title {
    margin: 0 0 12px;
    font-size: 15px;
    font-weight: 600;
    opacity: 0.85;
  }
}

// 窄屏:铺满可用宽度,标题降级,避免 40px 标题在 390px 屏上占掉 1/5 屏
@media (max-width: 700px) {
  .tool-content,
  .tool-layout,
  .tool-pager,
  .related-tools {
    width: 100%;
  }

  .tool-layout .tool-header {
    padding: 16px 4px 12px;

    .n-h1 {
      font-size: 26px;
    }

    .separator {
      width: 120px;
      margin: 8px 0;
    }
  }
}
</style>

<!-- 工具内容区全局排版修正:统一增大表单行间距 -->
<style lang="less">
.tool-content {
  // n-form-item 纵向间距(参数与参数之间、输入与结果之间不再贴死)
  .n-form-item {
    margin-bottom: 24px !important;
  }

  // 插槽内容来自各工具组件,拿不到本组件的 scoped 属性,这些规则必须写在非 scoped 块里。
  // min-width:0 防止长文本框/长命令把 flex 项顶宽,撑出横向滚动条。
  & > * {
    flex: 1 1 100%;
    min-width: 0;
  }

  .n-form-item-blank {
    min-width: 0;
  }
}

// 窄屏:左侧固定宽度的标签会挤压输入框甚至撑出横向滚动条,
// 统一改为"标签在输入框上方";同时允许单选按钮组与按钮组换行。
@media (max-width: 700px) {
  .tool-content .n-form-item {
    margin-bottom: 16px !important;
  }

  // 用 flex 纵向排列而不是改 grid 列数:naive-ui 的空白列带 grid-column 定位,
  // 只改列数会把输入框挤到右边只剩几像素。
  .tool-content .n-form-item--left-labelled {
    display: flex !important;
    flex-direction: column !important;
    align-items: stretch !important;
  }

  .tool-content .n-form-item--left-labelled .n-form-item-label {
    width: auto !important;
    justify-content: flex-start;
    text-align: left;
    padding: 0 0 6px;
  }

  .tool-content .n-form-item--left-labelled .n-form-item-blank {
    width: 100%;
  }

  .tool-content .n-radio-group,
  .tool-content .n-space {
    flex-wrap: wrap;
  }

  // 单选按钮组默认 nowrap,选项多时会顶出容器
  .tool-content .n-radio-group,
  .tool-content .n-radio-button {
    display: flex;
    flex-wrap: wrap;
    white-space: normal;
  }
}

.tool-explain {
  width: 86%;
  max-width: 1400px;
  margin: 24px auto 40px;

  .explain-para {
    line-height: 1.8;
    color: rgba(128, 128, 128, 0.92);
    margin-bottom: 4px;
    white-space: pre-wrap;
  }

  .explain-li {
    margin-left: 8px;
  }

  .explain-heading {
    font-weight: 700;
    margin: 10px 0 6px;
    color: rgba(128, 128, 128, 1);
  }

  .explain-table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0;
    font-size: 13px;

    th,
    td {
      border: 1px solid rgba(128, 128, 128, 0.25);
      padding: 6px 10px;
      text-align: left;
    }

    th {
      background: rgba(128, 128, 128, 0.12);
    }
  }
}
</style>
