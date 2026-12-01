import { Easing } from 'react-native-reanimated';

import { mobileTheme } from '../../theme/index.js';

/** 与 Menu 外壳一致 · 进度越过该值后内容逐行波浪显出（Page / Menu 共用 token）。 */
export const CONTENT_REVEAL_START = 0.35;

/** @deprecated 使用 {@link CONTENT_REVEAL_START} */
export const MENU_CONTENT_START = CONTENT_REVEAL_START;

function readContentTiming(iosKey: string) {
  const timing = mobileTheme.motion.timings[iosKey];
  if (!timing?.duration) {
    throw new Error(`contentRevealWave: missing mobileTheme.motion.timings['${iosKey}']`);
  }
  return timing;
}

function bezierFromCss(cubicBezier: string | undefined): [number, number, number, number] {
  const match = /cubic-bezier\(\s*([^)]+)\s*\)/.exec(cubicBezier ?? '');
  const parts = match?.[1]?.split(',').map((part) => Number.parseFloat(part.trim()));
  return parts && parts.length === 4 && parts.every((value) => Number.isFinite(value))
    ? (parts as [number, number, number, number])
    : [0, 0, 0.2, 1];
}

const contentOpacity = readContentTiming('ios-menu-content-in');
const contentStagger = readContentTiming('ios-menu-content-in-stagger');
const contentOpacityMs = contentOpacity.duration as number;
const contentStaggerMs = contentStagger.duration as number;
const contentOpacityEasing = Easing.bezierFn(...bezierFromCss(contentOpacity.easing as string));
const contentOffsetY = mobileTheme.motion.offset['offset-menu-content-y'] ?? 16;

const contentWave = mobileTheme.motion.springByName['menu-content-wave'];
const waveMass = contentWave?.mass ?? 1;
const waveStiffness = contentWave?.stiffness ?? 385;
const waveDamping = contentWave?.damping ?? 20;
const waveOmega = Math.sqrt(waveStiffness / waveMass);
const waveZeta = Math.min(1, waveDamping / (2 * Math.sqrt(waveStiffness * waveMass)));
const waveDampedOmega = waveOmega * Math.sqrt(1 - waveZeta * waveZeta);
const waveSettleMs = (Math.log(100) / (waveZeta * waveOmega)) * 1000;

function clamp01(value: number) {
  'worklet';
  return Math.min(1, Math.max(0, value));
}

function waveDisplacement(t: number) {
  'worklet';
  if (t <= 0) {
    return 1;
  }
  const decay = Math.exp(-waveZeta * waveOmega * t);
  if (waveDampedOmega < 1e-6) {
    return decay * (1 + waveOmega * t);
  }
  return (
    decay *
    (Math.cos(waveDampedOmega * t) +
      ((waveZeta * waveOmega) / waveDampedOmega) * Math.sin(waveDampedOmega * t))
  );
}

/** 逐行时钟总时长（ms）。 */
export function contentRevealTotalMs(count: number) {
  return Math.max(0, count - 1) * contentStaggerMs + Math.max(contentOpacityMs, waveSettleMs);
}

/** @deprecated {@link contentRevealTotalMs} */
export const menuContentRevealTotalMs = contentRevealTotalMs;

/**
 * 转场 progress 0→1 → 内容 `elapsedMs`（越过 {@link CONTENT_REVEAL_START} 后线性映射到 `totalMs`）。
 */
export function contentRevealElapsedFromProgress(progress: number, totalMs: number) {
  'worklet';
  const p = clamp01(progress);
  if (p < CONTENT_REVEAL_START) {
    return 0;
  }
  return ((p - CONTENT_REVEAL_START) / (1 - CONTENT_REVEAL_START)) * totalMs;
}

/**
 * 逐行内容波浪 · 与 EgMenu item 同 token（menu-content-in / wave / stagger）。
 */
export function contentRevealRowStyle(
  elapsedMs: number,
  index: number,
  reduceMotion: boolean,
  disableWaveTranslate = false,
) {
  'worklet';
  if (reduceMotion) {
    return { opacity: 1, transform: [{ translateY: 0 }] };
  }
  const local = elapsedMs - index * contentStaggerMs;
  const opacity = contentOpacityEasing(clamp01(local / contentOpacityMs));
  const waveTranslateY = disableWaveTranslate
    ? 0
    : contentOffsetY * waveDisplacement(local / 1000);
  return {
    opacity,
    transform: [{ translateY: waveTranslateY }],
  };
}

/** @deprecated {@link contentRevealRowStyle} */
export const menuContentRowStyle = contentRevealRowStyle;