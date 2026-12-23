import { EgPage } from '../page/EgPage.js';
import type { EgPagePopProps } from './EgPagePop.types.js';

/**
 * Templates · 自下全屏弹页本体（motion-page-pop）。
 *
 * 页内滚动 / 边距 / 顶栏与 `EgPage` 同轨；栈须
 * `createEgPagePopNavigator()` + `screenOptions={egPagePopScreenOptions()}`（`dragDismiss` 默认关），
 * 动效 `EdsSemanticAnima('page-pop')`（独立 Recipe page-pop · 全平台 RN）。
 * RN 栈没有系统栏 scroll edge；默认关掉 `nativeScrollEdge`，避免返回获焦时 `setOptions` 卡住离场首帧。
 */
export function EgPagePop({ nativeScrollEdge = false, ...props }: EgPagePopProps) {
  return <EgPage nativeScrollEdge={nativeScrollEdge} {...props} />;
}
