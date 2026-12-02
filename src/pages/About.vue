<script setup lang="ts">
import { useHead } from '@vueuse/head';
import { config } from '@/config';
import { toolsByCategory } from '@/tools';

useHead({ title: '关于 - 在线工具箱' });

const repoUrl = config.app.repoUrl;
const totalTools = toolsByCategory.reduce((sum, { components }) => sum + components.length, 0);
</script>

<template>
  <article class="about-page">
    <n-h1>关于在线工具箱</n-h1>
    <n-p>收录 {{ toolsByCategory.length }} 类工具，共 {{ totalTools }} 个。文本与文件在浏览器中处理。</n-p>
    <n-p v-if="config.plausible.isTrackerEnabled">本站统计页面访问和搜索框使用次数。</n-p>

    <section>
      <n-h2>快捷键</n-h2>
      <dl class="shortcuts">
        <div>
          <dt><kbd>Ctrl</kbd> / <kbd>Cmd</kbd> + <kbd>K</kbd></dt>
          <dd>搜索工具</dd>
        </div>
        <div>
          <dt><kbd>Esc</kbd></dt>
          <dd>关闭搜索列表</dd>
        </div>
        <div>
          <dt><kbd>Tab</kbd></dt>
          <dd>移至下一项</dd>
        </div>
      </dl>
    </section>

    <section>
      <n-h2>开源与反馈</n-h2>
      <n-p>
        本站基于
        <a href="https://github.com/CorentinTh/it-tools" target="_blank" rel="noopener">IT-Tools</a>
        开发，采用 GPLv3 许可证。
      </n-p>
      <div class="project-links">
        <a :href="repoUrl" target="_blank" rel="noopener">项目源码</a>
        <a :href="`${repoUrl}/issues`" target="_blank" rel="noopener">问题反馈</a>
      </div>
    </section>
  </article>
</template>

<style scoped lang="less">
.about-page {
  max-width: 680px;
  margin: clamp(20px, 4vw, 40px) auto;
  container-type: inline-size;

  section {
    margin-top: 28px;
  }

  h1,
  h2,
  p {
    margin: 0 0 10px;
  }

  a {
    color: inherit;
    text-underline-offset: 3px;
  }
}

.shortcuts {
  margin: 0;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius);
  background: var(--app-surface);

  > div {
    display: grid;
    grid-template-columns: 10rem minmax(0, 1fr);
    align-items: center;
    gap: 8px 16px;
    padding: 12px 16px;
  }

  > div + div {
    border-top: 1px solid var(--app-border);
  }

  dt {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  dd {
    margin: 0;
  }

  kbd {
    padding: 2px 6px;
    border: 1px solid var(--app-border);
    border-radius: 4px;
    font: 13px/1.5 var(--app-font-mono);
  }
}

@container (max-width: 360px) {
  .shortcuts > div {
    grid-template-columns: 1fr;
  }
}

.project-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
}
</style>
