import { I18nManager } from 'react-native';

import { EG_SPLIT_PAGE_CONTROL_RAIL_MIN_WIDTH } from '../split-page/egSplitPageLayout.js';
import type { EgSplitPageInsets, EgSplitPageRail } from '../split-page/egSplitPageLayout.js';

function snap(n: number): number {
  return Math.round(n);
}

/**
 * 单页横向侧边工具栏几何 — 与 `resolveEgSplitPageLayout` 中 `rail` 规则一致（宽 > 高）。
 */
export function resolveEgPageSideToolbarRail(
  containerWidth: number,
  containerHeight: number,
  chromeInsets: EgSplitPageInsets,
  isRTL: boolean = I18nManager.isRTL,
): EgSplitPageRail | null {
  if (!(containerWidth > containerHeight)) {
    return null;
  }
  const leadingKey = isRTL ? 'right' : 'left';
  const trailingKey = isRTL ? 'left' : 'right';
  const side = chromeInsets[leadingKey] > chromeInsets[trailingKey] ? 'leading' : 'trailing';
  const edgeKey = side === 'leading' ? leadingKey : trailingKey;
  const railWidth = snap(Math.max(chromeInsets[edgeKey], EG_SPLIT_PAGE_CONTROL_RAIL_MIN_WIDTH));
  return {
    side,
    edge: edgeKey,
    width: railWidth,
    insets: { ...chromeInsets, [edgeKey]: 0 },
  };
}