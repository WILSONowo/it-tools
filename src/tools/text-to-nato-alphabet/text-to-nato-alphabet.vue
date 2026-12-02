<template>
  <div>
    <n-form label-placement="top">
      <n-form-item label="要转换为北约音标字母的文本">
        <n-space :size="8" align="center" style="width: 100%">
          <n-input v-model:value="input" placeholder="在此输入文本..." clearable style="flex: 1" />
          <example-button @fill="input = EXAMPLE_TEXT" />
        </n-space>
      </n-form-item>

      <n-form-item v-if="natoText" label="文本对应的北约音标字母" style="margin-top: var(--app-space-4)">
        <n-input
          :value="natoText"
          type="textarea"
          readonly
          :autosize="{ minRows: 3, maxRows: 10 }"
          placeholder="转换结果将显示在此处..."
          spellcheck="false"
          style="font-family: var(--app-font-mono); font-size: var(--app-font-size-sm)"
        />
      </n-form-item>
      <n-empty v-else description="输入文本后自动转换为北约音标字母" style="padding: var(--app-space-4) 0" />

      <n-space v-if="natoText" justify="center" style="margin-top: var(--app-space-3)">
        <n-button type="primary" secondary autofocus @click="copy">复制北约音标字符串</n-button>
      </n-space>
    </n-form>
  </div>
</template>

<script setup lang="ts">
import { useCopy } from '@/composable/copy';
import { computed, ref } from 'vue';
import ExampleButton from '@/components/ExampleButton.vue';
import { textToNatoAlphabet } from './text-to-nato-alphabet.service';

// 含大小写、数字与标点,便于看出非字母字符的处理方式
const EXAMPLE_TEXT = 'SOS 123, ABC!';

const input = ref('');
const natoText = computed(() => textToNatoAlphabet({ text: input.value }));
const { copy } = useCopy({ source: natoText, text: '北约音标字符串已复制。' });
</script>

<style lang="less" scoped></style>
