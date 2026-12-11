import { createContext, useContext } from 'react';
import { useWindowDimensions } from 'react-native';

/**
 * Expanded 断点（Material 3 window size class）— iPhone Duo 内屏横向 / 折叠屏展开横向 / 平板。
 * EgSplitPage 并排断点与侧边工具栏 TabBar 规则共用此值。
 */
export const EG_EXPANDED_MIN_WIDTH = 840;

/**
 * 侧边工具栏首个操作顶边 — iPhone Duo 横向时系统状态区（时间 · 信号）竖排于工具栏顶端，系统未暴露其尺寸；
 * 对齐系统 App（照片）实测 124 pt。
 */
export const EG_SIDE_TOOLBAR_ACTIONS_TOP = 124;
/** 侧边工具栏内容中线距屏幕边 — 与系统状态区 / 系统 Tab 同一竖线，对齐系统 App 实测 48 pt。 */
export const EG_SIDE_TOOLBAR_CENTER_FROM_EDGE = 48;

/** 窗口横向且达 Expanded — 系统 TabBar 竖排于侧边工具栏。 */
export function isEgSideToolbarWindow(width: number, height: number): boolean {
  return width > height && width >= EG_EXPANDED_MIN_WIDTH;
}

export function useEgSideToolbarWindow(): boolean {
  const { width, height } = useWindowDimensions();
  return isEgSideToolbarWindow(width, height);
}

/** 宿主（EgSplitPage）当前侧边工具栏 — 供全屏浮层（page-shot）让位并接管工具栏操作。 */
export type EgSideToolbarHost = {
  edge: 'left' | 'right';
  width: number;
  insets: { top: number; bottom: number };
  /** 浮层接管期间宿主隐藏自身工具栏操作（TabBar 保留）；返回释放函数。 */
  cover: () => () => void;
};

export const EgSideToolbarContext = createContext<EgSideToolbarHost | null>(null);

export function useEgSideToolbarHost(): EgSideToolbarHost | null {
  return useContext(EgSideToolbarContext);
}
