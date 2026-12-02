<template>
  <div v-for="group in toolsByCategory" :key="group.name" class="menu-group">
    <button
      type="button"
      class="category-name"
      :aria-expanded="expanded === group.name"
      @click="expanded = expanded === group.name ? null : group.name"
    >
      <n-icon :component="ChevronRight" class="chevron" />
      <span>{{ group.name }}</span>
      <span class="group-count">{{ group.components.length }}</span>
    </button>
    <div v-if="expanded === group.name" class="category-links">
      <router-link v-for="tool in group.components" :key="tool.path" :to="tool.path">
        {{ tool.name }}
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useThemeVars } from 'naive-ui';
import { ChevronRight } from '@vicons/tabler';
import { toolsWithCategory, toolsByCategory as categories } from '@/tools';
import type { ToolCategory } from '@/tools/tools.types';

defineProps<{ toolsByCategory: ToolCategory[] }>();
const route = useRoute();
const theme = useThemeVars();
const expanded = ref<string | null>(null);
const routeCategory = computed(() => {
  if (route.meta.isTool) return toolsWithCategory.find((tool) => tool.path === route.path)?.category;
  if (route.path === '/') return categories.find((group) => group.name === route.query.category)?.name;
  return undefined;
});

watch(
  [() => route.path, routeCategory],
  async () => {
    expanded.value = routeCategory.value ?? null;
    await nextTick();
    const link = document.querySelector<HTMLElement>('.category-links [aria-current="page"]');
    const scroller = link?.closest('.n-scrollbar-container, .n-layout-scroll-container');
    if (!link || !scroller) return;
    const bounds = scroller.getBoundingClientRect();
    const row = link.getBoundingClientRect();
    if (row.bottom > bounds.bottom || row.top < bounds.top)
      scroller.scrollTop += row.top - bounds.top - bounds.height / 2;
  },
  { immediate: true },
);
</script>

<style scoped>
.category-name,
.category-links a {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  min-height: 44px;
  width: 100%;
  text-align: left;
  text-decoration: none;
  color: inherit;
}
.category-name {
  font: inherit;
  font-weight: 600;
  gap: 8px;
  padding: 0 14px;
  cursor: pointer;
  border: 0;
  background: transparent;
}
.group-count {
  margin-left: auto;
  color: v-bind('theme.textColor2');
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.category-name[aria-expanded='true'] .chevron {
  transform: rotate(90deg);
}
.category-links {
  margin: 0 8px 8px 20px;
  border-left: 1px solid var(--app-border);
}
.category-links a {
  padding: 6px 12px;
  line-height: 1.4;
}
.category-name:hover,
.category-links a:hover {
  background: var(--app-surface);
}
.category-links a[aria-current='page'] {
  background: var(--app-surface);
  color: v-bind('theme.primaryColor');
  font-weight: 600;
  box-shadow: inset 3px 0 currentColor;
}
</style>
