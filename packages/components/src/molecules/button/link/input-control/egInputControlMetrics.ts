import { inputHeight } from '../../../../shared/controlMetrics.js';
import { mobileTheme } from '../../../../theme/index.js';
import {
  EG_SEARCH_MARGIN_BOTTOM,
  EG_SEARCH_MARGIN_RIGHT,
  EG_SEARCH_MARGIN_TOP,
} from '../../../input/search/egSearchMetrics.js';

const spacing = mobileTheme.spacing;

/**
 * 条体参考高度 · `input-md`（48px）· 与 {@link EgSearch} 同档语义。
 * {@link EgInputControl} 实际高度由 `EgSymbolAction` `md` + {@link EG_INPUT_CONTROL_ROW_PADDING} 自适应（iOS 26+ 原生玻璃同轨）。
 */
export const EG_INPUT_CONTROL_BAR_HEIGHT = inputHeight('md');

/** 图标 · `symbol-md`（22px）。 */
export const EG_INPUT_CONTROL_ICON_SIZE = spacing['symbol-md'] as number;

/** 圆钮命中 · 与 Search 关闭胶囊 `capsule-md`。 */
export const EG_INPUT_CONTROL_ICON_HIT_SIZE = spacing['capsule-md'] as number;

/** 条内边距 · 四向 `spacing-1`（4px）。 */
export const EG_INPUT_CONTROL_ROW_PADDING = spacing['spacing-1'] as number;

/** 条内主 flex · 中与 trailing 间距（0）。 */
export const EG_INPUT_CONTROL_ROW_GAP = 0;

/**
 * 左侧上下箭头组间距 · Figma -8px 叠压。
 * RN/Yoga 负 `gap` 会被夹为 0 → {@link EgInputControl} 用第二钮 `marginStart` 实现。
 */
export const EG_INPUT_CONTROL_NAV_GAP = -8;

/** 与 Search 默认外边距一致。 */
export const EG_INPUT_CONTROL_MARGIN_TOP = EG_SEARCH_MARGIN_TOP;
export const EG_INPUT_CONTROL_MARGIN_BOTTOM = EG_SEARCH_MARGIN_BOTTOM;
export const EG_INPUT_CONTROL_MARGIN_RIGHT = EG_SEARCH_MARGIN_RIGHT;

/** 聚焦贴键盘 · 左右 `spacing-3`（Search 演示）。 */
export const EG_INPUT_CONTROL_KEYBOARD_HORIZONTAL = spacing['spacing-3'] as number;

/** 条底距键盘顶 · `spacing-3`（12px）。 */
export const EG_INPUT_CONTROL_KEYBOARD_GAP = spacing['spacing-3'] as number;

export const EG_INPUT_CONTROL_RADIUS_FULL = spacing['radius-full'] as number;