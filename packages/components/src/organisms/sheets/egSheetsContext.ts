import { createContext, useContext } from 'react';

import type { EgNavBarScrollOffset } from '../tab-bar/nav-bar/EgNavBar.types.js';
import type { EgSheetsDetent } from './EgSheets.types.js';

const noopScrollOffset: EgNavBarScrollOffset = { value: 0 };

export type EgSheetsContextValue = {
  /**
   * 内容「展开更多」· 自当前档（medium / adaptive …）以 EdsSemanticAnima('sheets') 弹簧过渡到 large；
   * `detents` 不含 large 时本次呈现内临时补上 large；已在 large 时无操作。
   */
  expand: () => void;
  /**
   * 当前档位 · 拖拽落位 / expand / 受控 `detent` 同步。
   * 插槽「展开更多」内容与 `detent === 'large'` 联动（上拉到 lg 即展开，离开 lg 即收起）。
   */
  detent: EgSheetsDetent;
  /** 位于 `EgSheets` 插槽内 · deform 几何与 Sheet 展开同弹簧。 */
  hosted: boolean;
  /** 内容区 `ScrollView` 纵向偏移（与顶栏 `scrollOffset` 同源）。 */
  contentScrollOffset: EgNavBarScrollOffset;
};

const noop = () => {};

export const EgSheetsContext = createContext<EgSheetsContextValue>({
  expand: noop,
  detent: 'medium',
  hosted: false,
  contentScrollOffset: noopScrollOffset,
});

/** 内容插槽内使用 · 在 `EgSheets` 之外调用时 `expand` 无操作、`detent` 为 `'medium'`。 */
export function useEgSheets(): EgSheetsContextValue {
  return useContext(EgSheetsContext);
}
