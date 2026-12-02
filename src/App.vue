<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, RouterView } from 'vue-router';
import { darkTheme, NGlobalStyle, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { darkThemeOverrides, lightThemeOverrides } from './themes';
import BaseLayout from './layouts/base.layout.vue';
import ToolLayout from './layouts/tool.layout.vue';
import { useStyleStore } from './stores/style.store';

const route = useRoute();
// BaseLayout (sidebar, search, footer) stays mounted across navigations; only the tool
// header/explain wrapper is toggled, so moving between home and tools doesn't rebuild the menu.
const isTool = computed(() => Boolean(route?.meta?.isTool));
const styleStore = useStyleStore();

const theme = computed(() => (styleStore.isDarkTheme ? darkTheme : null));
const themeOverrides = computed(() => (styleStore.isDarkTheme ? darkThemeOverrides : lightThemeOverrides));
</script>

<template>
  <n-config-provider :theme="theme" :theme-overrides="themeOverrides">
    <n-global-style />
    <n-message-provider placement="bottom">
      <n-notification-provider placement="bottom-right">
        <base-layout>
          <tool-layout v-if="isTool">
            <router-view />
          </tool-layout>
          <router-view v-else />
        </base-layout>
      </n-notification-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<style>
:root {
  /* 等宽字体统一出口:各工具原本混用 4 种写法 */
  --app-font-mono: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace;
  /* 结果区/预览区的表面色与描边,深浅色主题各自一套 */
  --app-surface: rgba(128, 128, 128, 0.08);
  --app-border: rgba(128, 128, 128, 0.25);
  --app-radius: 6px;
  /* 正文字号阶梯:工具组件里 12/13/14/15/16px 的硬编码统一走这里 */
  --app-font-size-xs: 12px;
  --app-font-size-sm: 13px;
  --app-font-size-base: 14px;
  --app-font-size-md: 15px;
  --app-font-size-lg: 16px;
  /* 间距阶梯:只收编 4px 网格上的取值,网格外的细调用原值 */
  --app-space-1: 4px;
  --app-space-2: 8px;
  --app-space-3: 12px;
  --app-space-4: 16px;
  --app-space-5: 20px;
  --app-space-6: 24px;
}

body {
  min-height: 100%;
  margin: 0;
  padding: 0;
}

html {
  height: 100%;
  margin: 0;
  padding: 0;
}

* {
  box-sizing: border-box;
}

/* 键盘焦点必须可见:naive-ui 的多数按钮没有 focus ring */
:focus-visible {
  outline: 2px solid var(--n-primary-color, #1ea54c);
  outline-offset: 2px;
  border-radius: 2px;
}

/* 鼠标点击不显示焦点框(仅 focus-visible 生效,这里兜底一些老浏览器) */
:focus:not(:focus-visible) {
  outline: none;
}

/* 统一的结果展示区:替代各工具里手写的一大段内联样式 */
.app-result-box {
  font-family: var(--app-font-mono);
  background-color: var(--app-surface);
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  padding: 12px 14px;
  white-space: pre-wrap;
  word-break: break-all;
  overflow-y: auto;
  line-height: 1.6;
}

.mono {
  font-family: var(--app-font-mono);
}

/* naive-ui 的输入框把字体设在内层元素上,外层加 .mono 需要一起覆盖 */
.mono .n-input__input-el,
.mono .n-input__textarea-el,
.mono input,
.mono textarea {
  font-family: var(--app-font-mono);
}

/* 只读输入框几乎都是"结果输出",统一等宽字体,便于逐字符核对 */
.tool-content textarea[readonly],
.tool-content input[readonly] {
  font-family: var(--app-font-mono);
}
</style>
