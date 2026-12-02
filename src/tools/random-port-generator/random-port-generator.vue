<template>
  <n-card title="随机端口生成器">
    <n-form label-placement="left" label-width="120">
      <n-form-item label="随机端口">
        <div class="port">{{ port }}</div>
      </n-form-item>
    </n-form>
    <n-space justify="center" style="margin-top: var(--app-space-1)">
      <n-button type="primary" @click="refreshPort">刷新</n-button>
      <n-button secondary :disabled="!port" @click="copy">复制</n-button>
    </n-space>
  </n-card>
</template>

<script setup lang="ts">
import { computedRefreshable } from '@/composable/computedRefreshable';
import { useCopy } from '@/composable/copy';
import { useThemeVars } from 'naive-ui';
import { generatePort } from './random-port-generator.model';

const [port, refreshPort] = computedRefreshable(() => String(generatePort()));
const themeVars = useThemeVars();

const { copy } = useCopy({ source: port, text: '端口已复制到剪贴板' });
</script>

<style lang="less" scoped>
.port {
  display: inline-block;
  font-family: var(--app-font-mono);
  font-size: 32px;
  line-height: 1.4;
  font-weight: 600;
  color: v-bind('themeVars.primaryColor');
  background: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  padding: var(--app-space-1) 20px;
}
</style>
