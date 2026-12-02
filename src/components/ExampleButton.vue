<template>
  <n-tooltip trigger="hover">
    <template #trigger>
      <n-button size="small" secondary :disabled="disabled" @click="emit('fill')">填入示例</n-button>
    </template>
    用一段示例数据填充输入框
  </n-tooltip>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ disabled?: boolean }>(), { disabled: false });

const emit = defineEmits<{ (e: 'fill'): void }>();
</script>

<style scoped>
.n-button {
  white-space: nowrap;
}
</style>
