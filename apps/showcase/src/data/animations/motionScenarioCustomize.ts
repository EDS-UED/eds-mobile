import type { DocCustomizeControl } from '@/data/components';
import { SHOWCASE_MOTION_PRESS_INTENSITY_OPTIONS } from '@/data/components/showcaseSizeOptions';

export type MotionScenarioId =
  | 'press'
  | 'slide'
  | 'layout-content'
  | 'fade'
  | 'float'
  | 'deform'
  | 'amount-input'
  | 'offset'
  | 'menu'
  | 'sheets'
  | 'page'
  | 'page-pop'
  | 'page-shot';

export type MotionScenarioCustomizeState = {
  pressIntensity: 'xs' | 'sm' | 'md' | 'lg';
  pressScaleDirection: 'up' | 'down';
  /** 点按按住全向橡皮筋变形 · 默认关。 */
  pressDragStretch: boolean;
  slidePressScale: boolean;
  slideFollowDrag: boolean;
  pageHorizontal: boolean;
  pageHorizontalReverse: boolean;
  pageVertical: boolean;
  pageDragDismiss: boolean;
  /** motion-page-pop · 与 `page` 的 `pageDragDismiss` 独立。 */
  pagePopDragDismiss: boolean;
  /** motion-page 推入页内容波浪 · 默认关。 */
  pageContentWave: boolean;
  /** motion-page 弹簧 · 默认开。 */
  pageSpring: boolean;
  offsetHorizontal: boolean;
  offsetVertical: boolean;
  offsetTrigger: boolean;
  deformLength: boolean;
  deformShape: boolean;
  deformSwap: boolean;
  floatUp: boolean;
  floatDown: boolean;
  floatLeft: boolean;
  floatRight: boolean;
  floatCenter: boolean;
  /** motion-amount-input 宽度不足自动缩小字号 · 默认开。 */
  amountFitWidth: boolean;
  /** motion-amount-input 金额类型 · 加密货币（`0` 无单位 · 小数 8 位）/ 法币（`US$0` · 小数 2 位）· 默认加密货币。 */
  amountKind: 'crypto' | 'fiat';
};

export function defaultMotionScenarioCustomizeState(): MotionScenarioCustomizeState {
  return {
    pressIntensity: 'sm',
    pressScaleDirection: 'up',
    pressDragStretch: false,
    slidePressScale: true,
    slideFollowDrag: true,
    pageHorizontal: true,
    pageHorizontalReverse: false,
    pageVertical: false,
    pageDragDismiss: true,
    pagePopDragDismiss: false,
    pageContentWave: false,
    pageSpring: true,
    offsetHorizontal: true,
    offsetVertical: false,
    offsetTrigger: false,
    deformLength: true,
    deformShape: false,
    deformSwap: false,
    floatUp: true,
    floatDown: false,
    floatLeft: false,
    floatRight: false,
    floatCenter: false,
    amountFitWidth: true,
    amountKind: 'crypto',
  };
}

const OFFSET_MODE_KEYS = ['offsetHorizontal', 'offsetVertical', 'offsetTrigger'] as const;
type OffsetModeKey = (typeof OFFSET_MODE_KEYS)[number];

export function mergeOffsetMode(
  prev: MotionScenarioCustomizeState,
  next: Record<string, unknown>,
): Pick<MotionScenarioCustomizeState, OffsetModeKey> {
  const pick = (active: OffsetModeKey) =>
    Object.fromEntries(OFFSET_MODE_KEYS.map((key) => [key, key === active])) as Pick<
      MotionScenarioCustomizeState,
      OffsetModeKey
    >;
  const turnedOn = OFFSET_MODE_KEYS.find((key) => next[key] === true && !prev[key]);
  if (turnedOn) return pick(turnedOn);
  const turnedOff = OFFSET_MODE_KEYS.find((key) => next[key] === false && prev[key]);
  if (turnedOff) return pick('offsetHorizontal');
  return pick(OFFSET_MODE_KEYS.find((key) => prev[key]) ?? 'offsetHorizontal');
}

export type OffsetScenarioAxis = 'horizontal' | 'vertical' | 'trigger';

export function offsetAxisOf(state: MotionScenarioCustomizeState): OffsetScenarioAxis {
  if (state.offsetVertical) return 'vertical';
  if (state.offsetTrigger) return 'trigger';
  return 'horizontal';
}

