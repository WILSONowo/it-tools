<template>
  <n-card>
    <n-form label-placement="top">
      <n-form-item label="待解码的 JWT" :feedback="validation.message" :validation-status="validation.status">
        <n-input
          v-model:value="rawJwt"
          type="textarea"
          :autosize="{ minRows: 4 }"
          placeholder="在此粘贴输入令牌..."
          spellcheck="false"
          style="font-family: var(--app-font-mono)"
        />
      </n-form-item>
    </n-form>

    <n-space justify="center" style="margin-bottom: var(--app-space-4)">
      <example-button @fill="rawJwt = EXAMPLE_JWT" />
      <n-button v-if="validation.isValid" secondary @click="copy">复制解析结果</n-button>
    </n-space>

    <n-table v-if="validation.isValid" :bordered="false">
      <tbody>
        <template v-for="section of sections" :key="section.key">
          <tr>
            <th colspan="2" class="table-header">{{ section.title }}</th>
          </tr>
          <tr v-for="{ claim, claimDescription, friendlyValue, value } in decodedJWT[section.key]" :key="claim + value">
            <td class="claims" style="width: 25%">
              <n-text strong>{{ claim }}</n-text>
              <template v-if="claimDescription">
                <div>
                  <n-text depth="3" style="font-size: var(--app-font-size-xs)">{{ claimDescription }}</n-text>
                </div>
              </template>
            </td>
            <td>
              <span style="font-family: var(--app-font-mono); word-break: break-all; white-space: pre-wrap">{{
                value
              }}</span>
              <template v-if="friendlyValue">
                <div>
                  <n-text depth="3" style="font-size: var(--app-font-size-xs)">{{ friendlyValue }}</n-text>
                </div>
              </template>
            </td>
          </tr>
        </template>
      </tbody>
    </n-table>
  </n-card>
</template>

<script setup lang="ts">
import { useValidation } from '@/composable/validation';
import { isNotThrowing } from '@/utils/boolean';
import { withDefaultOnError } from '@/utils/defaults';
import { computed, ref } from 'vue';
import ExampleButton from '@/components/ExampleButton.vue';
import { useCopy } from '@/composable/copy';
import { decodeJwt } from './jwt-parser.service';

// jwt.io 官方示例令牌(HS256,密钥 your-256-bit-secret),payload 含 sub/name/iat
const EXAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

const rawJwt = ref(EXAMPLE_JWT);

const decodedJWT = computed(() =>
  withDefaultOnError(() => decodeJwt({ jwt: rawJwt.value }), { header: [], payload: [] }),
);

const sections = [
  { key: 'header', title: '头部' },
  { key: 'payload', title: '载荷' },
] as const;

const validation = useValidation({
  source: rawJwt,
  rules: [
    {
      validator: (value) => value.length > 0 && isNotThrowing(() => decodeJwt({ jwt: rawJwt.value })),
      message: '无效的 JWT',
    },
  ],
});

const serialized = computed(() => JSON.stringify(decodedJWT.value, null, 2));

const { copy } = useCopy({ source: serialized, text: '解析结果已复制到剪贴板' });
</script>

<style lang="less" scoped>
.table-header {
  text-align: center;
}
</style>
