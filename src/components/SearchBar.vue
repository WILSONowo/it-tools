<script lang="ts" setup>
import { useFuzzySearch } from '@/composable/fuzzySearch';
import { useTracker } from '@/modules/tracker/tracker.services';
import { toolsWithCategory } from '@/tools';
import { useToolStore } from '@/tools/tools.store';
import type { ToolWithCategory } from '@/tools/tools.types';
import { SearchRound } from '@vicons/material';
import { useMagicKeys, useStorage, whenever } from '@vueuse/core';
import type { NInput } from 'naive-ui';
import { computed, h, nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';
import { isStringArray, safeJsonSerializer } from '@/utils/storage';
import SearchBarItem from './SearchBarItem.vue';

const GROUP_PREFIX = '__group__';
const HISTORY_PREFIX = '__history__';
const BROWSE_ALL = '__browse_all__';
const MAX_HISTORY = 5;
const MAX_RESULTS = 30;

const toolStore = useToolStore();

const router = useRouter();
const { tracker } = useTracker();

const queryString = ref('');
const inputEl = ref<HTMLElement>();
const displayDropDown = ref(true);
const isMac = computed(() => window.navigator.userAgent.toLowerCase().includes('mac'));

const searchHistory = useStorage<string[]>('searchHistory', [], undefined, {
  serializer: safeJsonSerializer<string[]>(() => [], isStringArray),
});

type SearchOption = {
  label: string;
  value: string;
  disabled?: boolean;
  tool?: ToolWithCategory;
  category?: string;
};

const toolOption = (tool: ToolWithCategory): SearchOption => ({
  label: tool.name,
  value: tool.path,
  tool,
  category: tool.category,
});

const groupOption = (text: string): SearchOption => ({
  label: `${GROUP_PREFIX}${text}`,
  value: `${GROUP_PREFIX}${text}`,
  disabled: true,
});

const historyOption = (query: string): SearchOption => ({
  label: `${HISTORY_PREFIX}${query}`,
  value: `${HISTORY_PREFIX}${query}`,
});

const browseAllOption: SearchOption = { label: BROWSE_ALL, value: BROWSE_ALL };

const { searchResult } = useFuzzySearch({
  search: queryString,
  data: toolsWithCategory,
  options: { keys: [{ name: 'name', weight: 2 }, 'description', 'keywords'], threshold: 0.4 },
});

/** 空查询时给出"最近使用 + 最近搜索",而不是把 108 个工具一次铺满 */
const options = computed<SearchOption[]>(() => {
  if (queryString.value.trim() !== '') {
    const results = searchResult.value.slice(0, MAX_RESULTS);
    if (results.length === 0) {
      return [groupOption('没有找到匹配的工具,试试 json / base64 / 时间戳')];
    }
    return [groupOption(`搜索结果 ${searchResult.value.length}`), ...results.map(toolOption)];
  }

  const emptyStateOptions: SearchOption[] = [];

  if (toolStore.recentTools.length > 0) {
    emptyStateOptions.push(groupOption('最近使用'));
    emptyStateOptions.push(...toolStore.recentTools.slice(0, 6).map(toolOption));
  }

  if (searchHistory.value.length > 0) {
    emptyStateOptions.push(groupOption('最近搜索'));
    emptyStateOptions.push(...searchHistory.value.map(historyOption));
  }

  emptyStateOptions.push(browseAllOption);
  return emptyStateOptions;
});
const keys = useMagicKeys({
  passive: false,
  onEventFired(e) {
    if (e.ctrlKey && e.key === 'k' && e.type === 'keydown') {
      e.preventDefault();
    }

    if (e.metaKey && e.key === 'k' && e.type === 'keydown') {
      e.preventDefault();
    }
  },
});

whenever(keys.ctrl_k, claimFocus);
whenever(keys.meta_k, claimFocus);
whenever(keys.escape, releaseFocus);

function renderOption(option: SearchOption) {
  const { label } = option;

  if (label.startsWith(GROUP_PREFIX)) {
    return h('div', { class: 'search-group-title' }, label.slice(GROUP_PREFIX.length));
  }

  if (label.startsWith(HISTORY_PREFIX)) {
    return h('div', { class: 'search-history-item' }, [
      h('span', { class: 'search-history-text' }, label.slice(HISTORY_PREFIX.length)),
    ]);
  }

  if (label === BROWSE_ALL) {
    return h('div', { class: 'search-browse-all' }, [h('span', '浏览全部工具')]);
  }

  if (!option.tool) return label;

  return h(SearchBarItem, {
    tool: option.tool,
    category: option.category,
    query: queryString.value,
  });
}

function rememberSearch(query: string) {
  const trimmed = query.trim();
  if (!trimmed) return;
  searchHistory.value = [trimmed, ...searchHistory.value.filter((item) => item !== trimmed)].slice(0, MAX_HISTORY);
}

function onSelect(value: string | number) {
  const selected = String(value);

  if (selected.startsWith(HISTORY_PREFIX)) {
    nextTick(() => {
      queryString.value = selected.slice(HISTORY_PREFIX.length);
      inputEl.value?.blur();
      claimFocus();
    });
    return;
  }

  if (selected === BROWSE_ALL) {
    router.push('/');
  } else {
    rememberSearch(queryString.value);
    router.push(selected);
  }
  // n-auto-complete 会在 on-select 之后把选中项的 label 写回 v-model,
  // 所以清空必须放到下一个 tick,否则输入框会残留工具名。
  nextTick(() => {
    queryString.value = '';
    displayDropDown.value = false;
    inputEl.value?.blur();
  });
}

function claimFocus() {
  displayDropDown.value = true;

  inputEl.value?.focus();
}

function releaseFocus() {
  displayDropDown.value = false;
}

function onFocus() {
  tracker.trackEvent({ eventName: 'Search-bar focused' });
  displayDropDown.value = true;
}

function clearHistory() {
  searchHistory.value = [];
}
</script>

<template>
  <div class="search-bar">
    <n-auto-complete
      v-model:value="queryString"
      :options="options"
      :on-select="onSelect"
      :render-label="renderOption"
      :get-show="() => displayDropDown"
      :on-focus="onFocus"
      @update:value="() => (displayDropDown = true)"
    >
      <template #default="{ handleInput, handleBlur, handleFocus, value: slotValue }">
        <n-input
          ref="inputEl"
          round
          clearable
          :placeholder="`搜索工具 (${isMac ? 'Cmd' : 'Ctrl'} + K)`"
          :value="slotValue"
          :input-props="{ autocomplete: 'disabled' }"
          @input="handleInput"
          @focus="handleFocus"
          @blur="handleBlur"
          @click="displayDropDown = true"
        >
          <template #prefix>
            <n-icon :component="SearchRound" />
          </template>
        </n-input>
      </template>
    </n-auto-complete>

    <n-button
      v-if="searchHistory.length > 0 && queryString === ''"
      class="clear-history"
      text
      size="tiny"
      @click="clearHistory"
    >
      清空搜索历史
    </n-button>
  </div>
</template>

<style lang="less" scoped>
.search-bar {
  position: relative;
}

.clear-history {
  position: absolute;
  right: 8px;
  bottom: -18px;
  font-size: 11px;
  opacity: 0.5;
  z-index: 1;

  &:hover {
    opacity: 0.9;
  }
}
</style>

<style lang="less">
// 分组标题与特殊行在 n-auto-complete 的下拉里渲染,必须用非 scoped 样式
.n-auto-complete .search-group-title {
  padding: 8px 10px 4px;
  font-size: 11px;
  font-weight: 600;
  opacity: 0.45;
  letter-spacing: 0.4px;
  cursor: default;
}

.n-auto-complete .search-history-item,
.n-auto-complete .search-browse-all {
  display: flex;
  align-items: center;
  padding: 7px 10px;
  font-size: 13px;
  opacity: 0.8;
}

.n-auto-complete .search-history-item::before {
  content: '⟲';
  margin-right: 8px;
  opacity: 0.5;
}

.n-auto-complete .search-browse-all::before {
  content: '⊞';
  margin-right: 8px;
  opacity: 0.5;
}

.n-auto-complete .search-browse-all {
  border-top: 1px solid rgba(128, 128, 128, 0.18);
  margin-top: 4px;
  padding-top: 9px;
}
</style>
