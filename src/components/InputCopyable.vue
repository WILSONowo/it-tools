<template>
  <n-input v-model:value="value">
    <template #suffix>
      <n-tooltip trigger="hover">
        <template #trigger>
          <n-button circle quaternary :aria-label="tooltipText" @click="onCopyClicked">
            <n-icon
              :component="statusIcon"
              :class="{ 'copy-ok': status === 'copied', 'copy-failed': status === 'failed' }"
            />
          </n-button>
        </template>
        {{ tooltipText }}
      </n-tooltip>
    </template>
  </n-input>
</template>

<script setup lang="ts">
import { useVModel } from '@vueuse/core';
import { AlertTriangle, Check, Copy } from '@vicons/tabler';
import { useMessage } from 'naive-ui';
import { computed } from 'vue';
import { useCopyFeedback } from '@/composable/copy';

const props = defineProps<{ value: string }>();
const emit = defineEmits(['update:value']);

const value = useVModel(props, 'value', emit);
const message = useMessage();
const { status, copy } = useCopyFeedback();

const tooltipText = computed(() => (status.value === 'failed' ? '复制失败,请手动复制' : '复制到剪贴板'));
const statusIcon = computed(() =>
  status.value === 'copied' ? Check : status.value === 'failed' ? AlertTriangle : Copy,
);

async function onCopyClicked() {
  const ok = await copy(value.value ?? '');
  // 提示条是触屏上唯一可靠的反馈(tooltip 需要 hover)
  if (ok) {
    message.success('已复制');
  } else {
    message.error('复制失败:浏览器不允许访问剪贴板,请手动选择文本复制');
  }
}
</script>

<style scoped>
::v-deep(.n-input-wrapper) {
  padding-right: 5px;
}
</style>
