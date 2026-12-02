<script lang="ts" setup>
import type { Tool } from '@/tools/tools.types';
import { computed, toRefs } from 'vue';

const props = withDefaults(defineProps<{ tool: Tool; category?: string; query?: string }>(), {
  category: '',
  query: '',
});
const { tool, category, query } = toRefs(props);

type Part = { text: string; match: boolean };

/**
 * 把命中片段切成普通/高亮两段。只做大小写不敏感的子串高亮,
 * 模糊搜索的非连续命中不高亮(那需要逐字符对齐,容易高亮出无意义的碎片)。
 */
function highlightParts(text: string): Part[] {
  const needle = query.value.trim().toLowerCase();
  if (!needle) return [{ text, match: false }];

  const haystack = text.toLowerCase();
  const index = haystack.indexOf(needle);
  if (index === -1) return [{ text, match: false }];

  return [
    { text: text.slice(0, index), match: false },
    { text: text.slice(index, index + needle.length), match: true },
    { text: text.slice(index + needle.length), match: false },
  ].filter(({ text: segment }) => segment.length > 0);
}

const nameParts = computed(() => highlightParts(tool.value.name));
const descriptionParts = computed(() => highlightParts(tool.value.description));
</script>

<template>
  <div class="search-bar-item">
    <n-icon class="icon" :component="tool.icon" />

    <div class="text">
      <div class="name">
        <template v-for="(part, index) in nameParts" :key="index">
          <mark v-if="part.match" class="hl">{{ part.text }}</mark>
          <span v-else>{{ part.text }}</span>
        </template>
      </div>
      <div class="description">
        <template v-for="(part, index) in descriptionParts" :key="index">
          <mark v-if="part.match" class="hl">{{ part.text }}</mark>
          <span v-else>{{ part.text }}</span>
        </template>
      </div>
    </div>

    <n-tag v-if="category" class="category" size="tiny" :bordered="false">{{ category }}</n-tag>
  </div>
</template>

<style lang="less" scoped>
.search-bar-item {
  padding: 8px 10px;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 10px;

  .icon {
    font-size: 28px;
    flex: 0 0 auto;
    opacity: 0.7;
  }

  .text {
    flex: 1 1 auto;
    min-width: 0;
  }

  .name {
    font-weight: 600;
    font-size: 14px;
    line-height: 1.35;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .description {
    font-size: 12px;
    line-height: 1.35;
    opacity: 0.6;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .hl {
    background: transparent;
    color: inherit;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .category {
    flex: 0 0 auto;
    opacity: 0.75;
  }
}
</style>
