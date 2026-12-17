import type { ReactNode } from 'react';

import type { ThemeMode } from '../../../theme/index.js';
import type { PopoverSize } from '../_shared/popoverShape.js';

/** Figma Popovers 1453:1038 · 箭头贴边的 12 个位置。 */
export type EgPopoversEdge =
  | 'top-leading'
  | 'top-center'
  | 'top-trailing'
  | 'leading-top'
  | 'leading-middle'
  | 'leading-bottom'
  | 'trailing-top'
  | 'trailing-middle'
  | 'trailing-bottom'
  | 'bottom-leading'
  | 'bottom-center'
  | 'bottom-trailing';

export type EgPopoversProps = {
  mode?: ThemeMode;
  /** 默认与 Figma 组件集一致：Leading (Top)。 */
  edge?: EgPopoversEdge;
  /** 内容插槽；与 `children` 等价，优先 `slot`。面板随内容自适应，箭头 / 圆角 / 材质由 EDS 统一绘制。 */
  slot?: ReactNode;
  children?: ReactNode;
  /** 面板最小尺寸；默认 `compact` 随内容增高增宽，`default` 用于说明 / 表单类内容。 */
  size?: PopoverSize;
  /** 内容内边距 `spacing-3`；列表 / 图片等自带内边距的内容传 `false`（内容按面板圆角裁切）。 */
  padded?: boolean;
  /** 面板最大宽度；长文案在此宽度内换行。缺省时受父容器约束。 */
  maxWidth?: number;
  testID?: string;
};