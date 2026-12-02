<template>
  <n-tooltip trigger="hover">
    <template #trigger>
      <n-button
        size="large"
        circle
        quaternary
        tag="a"
        :href="repoUrl"
        rel="noopener"
        target="_blank"
        aria-label="项目源码仓库"
      >
        <n-icon size="25" :component="BrandGithub" />
      </n-button>
    </template>
    项目源码仓库
  </n-tooltip>

  <n-tooltip trigger="hover">
    <template #trigger>
      <n-button
        size="large"
        circle
        quaternary
        tag="a"
        href="https://www.neko-arc.top/"
        rel="noopener"
        target="_blank"
        aria-label="主页"
      >
        <n-icon size="25" :component="User" />
      </n-button>
    </template>
    主页
  </n-tooltip>

  <n-tooltip trigger="hover">
    <template #trigger>
      <n-button
        size="large"
        circle
        quaternary
        :aria-label="`主题:${themeLabel},点击切换`"
        @click="cycleThemePreference"
      >
        <n-icon size="25" :component="themeIcon" />
      </n-button>
    </template>
    主题:{{ themeLabel }}(点击切换)
  </n-tooltip>
</template>

<script setup lang="ts">
import { useStyleStore } from '@/stores/style.store';
import { BrandGithub, Devices, Moon, Sun, User } from '@vicons/tabler';
import { computed } from 'vue';
import { config } from '@/config';

const styleStore = useStyleStore();
const repoUrl = config.app.repoUrl;

const themeLabel = computed(() => styleStore.themePreferenceLabel);
const themeIcon = computed(() => {
  if (styleStore.themePreference === 'auto') return Devices;
  return styleStore.isDarkTheme ? Moon : Sun;
});

function cycleThemePreference() {
  styleStore.cycleThemePreference();
}
</script>

<style lang="less" scoped>
.n-button {
  &:not(:last-child) {
    margin-right: 5px;
  }
}
</style>
