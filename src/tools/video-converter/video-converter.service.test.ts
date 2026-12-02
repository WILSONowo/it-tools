import { describe, expect, it } from 'vitest';
import { buildVideoArgs, crfFor, scaleFilterFor } from './video-converter.service';

describe('video converter arguments', () => {
  it('keeps the original resolution when no scaling is requested', () => {
    expect(scaleFilterFor('original')).toBeNull();
    expect(
      buildVideoArgs({
        outExt: 'mp4',
        codec: 'libx264',
        preset: 'medium',
        quality: 'balanced',
        resolution: 'original',
      }),
    ).not.toContain('-vf');
  });

  it('scales to the requested height and keeps the aspect ratio', () => {
    expect(scaleFilterFor('720')).toBe('scale=-2:720');
    const args = buildVideoArgs({
      outExt: 'mp4',
      codec: 'libx264',
      preset: 'medium',
      quality: 'balanced',
      resolution: '720',
    });
    const index = args.indexOf('-vf');
    expect(index).toBeGreaterThanOrEqual(0);
    expect(args[index + 1]).toBe('scale=-2:720');
  });

  it('maps quality presets to H.264 CRF values', () => {
    expect(crfFor('high', 'libx264')).toBe(20);
    expect(crfFor('balanced', 'libx264')).toBe(23);
    expect(crfFor('small', 'libx264')).toBe(28);
    // H.265 同一画质用更高 CRF
    expect(crfFor('balanced', 'libx265')).toBe(28);
    expect(crfFor('balanced', 'libvpx-vp9')).toBe(30);
  });

  it('uses x264-style preset and crf for H.264', () => {
    const args = buildVideoArgs({
      outExt: 'mp4',
      codec: 'libx264',
      preset: 'slow',
      quality: 'high',
      resolution: 'original',
    });
    expect(args).toContain('-preset');
    expect(args[args.indexOf('-preset') + 1]).toBe('slow');
    expect(args[args.indexOf('-crf') + 1]).toBe('20');
    expect(args).not.toContain('-deadline');
  });

  it('uses deadline and cpu-used instead of preset for VP9', () => {
    const args = buildVideoArgs({
      outExt: 'webm',
      codec: 'libvpx-vp9',
      preset: 'slow',
      quality: 'balanced',
      resolution: 'original',
    });
    expect(args).not.toContain('-preset');
    expect(args[args.indexOf('-deadline') + 1]).toBe('good');
    expect(args[args.indexOf('-cpu-used') + 1]).toBe('2');
    expect(args[args.indexOf('-b:v') + 1]).toBe('0');
  });

  it('picks the audio codec for the container', () => {
    const webm = buildVideoArgs({
      outExt: 'webm',
      codec: 'libvpx-vp9',
      preset: 'medium',
      quality: 'balanced',
      resolution: 'original',
    });
    expect(webm[webm.indexOf('-c:a') + 1]).toBe('libopus');

    const mpg = buildVideoArgs({
      outExt: 'mpg',
      codec: 'libx264',
      preset: 'medium',
      quality: 'balanced',
      resolution: 'original',
    });
    expect(mpg[mpg.indexOf('-c:a') + 1]).toBe('mp2');

    const mp4 = buildVideoArgs({
      outExt: 'mp4',
      codec: 'libx264',
      preset: 'medium',
      quality: 'balanced',
      resolution: 'original',
    });
    expect(mp4[mp4.indexOf('-c:a') + 1]).toBe('aac');
  });

  it('enables faststart only for mp4 and mov', () => {
    const mp4 = buildVideoArgs({
      outExt: 'mp4',
      codec: 'libx264',
      preset: 'medium',
      quality: 'balanced',
      resolution: 'original',
    });
    expect(mp4).toContain('-movflags');

    const mkv = buildVideoArgs({
      outExt: 'mkv',
      codec: 'libx264',
      preset: 'medium',
      quality: 'balanced',
      resolution: 'original',
    });
    expect(mkv).not.toContain('-movflags');
  });

  it('falls back to a balanced CRF for unknown quality values', () => {
    expect(crfFor('unknown' as never, 'libx264')).toBe(23);
  });
});
