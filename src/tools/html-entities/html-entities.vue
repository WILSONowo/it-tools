<template>
  <n-grid y-gap="16" cols="1 800:2" x-gap="16" style="width: 100%">
    <n-gi>
      <n-card title="转义 HTML 实体">
        <n-form-item label="输入字符串">
          <n-input
            v-model:value="escapeInput"
            type="textarea"
            placeholder="要转义的字符串"
            :autosize="{ minRows: 4 }"
          />
        </n-form-item>

        <n-form-item label="转义结果">
          <n-input
            type="textarea"
            readonly
            placeholder="转义后的字符串"
            :value="escapeOutput"
            :autosize="{ minRows: 4 }"
          />
        </n-form-item>

        <n-space justify="center">
          <example-button @fill="escapeInput = EXAMPLE_HTML" />
          <n-button secondary @click="copyEscaped">复制</n-button>
        </n-space>
      </n-card>
    </n-gi>
    <n-gi>
      <n-card title="反转义 HTML 实体">
        <n-form-item label="输入已转义字符串">
          <n-input
            v-model:value="unescapeInput"
            type="textarea"
            placeholder="要反转义的字符串"
            :autosize="{ minRows: 4 }"
          />
        </n-form-item>

        <n-form-item label="反转义结果">
          <n-input
            :value="unescapeOutput"
            type="textarea"
            readonly
            placeholder="反转义后的字符串"
            :autosize="{ minRows: 4 }"
          />
        </n-form-item>

        <n-space justify="center">
          <example-button @fill="unescapeInput = EXAMPLE_ESCAPED_HTML" />
          <n-button secondary @click="copyUnescaped">复制</n-button>
        </n-space>
      </n-card>
    </n-gi>
  </n-grid>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useCopy } from '@/composable/copy';
import ExampleButton from '@/components/ExampleButton.vue';
import { decodeHtmlEntities, escapeHtmlEntities } from './html-entities.service';

// 含 <>&"' 与中文,转义后一眼能看出替换结果
const EXAMPLE_HTML = '<a href="/search?q=a&b=1" title=\'查询\'>搜索 "工具" & 文档</a>';
// 修复了原默认值缺结尾分号导致的残缺示例
const EXAMPLE_ESCAPED_HTML = '&lt;a href=&quot;/search?q=a&amp;b=1&quot;&gt;搜索 &quot;工具&quot; &amp; 文档&lt;/a&gt;';

const escapeInput = ref(EXAMPLE_HTML);
const escapeOutput = computed(() => escapeHtmlEntities(escapeInput.value));
const { copy: copyEscaped } = useCopy({ source: escapeOutput });

const unescapeInput = ref('&lt;title&gt;IT Tool&lt;/title&gt;');
const unescapeOutput = computed(() => decodeHtmlEntities(unescapeInput.value));
const { copy: copyUnescaped } = useCopy({ source: unescapeOutput });
</script>
