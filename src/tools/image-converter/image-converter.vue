<template>
  <n-card>
    <n-alert type="info" :show-icon="false" style="margin-bottom: var(--app-space-4)">
      支持 JPG / PNG / GIF / BMP / WebP 输入,输出 JPG / PNG / WebP / BMP / ICO。浏览器本地转换,不上传。
    </n-alert>

    <n-upload
      multiple
      accept="image/jpeg,image/jpg,image/png,image/gif,image/bmp,image/webp"
      :show-file-list="false"
      :on-before-upload="onPick"
      style="width: 100%"
    >
      <n-upload-dragger style="padding: 30px 0">
        <n-icon size="46" :depth="3" :component="UploadIcon" />
        <n-p style="margin: 10px 0 0">将文件拖入此处或者点击按钮选择图片</n-p>
        <n-text depth="3" style="font-size: var(--app-font-size-xs)">无需上传文件,100% 安全,支持多个文件</n-text>
      </n-upload-dragger>
    </n-upload>

    <template v-if="queue.length > 0">
      <n-space :size="8" wrap style="margin: var(--app-space-3) 0">
        <n-tag v-for="(f, i) in queue" :key="f.name + i" closable :bordered="false" @close="queue.splice(i, 1)">
          {{ f.name }}
        </n-tag>
      </n-space>
    </template>

    <n-grid cols="1 700:3" x-gap="20" y-gap="16" style="margin-top: var(--app-space-4)">
      <n-gi>
        <n-form-item label="输出格式" label-placement="top" style="margin: 0">
          <n-select v-model:value="outFormat" :options="formatOptions" />
        </n-form-item>
      </n-gi>
      <n-gi>
        <n-form-item label="图片质量" label-placement="top" style="margin: 0">
          <div style="width: 100%">
            <n-slider
              v-model:value="quality"
              :min="1"
              :max="100"
              :step="1"
              :disabled="outFormat === 'png' || outFormat === 'bmp' || outFormat === 'ico'"
            />
            <div style="text-align: right">
              <n-text depth="3" style="font-size: var(--app-font-size-xs)">质量 {{ quality }}%</n-text>
            </div>
          </div>
        </n-form-item>
      </n-gi>
      <n-gi>
        <n-form-item label="ICO 尺寸" label-placement="top" style="margin: 0">
          <n-select v-model:value="icoSize" :options="icoSizeOptions" :disabled="outFormat !== 'ico'" />
        </n-form-item>
      </n-gi>
    </n-grid>

    <n-space justify="center" style="margin: 18px 0">
      <n-button type="primary" :loading="processing" :disabled="queue.length === 0" @click="start">开始转换</n-button>
      <n-button secondary :disabled="queue.length === 0" @click="queue = []">清空列表</n-button>
    </n-space>

    <template v-if="results.length > 0">
      <n-h3 style="margin: 0 0 8px">转换结果</n-h3>
      <n-table size="small">
        <thead>
          <tr>
            <th>文件名称</th>
            <th>大小</th>
            <th style="width: 150px">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in results" :key="row.name + i">
            <td style="word-break: break-all">{{ row.name }}</td>
            <td>{{ formatBytes(row.size) }}</td>
            <td>
              <n-button size="small" secondary @click="downloadOne(row)">下载</n-button>
            </td>
          </tr>
        </tbody>
      </n-table>
      <n-space justify="center" style="margin-top: 14px">
        <n-button secondary @click="downloadZip">全部下载(ZIP)</n-button>
      </n-space>
    </template>
  </n-card>
</template>

<script setup lang="ts">
import { get2dContext } from '@/utils/canvas';
import { onBeforeUnmount, ref } from 'vue';
import type { UploadFileInfo } from 'naive-ui';
import { useMessage } from 'naive-ui';
import { Upload } from '@vicons/tabler';
import { canvasToBmpBlob, canvasToIcoBlob } from '@/utils/image-encode';
import {
  canvasToBlob,
  coverCropRect,
  downloadAllZip,
  downloadBlob,
  extForMime,
  formatBytes,
  isSupportedImage,
  loadImage,
  replaceExtension,
} from '../_media/image-helpers';

