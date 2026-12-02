<template>
  <div>
    <n-form-item :show-label="false">
      <n-input
        v-model:value="search"
        placeholder="搜索 HTTP 状态码、名称或说明..."
        size="large"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        clearable
        autofocus
        mb-10
      >
        <template #prefix>
          <n-icon :component="SearchRound" />
        </template>
      </n-input>
    </n-form-item>

    <n-text v-if="search" depth="3" style="display: block; margin-bottom: var(--app-space-3)">
      共 {{ matchCount }} 条结果
    </n-text>

    <n-empty v-if="matchCount === 0" description="没有匹配的状态码,试试 404 / timeout / 权限" style="margin: 40px 0">
      <template #extra>
        <n-button size="small" secondary @click="search = ''">清空搜索</n-button>
      </template>
    </n-empty>

    <div v-for="{ codes, category } of codesByCategoryFiltered" :key="category" mb-8>
      <n-h2> {{ category }} </n-h2>

      <n-space vertical :size="20">
        <n-card v-for="{ code, description, name, type } of codes" :key="code">
          <div class="code-row">
            <div class="code-main">
              <n-text strong text-lg> {{ code }} {{ name }} </n-text>
              <n-text depth="3" style="display: block">
                {{ description }} {{ type !== 'HTTP' ? `适用于 ${type}。` : '' }}
              </n-text>
            </div>
            <n-button
              size="tiny"
              secondary
              :aria-label="`复制状态码 ${code} 的说明`"
              @click="copyCode(code, name, description)"
            >
              复制
            </n-button>
          </div>
        </n-card>
      </n-space>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useFuzzySearch } from '@/composable/fuzzySearch';
import { COPY_FAILED_TEXT } from '@/composable/copy';
import { SearchRound } from '@vicons/material';
import { useMessage } from 'naive-ui';
import { copyToClipboard } from '@/utils/clipboard';
import { codesByCategories } from './http-status-codes.constants';

const search = ref('');
const message = useMessage();

const allCodes = codesByCategories.flatMap(({ codes }) => codes);

const { searchResult } = useFuzzySearch({
  search,
  data: codesByCategories.flatMap(({ codes, category }) => codes.map((code) => ({ ...code, category }))),
  options: {
    keys: [{ name: 'code', weight: 3 }, { name: 'name', weight: 2 }, 'description', 'category'],
  },
});

const codesByCategoryFiltered = computed(() => {
  if (!search.value) {
    return codesByCategories;
  }

  return [{ category: '搜索结果', codes: searchResult.value }];
});

const matchCount = computed(() => (search.value ? searchResult.value.length : allCodes.length));

async function copyCode(code: number, name: string, description: string) {
  const ok = await copyToClipboard(`${code} ${name} - ${description}`);
  if (ok) {
    message.success('状态码说明已复制');
  } else {
    message.error(COPY_FAILED_TEXT);
  }
}
</script>

<style lang="less" scoped>
.code-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--app-space-3);
}

.code-main {
  min-width: 0;
}
</style>
