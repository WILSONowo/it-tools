<template>
  <n-card>
    <!-- 上传 -->
    <n-upload :accept="accept" :show-file-list="false" :on-before-upload="job.onPick" style="width: 100%">
      <n-upload-dragger style="padding: 26px 0">
        <n-icon size="44" :depth="3" :component="UploadIcon" />
        <n-p style="margin: var(--app-space-2) 0 0">点击选择或将视频文件拖到此处</n-p>
        <n-text depth="3" style="font-size: var(--app-font-size-xs)"
          >支持 MP4 / WEBM / MKV / MOV / AVI / FLV / WMV / MPG / 3GP / TS</n-text
        >
      </n-upload-dragger>
    </n-upload>

    <template v-if="file">
      <n-text depth="2" style="display: block; margin: 14px 0 6px"
        >视频:{{ file.name }}({{ formatBytes(file.size) }})</n-text
      >
      <video :src="fileUrl" controls style="width: 100%; max-height: 320px" />
    </template>

    <n-grid v-if="file" cols="1 600:2 1100:3" x-gap="12" y-gap="8" style="margin-top: var(--app-space-4)">
      <n-gi>
        <n-form-item label="输出格式" label-placement="top" style="margin: 0">
          <n-select v-model:value="format" :options="formatOptions" />
        </n-form-item>
      </n-gi>
      <n-gi>
        <n-form-item label="视频编码" label-placement="top" style="margin: 0">
          <n-select v-model:value="vcodec" :options="codecOptions" />
        </n-form-item>
      </n-gi>
      <n-gi>
        <n-form-item label="分辨率" label-placement="top" style="margin: 0">
          <n-select v-model:value="resolution" :options="resolutionOptions" />
        </n-form-item>
      </n-gi>
      <n-gi>
        <n-form-item label="画质" label-placement="top" style="margin: 0">
          <n-select v-model:value="quality" :options="qualityOptions" />
        </n-form-item>
      </n-gi>
      <n-gi>
        <n-form-item label="转换速度" label-placement="top" style="margin: 0">
          <n-select v-model:value="preset" :options="presetOptions" />
        </n-form-item>
      </n-gi>
    </n-grid>

    <n-text
      v-if="file"
      depth="3"
      style="display: block; margin-top: var(--app-space-2); font-size: var(--app-font-size-xs)"
    >
      分辨率缩放会保持原始比例(取最近的偶数高度);「画质」对应编码器的 CRF 值,数值越小越清晰、体积越大。
    </n-text>

    <n-space justify="center" style="margin: var(--app-space-4) 0">
      <n-button type="primary" :loading="processing" :disabled="!file" @click="start">开始转换</n-button>
      <n-button v-if="processing" secondary type="warning" @click="job.cancel">取消</n-button>
      <n-button secondary @click="job.reset">清空</n-button>
    </n-space>

    <media-job-status
      :processing="processing"
      :status="status"
      :progress="progress"
      :text="statusText"
      :error="error"
    />

    <template v-if="output">
      <n-h3 style="margin: var(--app-space-4) 0 8px">转换结果({{ output.name }},{{ formatBytes(output.size) }})</n-h3>
      <video :src="output.url" controls style="width: 100%; max-height: 320px" />
      <n-space justify="center" style="margin-top: var(--app-space-3)">
        <n-button type="primary" secondary @click="job.download">下载</n-button>
        <n-button secondary @click="job.clearOutput">删除</n-button>
      </n-space>
    </template>
  </n-card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { Upload } from '@vicons/tabler';
import { formatBytes } from '@/utils/image-encode';
import { extOf, mimeOf } from '../_media/ffmpeg-loader';
import { outputFileName } from '../_media/media-utils';
import { useFfmpegJob } from '../_media/use-ffmpeg-job';
import MediaJobStatus from '../_media/media-job-status.vue';
import { buildVideoArgs, crfFor, type VideoQuality, type VideoResolution } from './video-converter.service';

const UploadIcon = Upload;
const EXTENSIONS = ['mp4', 'webm', 'mkv', 'mov', 'avi', 'flv', 'wmv', 'mpg', 'mpeg', '3gp', 'ts', 'm4v'];
const accept = EXTENSIONS.map((e) => `.${e}`).join(',');

const format = ref('mp4');
const vcodec = ref('libx264');
const preset = ref('veryfast');
const resolution = ref<VideoResolution>('original');
const quality = ref<VideoQuality>('balanced');

const job = useFfmpegJob({ extensions: EXTENSIONS, kind: '视频' });
const { file, fileUrl, processing, status, statusText, progress, error, output } = job;

const resolutionOptions = [
  { label: '保持原始分辨率', value: 'original' },
  { label: '1080p(高度 1080)', value: '1080' },
  { label: '720p(高度 720)', value: '720' },
  { label: '480p(高度 480)', value: '480' },
  { label: '360p(高度 360)', value: '360' },
];

const qualityOptions = computed(() => [
  { label: `高质量(CRF ${crfFor('high', vcodec.value)})`, value: 'high' },
  { label: `均衡(CRF ${crfFor('balanced', vcodec.value)})`, value: 'balanced' },
  { label: `小体积(CRF ${crfFor('small', vcodec.value)})`, value: 'small' },
]);

const formatOptions = [
  { label: 'MP4', value: 'mp4' },
  { label: 'WebM', value: 'webm' },
  { label: 'MKV', value: 'mkv' },
  { label: 'MOV', value: 'mov' },
  { label: 'AVI', value: 'avi' },
  { label: 'TS', value: 'ts' },
  { label: 'MPEG', value: 'mpg' },
  { label: '3GP', value: '3gp' },
];
const codecOptions = [
  { label: 'H.264', value: 'libx264' },
  { label: 'H.265 (HEVC)', value: 'libx265' },
  { label: 'VP9', value: 'libvpx-vp9' },
];
const presetOptions = [
  { label: '极速(体积大)', value: 'ultrafast' },
  { label: '快速', value: 'veryfast' },
  { label: '平衡', value: 'medium' },
  { label: '高质量(慢)', value: 'slow' },
];

function incompatibility(ext: string, codec: string): string {
  if (ext === 'webm' && codec !== 'libvpx-vp9') return 'WebM 仅支持 VP9 编码,请将视频编码改为 VP9';
  if (codec === 'libvpx-vp9' && !['webm', 'mkv', 'mp4'].includes(ext)) {
    return '所选编码与输出格式不兼容:VP9 建议输出 WebM/MKV/MP4';
  }
  return '';
}

function start() {
  if (!file.value) return;
  const outExt = format.value;
  const codec = vcodec.value;
  const speed = preset.value;
  const problem = incompatibility(outExt, codec);
  if (problem) {
    error.value = problem;
    return;
  }
  void job.run(
    async (ctx, input) => {
      const inExt = extOf(input.name) || 'mp4';
      const inName = await ctx.write(`input.${inExt}`, new Uint8Array(await input.arrayBuffer()));
      const outName = ctx.file(`output.${outExt}`);
      const args = [
        '-i',
        inName,
        ...buildVideoArgs({
          outExt,
          codec,
          preset: speed,
          quality: quality.value,
          resolution: resolution.value,
        }),
        '-y',
        outName,
      ];
      await ctx.exec(args);
      return { data: await ctx.read(outName), name: outputFileName(input.name, outExt), mime: mimeOf(outExt) };
    },
    { successText: '转换完成' },
  );
}
</script>
