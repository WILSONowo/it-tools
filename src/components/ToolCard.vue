<template>
  <router-link :to="tool.path" class="tool-card-link">
    <n-card class="tool-card" :class="{ compact }" size="small" :content-style="contentStyle">
      <n-space v-if="!compact" justify="space-between" align="center">
        <n-icon class="icon" size="40" :component="tool.icon" />
        <n-space align="center">
          <n-tag
            v-if="tool.isNew"
            size="small"
            class="badge-new"
            round
            type="success"
            :bordered="false"
            :color="{ color: theme.primaryColor, textColor: theme.tagColor }"
            >新增</n-tag
          >

          <favorite-button :tool="tool" />
        </n-space>
      </n-space>

      <template v-else>
        <div class="compact-head">
          <n-icon class="icon" size="28" :component="tool.icon" />
          <favorite-button :tool="tool" />
        </div>
        <div class="compact-title">{{ tool.name }}</div>
      </template>

      <n-h3 v-if="!compact" class="title">
        <n-ellipsis>{{ tool.name }}</n-ellipsis>
      </n-h3>

      <div v-if="!compact" class="description">
        <n-ellipsis :line-clamp="2" :tooltip="false" style="min-height: 44.78px">
          {{ tool.description }}
          <br />&nbsp;
        </n-ellipsis>
      </div>

      <div v-else class="compact-description">
        <n-ellipsis :line-clamp="2" :tooltip="false">{{ tool.description }}</n-ellipsis>
      </div>
    </n-card>
  </router-link>
</template>

<script setup lang="ts">
import type { Tool } from '@/tools/tools.types';
import { useThemeVars } from 'naive-ui';
import { computed, toRefs } from 'vue';
import FavoriteButton from './FavoriteButton.vue';

const props = withDefaults(defineProps<{ tool: Tool & { category?: string }; compact?: boolean }>(), {
  compact: false,
});
const { tool, compact } = toRefs(props);
const theme = useThemeVars();

const contentStyle = computed(() => (compact.value ? 'padding: 12px' : undefined));
</script>

<style lang="less" scoped>
a.tool-card-link {
  text-decoration: none;
  display: block;
  height: 100%;
}

.tool-card {
  height: 100%;
  &:hover {
    border-color: var(--n-color-target);
  }

  .icon {
    opacity: 0.6;
    color: v-bind('theme.textColorBase');
  }

  .title {
    margin: 5px 0;
  }

  .description {
    opacity: 0.6;
    color: v-bind('theme.textColorBase');
    margin: 5px 0;
  }

  &.compact {
    .compact-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 4px;

      // 收藏按钮默认淡化,悬浮/聚焦到卡片时才明显
      :deep(.n-button) {
        opacity: 0.25;
        transition: opacity 0.15s ease;
      }
    }

    &:hover :deep(.n-button),
    &:focus-within :deep(.n-button) {
      opacity: 0.85;
    }

    .compact-title {
      margin-top: 6px;
      font-size: 14px;
      font-weight: 500;
      line-height: 1.35;
      color: v-bind('theme.textColor1');
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .compact-description {
      margin-top: 2px;
      font-size: 12px;
      line-height: 1.45;
      opacity: 0.55;
      color: v-bind('theme.textColorBase');
      min-height: 34px;
    }
  }
}

// 窄屏只保留图标 + 名称,让 108 个工具在手机上不至于要滚 9 屏
@media (max-width: 700px) {
  .tool-card.compact {
    .compact-description {
      display: none;
    }

    .compact-title {
      font-size: 13px;
      margin-top: 4px;
    }
  }
}
</style>