const DEFORM_MODE_KEYS = ['deformLength', 'deformShape', 'deformSwap'] as const;
type DeformModeKey = (typeof DEFORM_MODE_KEYS)[number];

export function mergeDeformMode(
  prev: MotionScenarioCustomizeState,
  next: Record<string, unknown>,
): Pick<MotionScenarioCustomizeState, DeformModeKey> {
  const pick = (active: DeformModeKey) =>
    Object.fromEntries(DEFORM_MODE_KEYS.map((key) => [key, key === active])) as Pick<
      MotionScenarioCustomizeState,
      DeformModeKey
    >;
  const turnedOn = DEFORM_MODE_KEYS.find((key) => next[key] === true && !prev[key]);
  if (turnedOn) return pick(turnedOn);
  const turnedOff = DEFORM_MODE_KEYS.find((key) => next[key] === false && prev[key]);
  if (turnedOff) return pick('deformLength');
  return pick(DEFORM_MODE_KEYS.find((key) => prev[key]) ?? 'deformLength');
}

export type DeformScenarioKind = 'length' | 'shape' | 'swap';

export function deformKindOf(state: MotionScenarioCustomizeState): DeformScenarioKind {
  if (state.deformShape) return 'shape';
  if (state.deformSwap) return 'swap';
  return 'length';
}

const PAGE_DIRECTION_KEYS = ['pageHorizontal', 'pageHorizontalReverse', 'pageVertical'] as const;
type PageDirectionKey = (typeof PAGE_DIRECTION_KEYS)[number];

export function mergePageDirection(
  prev: MotionScenarioCustomizeState,
  next: Record<string, unknown>,
): Pick<MotionScenarioCustomizeState, PageDirectionKey> {
  const pick = (active: PageDirectionKey) =>
    Object.fromEntries(PAGE_DIRECTION_KEYS.map((key) => [key, key === active])) as Pick<
      MotionScenarioCustomizeState,
      PageDirectionKey
    >;
  const turnedOn = PAGE_DIRECTION_KEYS.find((key) => next[key] === true && !prev[key]);
  if (turnedOn) return pick(turnedOn);
  const turnedOff = PAGE_DIRECTION_KEYS.find((key) => next[key] === false && prev[key]);
  if (turnedOff) return pick('pageHorizontal');
  return pick(PAGE_DIRECTION_KEYS.find((key) => prev[key]) ?? 'pageHorizontal');
}

export function pageDirectionOf(
  state: MotionScenarioCustomizeState,
): 'horizontal' | 'horizontal-reverse' | 'vertical' {
  if (state.pageVertical) return 'vertical';
  return state.pageHorizontalReverse ? 'horizontal-reverse' : 'horizontal';
}

const FLOAT_DIRECTION_KEYS = ['floatUp', 'floatDown', 'floatLeft', 'floatRight', 'floatCenter'] as const;
type FloatDirectionKey = (typeof FLOAT_DIRECTION_KEYS)[number];

export function mergeFloatDirection(
  prev: MotionScenarioCustomizeState,
  next: Record<string, unknown>,
): Pick<MotionScenarioCustomizeState, FloatDirectionKey> {
  const pick = (active: FloatDirectionKey) =>
    Object.fromEntries(FLOAT_DIRECTION_KEYS.map((key) => [key, key === active])) as Pick<
      MotionScenarioCustomizeState,
      FloatDirectionKey
    >;
  const turnedOn = FLOAT_DIRECTION_KEYS.find((key) => next[key] === true && !prev[key]);
  if (turnedOn) return pick(turnedOn);
  const turnedOff = FLOAT_DIRECTION_KEYS.find((key) => next[key] === false && prev[key]);
  if (turnedOff) return pick('floatUp');
  return pick(FLOAT_DIRECTION_KEYS.find((key) => prev[key]) ?? 'floatUp');
}

export type FloatScenarioDirection = 'up' | 'down' | 'left' | 'right' | 'center';

export function floatDirectionOf(state: MotionScenarioCustomizeState): FloatScenarioDirection {
  if (state.floatCenter) return 'center';
  if (state.floatDown) return 'down';
  if (state.floatLeft) return 'left';
  if (state.floatRight) return 'right';
  return 'up';
}

