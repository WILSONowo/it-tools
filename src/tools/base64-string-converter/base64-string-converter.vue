<template>
  <section class="codec" aria-label="Base64 转换区">
    <div class="controls">
      <n-radio-group v-model:value="direction" aria-label="转换方向">
        <n-radio-button value="encode">编码</n-radio-button>
        <n-radio-button value="decode">解码</n-radio-button>
      </n-radio-group>
      <n-checkbox v-model:checked="urlSafe">URL 安全模式</n-checkbox>
    </div>
    <div class="panes">
      <div class="pane">
        <label for="b64-source">{{ encoding ? '原文' : 'Base64 输入' }}</label>
        <n-input
          v-model:value="source"
          type="textarea"
          :input-props="{ id: 'b64-source' }"
          :rows="7"
          :placeholder="encoding ? '输入 UTF-8 文本' : '粘贴 Base64 字符串'"
          :status="invalid ? 'error' : undefined"
          spellcheck="false"
        />
        <p v-if="invalid" role="alert">格式无效。请检查字符和结尾的填充符；含 - 或 _ 的输入请使用 URL 安全模式。</p>
        <example-button @fill="source = encoding ? example : encodeBase64(example, { urlSafe })" />
      </div>
      <div class="pane">
        <label for="b64-result">{{ encoding ? 'Base64 结果' : '解码文本' }}</label>
        <n-input
          :value="result"
          type="textarea"
          readonly
          :input-props="{ id: 'b64-result' }"
          :rows="7"
          placeholder="转换结果"
          spellcheck="false"
        />
        <n-space>
          <n-button type="primary" :disabled="!result" @click="copy()">复制结果</n-button>
          <n-button secondary :disabled="!result" @click="reverse">{{
            encoding ? '用结果解码' : '用结果编码'
          }}</n-button>
        </n-space>
      </div>
    </div>
    <router-link to="/base64-file-converter">文件与 Base64 互转</router-link>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useCopy } from '@/composable/copy';
import ExampleButton from '@/components/ExampleButton.vue';
import { decodeBase64, encodeBase64 } from './base64-string-converter.service';

const example = '你好，世界 🌍';
const direction = ref<'encode' | 'decode'>('encode');
const encoding = computed(() => direction.value === 'encode');
const urlSafe = ref(false);
const drafts = ref({ encode: '', decode: '' });
const source = computed({
  get: () => drafts.value[direction.value],
  set: (value: string) => (drafts.value[direction.value] = value),
});
const conversion = computed(() => {
  try {
    const convert = encoding.value ? encodeBase64 : decodeBase64;
    return convert(source.value, { urlSafe: urlSafe.value });
  } catch {
    return null;
  }
});
const invalid = computed(() => conversion.value === null);
const result = computed(() => conversion.value ?? '');
const { copy } = useCopy({ source: result, text: '转换结果已复制' });

function reverse() {
  const value = result.value;
  direction.value = encoding.value ? 'decode' : 'encode';
  source.value = value;
}
</script>

<style scoped>
.codec {
  border: 1px solid var(--app-border);
  border-radius: 8px;
  overflow: hidden;
}
.controls,
.pane {
  padding: 16px;
}
.controls {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
  background: var(--app-surface);
}
.panes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
}
.pane {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}
.pane label {
  font-size: 16px;
  font-weight: 600;
}
.pane p {
  margin: 0;
}
.pane :deep(textarea) {
  font-family: var(--app-font-mono);
}
.codec > a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin: 0 16px;
  color: inherit;
  text-underline-offset: 3px;
}
</style>
