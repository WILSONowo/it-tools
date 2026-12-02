<template>
  <format-transformer
    input-label="输入 YAML"
    input-placeholder="在此粘贴输入 YAML..."
    output-label="由 YAML 转换的 JSON"
    output-language="json"
    :input-default="EXAMPLE_YAML"
    :input-validation-rules="rules"
    :transformer="transformer"
  />
</template>

<script setup lang="ts">
import type { UseValidationRule } from '@/composable/validation';
import { isNotThrowing } from '@/utils/boolean';
import { withDefaultOnError } from '@/utils/defaults';
import { parse as parseYaml } from 'yaml';

// 含嵌套、数组、多行字符串与注释,便于看出 YAML → JSON 的映射
const EXAMPLE_YAML = `# 在线工具箱配置示例
name: 在线工具箱
version: 2026.12
tools:
  - json
  - base64
  - regex
limits:
  maxInput: 1048576
  localOnly: true
description: >
  所有处理都在浏览器本地完成,
  不会上传输入内容。`;

const transformer = (value: string) =>
  withDefaultOnError(() => {
    const obj = parseYaml(value);
    return obj ? JSON.stringify(obj, null, 3) : '';
  }, '');

const rules: UseValidationRule<string>[] = [
  {
    validator: (value: string) => isNotThrowing(() => parseYaml(value)),
    message: '提供的 YAML 无效。',
  },
];
</script>

<style lang="less" scoped></style>
