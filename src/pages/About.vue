<script setup lang="ts">
import { config } from '@/config';
import { toolsByCategory } from '@/tools';
import { useHead } from '@vueuse/head';
import { computed } from 'vue';

useHead({ title: '关于 - 在线工具箱' });

const repoUrl = config.app.repoUrl;
const totalTools = toolsByCategory.reduce((sum, { components }) => sum + components.length, 0);
const categorySummary = computed(() =>
  toolsByCategory.map(({ name, components }) => `${name} ${components.length}`).join(' · '),
);
</script>

<template>
  <div class="about-page">
    <n-h1>关于</n-h1>

    <n-p>
      在线工具箱是一个开发者工具集合,目前共有 <strong>{{ totalTools }}</strong> 个工具,分为
      {{ toolsByCategory.length }} 个分类。
    </n-p>
    <n-p class="categories">{{ categorySummary }}</n-p>

    <n-h2>所有处理都在本地完成</n-h2>
    <n-p>
      本站是纯前端应用:输入的内容、上传的文件都由浏览器在本地计算,不会发送到服务器,也不需要注册登录。唯一的例外是页面访问统计(若部署时开启),它只记录页面浏览量。
    </n-p>

    <n-h2>快捷键</n-h2>
    <n-list>
      <n-list-item>
        <n-text code>Ctrl</n-text> / <n-text code>Cmd</n-text> + <n-text code>K</n-text>
        <span class="hint">聚焦搜索框,可搜索全部工具</span>
      </n-list-item>
      <n-list-item>
        <n-text code>Esc</n-text>
        <span class="hint">关闭搜索下拉</span>
      </n-list-item>
      <n-list-item>
        <n-text code>Tab</n-text>
        <span class="hint">键盘焦点依次经过顶部导航、工具内容;侧栏菜单较长,可用首个「跳到主要内容」跳过</span>
      </n-list-item>
    </n-list>

    <n-h2>开源与反馈</n-h2>
    <n-p>
      本项目基于
      <n-button text tag="a" :href="repoUrl" target="_blank" rel="noopener" type="primary">IT-Tools</n-button>
      (GNU GPLv3)定制,源码同样开源。发现 Bug 或想要新工具,欢迎在
      <n-button text tag="a" :href="`${repoUrl}/issues`" target="_blank" rel="noopener" type="primary">
        仓库 Issues
      </n-button>
      反馈。
    </n-p>

    <n-h2>技术栈</n-h2>
    <n-p>
      Vue 3 + TypeScript + naive-ui + UnoCSS,构建工具为 Vite;部分工具使用 ffmpeg.wasm、hash-wasm、node-forge
      等开源库,完整列表见仓库中的 package.json。
    </n-p>
  </div>
</template>

<style scoped lang="less">
.about-page {
  max-width: 680px;
  margin: 40px auto;
  box-sizing: border-box;

  .n-h2 {
    margin-bottom: 0;
  }

  .n-p {
    text-align: justify;
  }

  .categories {
    font-size: 13px;
    opacity: 0.7;
  }

  .hint {
    margin-left: 8px;
    font-size: 13px;
    opacity: 0.7;
  }
}

@media (max-width: 700px) {
  .about-page {
    margin: 12px auto;
  }
}
</style>