const UploadIcon = Upload;
const message = useMessage();

type Row = { name: string; blob: Blob; size: number };

const queue = ref<File[]>([]);
const outFormat = ref('webp');
const quality = ref(90);
const icoSize = ref(256);
const processing = ref(false);
const results = ref<Row[]>([]);
let runId = 0;

const formatOptions = [
  { label: 'JPG', value: 'jpg' },
  { label: 'PNG', value: 'png' },
  { label: 'WebP', value: 'webp' },
  { label: 'BMP', value: 'bmp' },
  { label: 'ICO', value: 'ico' },
];
const icoSizeOptions = [16, 24, 32, 48, 64, 128, 256].map((s) => ({ label: `${s}×${s}`, value: s }));
const MIME: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

function onPick({ file }: { file: UploadFileInfo }) {
  if (!file?.file) return false;
  const f = file.file as File;
  if (!isSupportedImage(f)) {
    message.error('不支持的图片格式');
    return false;
  }
  queue.value.push(f);
  return false;
}

function drawToCanvas(img: HTMLImageElement, keepAlpha: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = get2dContext(canvas);
  ctx.imageSmoothingQuality = 'high';
  if (!keepAlpha) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);
  return canvas;
}

/** Square icon canvas, cover-cropped from the center. */
function drawIcoCanvas(img: HTMLImageElement, size: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = get2dContext(c);
  ctx.imageSmoothingQuality = 'high';
  const { sx, sy, sw, sh } = coverCropRect(img.naturalWidth, img.naturalHeight, size, size);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
  return c;
}

let fallbackWarned = false;

async function processFile(file: File): Promise<Row> {
  const img = await loadImage(file);
  const fmt = outFormat.value;

  if (fmt === 'ico') {
    const blob = await canvasToIcoBlob(drawIcoCanvas(img, icoSize.value));
    return { name: replaceExtension(file.name, 'ico'), blob, size: blob.size };
  }

  const canvas = drawToCanvas(img, fmt === 'png' || fmt === 'webp');
  if (fmt === 'bmp') {
    const blob = canvasToBmpBlob(canvas);
    return { name: replaceExtension(file.name, 'bmp'), blob, size: blob.size };
  }

  const wanted = MIME[fmt] ?? 'image/webp';
  const blob = await canvasToBlob(canvas, wanted, fmt === 'png' ? undefined : quality.value / 100);
  // 浏览器不支持目标编码(如部分 Safari 的 WebP)时会静默返回 PNG
  if (blob.type !== wanted && !fallbackWarned) {
    fallbackWarned = true;
    message.warning(`当前浏览器不支持编码为 ${fmt.toUpperCase()},已改为输出 ${extForMime(blob.type).toUpperCase()}`);
  }
  return { name: replaceExtension(file.name, extForMime(blob.type, fmt)), blob, size: blob.size };
}

async function start() {
  if (queue.value.length === 0) return;
  const id = ++runId;
  processing.value = true;
  results.value = [];
  fallbackWarned = false;
  try {
    for (const f of [...queue.value]) {
      try {
        const row = await processFile(f);
        if (id !== runId) return;
        results.value.push(row);
      } catch {
        if (id !== runId) return;
        message.error(`转换失败:${f.name}`);
      }
    }
    if (results.value.length > 0) message.success('转换完成');
  } finally {
    if (id === runId) processing.value = false;
  }
}

function downloadOne(row: Row) {
  downloadBlob(row.blob, row.name);
}

function downloadZip() {
  return downloadAllZip(results.value, 'converted-images.zip', 'converted');
}

onBeforeUnmount(() => {
  runId++;
});
</script>
