<template>
  <n-card title="Punycode / IDN 域名转换">
    <n-form label-placement="top">
      <n-form-item label="域名" label-placement="top">
        <n-input v-model:value="input" placeholder="例子: 例子.测试 或 xn--fsqu00a.xn--0zwm56d" spellcheck="false" />
      </n-form-item>
      <n-space justify="center" style="margin: var(--app-space-4) 0 0">
        <example-button @fill="input = EXAMPLE_DOMAIN" />
        <n-button secondary @click="input = EXAMPLE_PUNYCODE">填入 Punycode</n-button>
        <n-button type="primary" @click="toPunycode">→ Punycode (xn--)</n-button>
        <n-button type="primary" @click="toUnicode">→ Unicode</n-button>
      </n-space>
    </n-form>
    <n-form-item label="结果" label-placement="top" style="margin: var(--app-space-4) 0 0">
      <n-input
        :value="output"
        type="textarea"
        readonly
        :autosize="{ minRows: 4 }"
        spellcheck="false"
        style="font-family: var(--app-font-mono); font-size: var(--app-font-size-base)"
      />
    </n-form-item>
    <n-text v-if="error" depth="3" type="error" style="display: block; margin-top: var(--app-space-2)">{{
      error
    }}</n-text>

    <n-space justify="center" style="margin-top: var(--app-space-3)">
      <n-button secondary :disabled="!output" @click="copy">复制结果</n-button>
    </n-space>
  </n-card>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useCopy } from '@/composable/copy';
import ExampleButton from '@/components/ExampleButton.vue';
import { convertPunycode } from './punycode-converter.service';

// 中文域名 + 带 emoji 的域名,便于看出 punycode 的编码效果
const EXAMPLE_DOMAIN = '例子.测试';
const EXAMPLE_PUNYCODE = 'xn--fsqu00a.xn--0zwm56d';

const input = ref(EXAMPLE_DOMAIN);
const output = ref('');
const error = ref('');

function toPunycode() {
  try {
    output.value = convertPunycode(input.value, 'ascii');
    error.value = '';
  } catch (e) {
    output.value = '';
    error.value = (e as Error).message;
  }
}

function toUnicode() {
  try {
    output.value = convertPunycode(input.value, 'unicode');
    error.value = '';
  } catch (e) {
    output.value = '';
    error.value = (e as Error).message;
  }
}

const { copy } = useCopy({ source: output, text: '转换结果已复制到剪贴板' });

toPunycode();
</script>
