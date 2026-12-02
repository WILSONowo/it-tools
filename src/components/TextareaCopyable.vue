<template>
  <div style="overflow-x: hidden; width: 100%">
    <n-card class="result-card">
      <n-scrollbar
        x-scrollable
        trigger="none"
        :style="height ? `min-height: ${height - 40 /* card padding */ + 10 /* negative margin compensation */}px` : ''"
      >
        <n-config-provider :hljs="hljs">
          <n-code :code="value" :language="language" :trim="false" data-test-id="area-content" />
        </n-config-provider>
      </n-scrollbar>
      <n-tooltip v-if="value" trigger="hover">
        <template #trigger>
          <div class="copy-button" :class="[copyPlacement]">
            <n-button circle secondary size="large" :aria-label="tooltipText" @click="onCopyClicked">
              <n-icon
                size="22"
                :component="statusIcon"
                :class="{ 'copy-ok': status === 'copied', 'copy-failed': status === 'failed' }"
              />
            </n-button>
          </div>
        </template>
        <span>{{ tooltipText }}</span>
      </n-tooltip>
    </n-card>
    <n-space v-if="copyPlacement === 'outside'" justify="center" mt-4>
      <n-button secondary @click="onCopyClicked">
        <n-icon size="16" :component="statusIcon" class="mr-1" />
        {{ status === 'copied' ? '已复制' : tooltipText }}
      </n-button>
    </n-space>
  </div>
</template>

<script setup lang="ts">
import { AlertTriangle, Check, Copy } from '@vicons/tabler';
import { useElementSize } from '@vueuse/core';
import hljs from 'highlight.js/lib/core';
import jsonHljs from 'highlight.js/lib/languages/json';
import sqlHljs from 'highlight.js/lib/languages/sql';
import xmlHljs from 'highlight.js/lib/languages/xml';
import yamlHljs from 'highlight.js/lib/languages/yaml';
import { useMessage } from 'naive-ui';
import { computed, toRefs } from 'vue';
import { useCopyFeedback } from '@/composable/copy';

hljs.registerLanguage('sql', sqlHljs);
hljs.registerLanguage('json', jsonHljs);
hljs.registerLanguage('html', xmlHljs);
hljs.registerLanguage('yaml', yamlHljs);

const props = withDefaults(
  defineProps<{
    value: string;
    followHeightOf?: HTMLElement | null;
    language?: string;
    copyPlacement?: 'top-right' | 'bottom-right' | 'outside' | 'none';
    copyMessage?: string;
  }>(),
  {
    followHeightOf: null,
    language: 'txt',
    copyPlacement: 'top-right',
    copyMessage: '复制到剪贴板',
  },
);
const { value, language, followHeightOf, copyPlacement, copyMessage } = toRefs(props);
// followHeightOf is a ref (from toRefs); useElementSize handles a null element.
const { height } = useElementSize(followHeightOf);

const message = useMessage();
const { status, copy } = useCopyFeedback();

const tooltipText = computed(() => {
  if (status.value === 'copied') return '已复制';
  if (status.value === 'failed') return '复制失败,请手动复制';
  return copyMessage.value;
});
const statusIcon = computed(() =>
  status.value === 'copied' ? Check : status.value === 'failed' ? AlertTriangle : Copy,
);

async function onCopyClicked() {
  const ok = await copy(value.value ?? '');
  // 触屏上 tooltip 不可见,用全局提示兜底
  if (ok) {
    message.success('已复制');
  } else {
    message.error('复制失败:浏览器不允许访问剪贴板,请手动选择文本复制');
  }
}
</script>

<style lang="less" scoped>
::v-deep(.n-scrollbar) {
  padding-bottom: 10px;
  margin-bottom: -10px;
}
.result-card {
  position: relative;
  .copy-button {
    position: absolute;
    opacity: 1;

    &.top-right {
      top: 10px;
      right: 10px;
    }

    &.bottom-right {
      bottom: 10px;
      right: 10px;
    }
    &.outside,
    &.none {
      display: none;
    }
  }
}

.copy-ok {
  color: #18a058;
}

.copy-failed {
  color: #d03050;
}
</style>