export function motionScenarioCustomizeControls(scenario: MotionScenarioId): DocCustomizeControl[] {
  if (scenario === 'slide') {
    return [
      { kind: 'boolean', key: 'slidePressScale', label: '点按缩放', row: 0 },
      { kind: 'boolean', key: 'slideFollowDrag', label: '胶囊跟手', row: 0 },
    ];
  }

  if (scenario === 'page') {
    return [
      { kind: 'boolean', key: 'pageContentWave', label: '内容波浪', row: 0 },
      { kind: 'boolean', key: 'pageSpring', label: '弹簧', row: 0 },
    ];
  }

  if (scenario === 'page-pop') {
    return [{ kind: 'boolean', key: 'pagePopDragDismiss', label: '拖拽关闭', row: 0 }];
  }

  if (scenario === 'amount-input') {
    return [
      {
        kind: 'select',
        key: 'amountKind',
        label: '金额类型',
        options: [
          { label: '加密货币', value: 'crypto' },
          { label: '法币', value: 'fiat' },
        ],
      },
      { kind: 'boolean', key: 'amountFitWidth', label: '宽度不足自动缩小', row: 0 },
    ];
  }

  if (scenario === 'press') {
    return [
      {
        kind: 'select',
        key: 'pressIntensity',
        label: '点按强度',
        options: [...SHOWCASE_MOTION_PRESS_INTENSITY_OPTIONS],
      },
      {
        kind: 'select',
        key: 'pressScaleDirection',
        label: '缩放方向',
        options: [
          { label: '放大', value: 'up' },
          { label: '缩小', value: 'down' },
        ],
      },
      { kind: 'boolean', key: 'pressDragStretch', label: '橡皮筋', row: 0 },
    ];
  }

  if (scenario === 'deform') {
    return [
      { kind: 'heading', key: 'deformModeHeading', label: '形态' },
      {
        kind: 'boolean',
        key: 'deformLength',
        label: '尺寸',
        exclusiveKeys: ['deformShape', 'deformSwap'],
      },
      {
        kind: 'boolean',
        key: 'deformShape',
        label: '形状',
        exclusiveKeys: ['deformLength', 'deformSwap'],
      },
      {
        kind: 'boolean',
        key: 'deformSwap',
        label: '元素',
        exclusiveKeys: ['deformLength', 'deformShape'],
      },
    ];
  }

  if (scenario === 'float') {
    return [
      { kind: 'heading', key: 'floatDirectionHeading', label: '方向' },
      {
        kind: 'boolean',
        key: 'floatUp',
        label: '上',
        exclusiveKeys: ['floatDown', 'floatLeft', 'floatRight', 'floatCenter'],
      },
      {
        kind: 'boolean',
        key: 'floatDown',
        label: '下',
        exclusiveKeys: ['floatUp', 'floatLeft', 'floatRight', 'floatCenter'],
      },
      {
        kind: 'boolean',
        key: 'floatLeft',
        label: '左',
        exclusiveKeys: ['floatUp', 'floatDown', 'floatRight', 'floatCenter'],
      },
      {
        kind: 'boolean',
        key: 'floatRight',
        label: '右',
        exclusiveKeys: ['floatUp', 'floatDown', 'floatLeft', 'floatCenter'],
      },
      {
        kind: 'boolean',
        key: 'floatCenter',
        label: '中',
        exclusiveKeys: ['floatUp', 'floatDown', 'floatLeft', 'floatRight'],
      },
    ];
  }

  if (scenario === 'offset') {
    return [
      { kind: 'heading', key: 'offsetModeHeading', label: '位移' },
      {
        kind: 'boolean',
        key: 'offsetHorizontal',
        label: '左右',
        exclusiveKeys: ['offsetVertical', 'offsetTrigger'],
      },
      {
        kind: 'boolean',
        key: 'offsetVertical',
        label: '上下',
        exclusiveKeys: ['offsetHorizontal', 'offsetTrigger'],
      },
      {
        kind: 'boolean',
        key: 'offsetTrigger',
        label: '触发器',
        exclusiveKeys: ['offsetHorizontal', 'offsetVertical'],
      },
    ];
  }

  return [];
}