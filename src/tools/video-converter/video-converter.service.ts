export type VideoQuality = 'high' | 'balanced' | 'small';
export type VideoResolution = 'original' | '1080' | '720' | '480' | '360';

export type VideoEncodeOptions = {
  outExt: string;
  codec: string;
  preset: string;
  quality: VideoQuality;
  resolution: VideoResolution;
};

/** CRF 越小越清晰、体积越大。H.265 在同一观感下比 H.264 高约 5。 */
const QUALITY_CRF: Record<VideoQuality, { h264: number; vp9: number }> = {
  high: { h264: 20, vp9: 26 },
  balanced: { h264: 23, vp9: 30 },
  small: { h264: 28, vp9: 34 },
};

/** VP9 没有 x264 式的 preset,用 deadline/cpu-used 控制速度。 */
const VP9_SPEED: Record<string, [string, string]> = {
  ultrafast: ['realtime', '8'],
  veryfast: ['realtime', '6'],
  medium: ['good', '4'],
  slow: ['good', '2'],
};

const AUDIO_CODECS: Record<string, string> = {
  webm: 'libopus',
  mpg: 'mp2',
};

export function crfFor(quality: VideoQuality, codec: string): number {
  const crf = QUALITY_CRF[quality] ?? QUALITY_CRF.balanced;
  if (codec === 'libvpx-vp9') return crf.vp9;
  if (codec === 'libx265') return crf.h264 + 5;
  return crf.h264;
}

export function scaleFilterFor(resolution: VideoResolution): string | null {
  return resolution === 'original' ? null : `scale=-2:${resolution}`;
}

/**
 * 组装 ffmpeg 参数(不含输入/输出文件名之外的编码选项)。
 * `-i input` 由调用方加在前面,输出文件名由调用方加在最后。
 */
export function buildVideoArgs({ outExt, codec, preset, quality, resolution }: VideoEncodeOptions): string[] {
  const args = ['-c:v', codec];

  const scale = scaleFilterFor(resolution);
  if (scale) {
    args.push('-vf', scale);
  }

  if (codec === 'libvpx-vp9') {
    const [deadline, cpuUsed] = VP9_SPEED[preset] ?? VP9_SPEED.veryfast;
    args.push('-b:v', '0', '-crf', String(crfFor(quality, codec)), '-deadline', deadline, '-cpu-used', cpuUsed);
  } else {
    args.push('-preset', preset, '-crf', String(crfFor(quality, codec)));
  }

  args.push('-c:a', AUDIO_CODECS[outExt] || 'aac');

  if (outExt === 'mp4' || outExt === 'mov') {
    args.push('-movflags', '+faststart');
  }

  return args;
}
