import type { ReactNode } from 'react';
import type { ViewStyle } from 'react-native';

import type { ThemeMode } from '../../../../theme/index.js';

export type EgInputControlProps = {
  mode?: ThemeMode;
  /** 中间文案 · 仅用输入框 placeholder（非已输入内容）。 */
  valueText?: string;
  /** 展示中间 placeholder 文案。@default false */
  showValueText?: boolean;
  /** 展示上一项 / 下一项导航。 @default true */
  showNavigation?: boolean;
  previousDisabled?: boolean;
  nextDisabled?: boolean;
  doneDisabled?: boolean;
  onPressPrevious?: () => void;
  onPressNext?: () => void;
  onPressDone?: () => void;
  /** 右侧插槽；未传时渲染默认勾。 */
  trailing?: ReactNode;
  /** 是否展示右侧（默认勾或 `trailing`）。 @default true */
  showTrailing?: boolean;
  testID?: string;
  style?: ViewStyle;
  /** 贴键盘附加条 — 不套 Search 默认三向外边距。 */
  docked?: boolean;
  /** Showcase · blur 背衬采样（`EgGlass` `previewBackdrop`）。 */
  previewBackdrop?: ReactNode;
};