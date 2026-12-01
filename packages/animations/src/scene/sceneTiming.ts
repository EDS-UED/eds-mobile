/** Desktop eds-* / @keyframes 时序 — RN 1:1（ms）。 */
export const VERIFY_RING_DOT_COUNT = 48;
export const VERIFY_RING_DOT_STEP_DEG = 360 / VERIFY_RING_DOT_COUNT;
export const VERIFY_RING_DOT_SIZE = 3;
/** 外圈点阵容器直径（px）。 */
export const VERIFY_RING_DEFAULT_SIZE = 104;
/** 内圈背景圆直径（px）· 与点阵同心叠放。 */
export const VERIFY_RING_INNER_SIZE = 91;
/** 内圈 symbol 绘制边长（px）· Figma 硬编码。 */
export const VERIFY_RING_ICON_PX = 42;
export const VERIFY_RING_PULSE_MS = 1400;
/** Showcase 完整轮播 · 非「验证中」阶段停留（ms）。 */
export const VERIFY_RING_PREVIEW_PHASE_MS = 1400;
/** 「验证中」阶段停留（ms）· 验证流程 dwell。 */
export const VERIFY_RING_VERIFYING_DWELL_MS = 2500;
/** 追光错峰 · 一圈时长 ≈ {@link VERIFY_RING_PULSE_MS}。 */
export const VERIFY_RING_STAGGER_MS = VERIFY_RING_PULSE_MS / VERIFY_RING_DOT_COUNT;
export const VERIFY_RING_DOT_IDLE_OPACITY = 0.48;

export const DONE_TICK_DRAW_MS = 780;
export const DONE_TICK_SIZE = 30;
export const DONE_TICK_VIEWBOX = 48;
export const DONE_TICK_PATH =
  'M 3.776 17.762 L 19.7 33.628 L 40.906 12.437';

/** Desktop `pathLength="100"` · RN 无该属性，dash 按几何长度 / 100 缩放。 */
export const DONE_TICK_PATH_GEOM_LENGTH = (() => {
  const seg1 = Math.hypot(19.7 - 3.776, 33.628 - 17.762);
  const seg2 = Math.hypot(40.906 - 19.7, 12.437 - 33.628);
  return seg1 + seg2;
})();

export const DONE_TICK_DASH_NORM = 100;

export const MOTION_PROCESSING_DEFAULT_SIZE = 26;
export const MOTION_PROCESSING_STROKE = 2;
export const MOTION_PROCESSING_LONG_ROTATE_MS = 1200;
export const MOTION_PROCESSING_SHORT_ROTATE_MS = 20_000;
export const MOTION_PROCESSING_SHORT_INITIAL_DEG = 45;

export const RIPPLE_PULSE_DEFAULT_SIZE = 80;
export const RIPPLE_PULSE_STROKE = 0.5;
export const RIPPLE_PULSE_DURATION_MS = 1500;
export const RIPPLE_PULSE_STAGGER_MS = 500;
export const RIPPLE_PULSE_START_SCALE = 0.1;
export const RIPPLE_PULSE_END_SCALE = 1.2;

export const ODOMETER_DIGIT_DURATION_MS = 2000;
export const ODOMETER_DIGIT_STAGGER_MS = 56;
export const ODOMETER_ROLL_EXTRA_DIGITS = 10;