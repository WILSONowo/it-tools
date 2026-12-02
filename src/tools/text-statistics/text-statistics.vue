<template>
  <n-card>
    <n-input v-model:value="text" type="textarea" placeholder="输入文本..." rows="6" />

    <n-space justify="space-between" align="center" style="margin: var(--app-space-3) 0 16px">
      <n-space :size="8">
        <example-button @fill="text = EXAMPLE_TEXT" />
        <n-button secondary :disabled="text === ''" @click="copyStats">复制统计</n-button>
      </n-space>
      <n-text v-if="text === ''" depth="3" style="font-size: var(--app-font-size-xs)">输入或粘贴文本后实时统计</n-text>
    </n-space>

    <n-space justify="space-around" class="stats-row">
      <n-statistic label="字符数" :value="text.length" />
      <n-statistic label="单词数" :value="text === '' ? 0 : text.split(/\s+/).filter(Boolean).length" />
      <n-statistic label="行数" :value="text === '' ? 0 : text.split(/\r\n|\r|\n/).length" />
      <n-statistic label="字节大小" :value="formatBytes(getStringSizeInBytes(text))" />
    </n-space>
  </n-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useCopy } from '@/composable/copy';
import { formatBytes } from '@/utils/convert';
import ExampleButton from '@/components/ExampleButton.vue';
import { getStringSizeInBytes } from './text-statistics.service';

// 含中英文、标点与换行,便于看出"字符/单词/字节"三者的差异
const EXAMPLE_TEXT = `在线工具箱 IT-Tools
共 108 个工具,全部在浏览器本地运行。
Hello world! 试试统计我这一行。`;

const text = ref('');

const wordCount = computed(() => (text.value === '' ? 0 : text.value.split(/\s+/).filter(Boolean).length));
const lineCount = computed(() => (text.value === '' ? 0 : text.value.split(/\r\n|\r|\n/).length));
const byteSize = computed(() => formatBytes(getStringSizeInBytes(text.value)));

const summary = computed(() =>
  [
    `字符数: ${text.value.length}`,
    `单词数: ${wordCount.value}`,
    `行数: ${lineCount.value}`,
    `字节大小: ${byteSize.value}`,
  ].join('\n'),
);

const { copy } = useCopy({ source: summary, text: '统计结果已复制到剪贴板' });

function copyStats() {
  void copy();
}
</script>

<style scoped lang="less">
.stats-row {
  :deep(.n-statistic) {
    min-width: 96px;
  }
}

@media (max-width: 700px) {
  .stats-row {
    flex-wrap: wrap;
    gap: var(--app-space-4) 12px;
    justify-content: flex-start;
  }
}
</style>
