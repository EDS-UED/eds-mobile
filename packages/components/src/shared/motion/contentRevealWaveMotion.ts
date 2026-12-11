import { Easing } from 'react-native-reanimated';

import { mobileTheme } from '../../theme/index.js';

/** 与 Menu 外壳一致 · 进度越过该值后内容逐行波浪显出（Page / Menu 共用）。 */
export const CONTENT_REVEAL_START = 0.35;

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

function clamp01(value: number) {
  'worklet';
  return Math.min(1, Math.max(0, value));
}

/**
 * 单行波浪参数 — 起始偏移 + 欠阻尼弹簧（淡入时长 / 逐行间隔两组共用 `menu-content-in*`）。
 * Menu：`offset-menu-content-y` · `spring.menu-content-wave`；Page：`offset-page-content-y` · `spring.page-content-wave`。
 */
function createContentRevealWave(offsetKey: string, springName: string) {
  const offsetY = mobileTheme.motion.offset[offsetKey];
  const spring = mobileTheme.motion.springByName[springName];
  if (offsetY == null || !spring) {
    throw new Error(`contentRevealWave: missing offset '${offsetKey}' or spring '${springName}'`);
  }
  const mass = spring.mass ?? 1;
  const omega = Math.sqrt(spring.stiffness / mass);
  const zeta = Math.min(1, spring.damping / (2 * Math.sqrt(spring.stiffness * mass)));
  const dampedOmega = omega * Math.sqrt(1 - zeta * zeta);
  const settleMs = (Math.log(100) / (zeta * omega)) * 1000;

  function displacement(t: number) {
    'worklet';
    if (t <= 0) {
      return 1;
    }
    const decay = Math.exp(-zeta * omega * t);
    if (dampedOmega < 1e-6) {
      return decay * (1 + omega * t);
    }
    return decay * (Math.cos(dampedOmega * t) + ((zeta * omega) / dampedOmega) * Math.sin(dampedOmega * t));
  }

  /** 逐行时钟总时长（ms）。 */
  function totalMs(count: number) {
    return Math.max(0, count - 1) * contentStaggerMs + Math.max(contentOpacityMs, settleMs);
  }

  function rowStyle(elapsedMs: number, index: number, reduceMotion: boolean, disableWaveTranslate = false) {
    'worklet';
    if (reduceMotion) {
      return { opacity: 1, transform: [{ translateY: 0 }] };
    }
    const local = elapsedMs - index * contentStaggerMs;
    const opacity = contentOpacityEasing(clamp01(local / contentOpacityMs));
    const translateY = disableWaveTranslate ? 0 : offsetY * displacement(local / 1000);
    return { opacity, transform: [{ translateY }] };
  }

  return { totalMs, rowStyle };
}

const menuWave = createContentRevealWave('offset-menu-content-y', 'menu-content-wave');
const pageWave = createContentRevealWave('offset-page-content-y', 'page-content-wave');

/**
 * Page 内容波浪逐行延迟上限（行序号）— 错峰窗口不超过两个 `menu-content-in` 时长，
 * 长列表下方块与波前同批显出，避免入场后底部长时间空白。
 */
export const PAGE_CONTENT_REVEAL_STAGGER_CAP = Math.max(1, Math.ceil((contentOpacityMs * 2) / contentStaggerMs));

/** EgMenu 逐行时钟总时长（ms）。 */
export const menuContentRevealTotalMs = menuWave.totalMs;
/** EgMenu 逐行内容波浪 · `offset-menu-content-y` · `spring.menu-content-wave`。 */
export const menuContentRowStyle = menuWave.rowStyle;

/** EgPage 逐行时钟总时长（ms）。 */
export const pageContentRevealTotalMs = pageWave.totalMs;
/** EgPage 逐行内容波浪 · `offset-page-content-y` · `spring.page-content-wave`（幅度更小、过冲更柔）。 */
export const pageContentRowStyle = pageWave.rowStyle;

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
