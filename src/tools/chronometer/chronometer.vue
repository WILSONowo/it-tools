<template>
  <div style="max-width: 480px; margin: 0 auto">
    <n-card>
      <div class="duration">{{ formatMs(counter) }}</div>
      <div class="hint">空格键 {{ isRunning ? '停止' : '开始' }} · R 重置 · L 计次</div>
    </n-card>

    <n-space justify="center" style="margin-top: var(--app-space-4)">
      <n-button v-if="!isRunning" type="primary" aria-label="开始计时" @click="resume">开始</n-button>
      <n-button v-else type="primary" aria-label="停止计时" @click="pause">停止</n-button>
      <n-button secondary :disabled="counter === 0" aria-label="计次" @click="recordLap">计次</n-button>
      <n-button secondary :disabled="counter === 0 && laps.length === 0" aria-label="重置计时" @click="reset">
        重置
      </n-button>
    </n-space>

    <n-card v-if="laps.length > 0" size="small" style="margin-top: var(--app-space-4)">
      <n-table size="small">
        <thead>
          <tr>
            <th style="width: 72px">#</th>
            <th>分段</th>
            <th>总计</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(lap, index) in laps" :key="index">
            <td>{{ index + 1 }}</td>
            <td class="mono">{{ formatMs(lap.split) }}</td>
            <td class="mono">{{ formatMs(lap.total) }}</td>
          </tr>
        </tbody>
      </n-table>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { useRafFn } from '@vueuse/core';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { formatMs } from './chronometer.service';

const isRunning = ref(false);
const counter = ref(0);
const laps = ref<{ total: number; split: number }[]>([]);

let previousRafDate = Date.now();
const { pause: pauseRaf, resume: resumeRaf } = useRafFn(
  () => {
    const deltaMs = Date.now() - previousRafDate;
    previousRafDate = Date.now();
    counter.value += deltaMs;
  },
  { immediate: false },
);

function resume() {
  previousRafDate = Date.now();
  resumeRaf();
  isRunning.value = true;
}

function pause() {
  pauseRaf();
  isRunning.value = false;
}

function toggle() {
  if (isRunning.value) {
    pause();
  } else {
    resume();
  }
}

function recordLap() {
  if (counter.value === 0) return;
  const previousTotal = laps.value.length > 0 ? laps.value[laps.value.length - 1].total : 0;
  laps.value.push({ total: counter.value, split: counter.value - previousTotal });
}

function reset() {
  pauseRaf();
  isRunning.value = false;
  counter.value = 0;
  laps.value = [];
}

function isTypingTarget(target: EventTarget | null) {
  const element = target as HTMLElement | null;
  return !!element?.closest('input, textarea, [contenteditable="true"]');
}

function onKeydown(event: KeyboardEvent) {
  if (event.repeat || isTypingTarget(event.target)) return;
  // 用空格/字母做快捷键时排除 Ctrl/Meta 组合,避免和浏览器快捷键冲突
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  if (event.code === 'Space') {
    if (event.target instanceof Element && event.target.closest('button, a[href], select, summary, [role="button"]'))
      return;
    event.preventDefault();
    toggle();
  } else if (event.key === 'r' || event.key === 'R') {
    reset();
  } else if (event.key === 'l' || event.key === 'L') {
    recordLap();
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<style lang="less" scoped>
.duration {
  text-align: center;
  font-size: 56px;
  font-family: var(--app-font-mono);
  margin: var(--app-space-3) 0 4px;
}

.hint {
  text-align: center;
  font-size: var(--app-font-size-xs);
  opacity: 0.5;
  margin-bottom: var(--app-space-3);
}
</style>
