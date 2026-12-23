import { egPagePopScreenOptions } from '../page-pop/index.js';
import type { ThemeMode } from '../../theme/index.js';

export type EgVerifyScreenOptionsArgs = {
  navigation: { goBack: () => void };
  route: { key?: string; name?: string };
};

/**
 * React Navigation `screenOptions` 工厂 — Verify 全屏自下弹页。
 * 与 `egPagePopScreenOptions` 1:1（`motion-page-pop` · 全平台 RN JS 栈）；
 * Verify 页内自绘关闭栏，故 `stackHeader: 'none'`，栈 `safeAreaInsets` 清零（页内自算 safe）。
 */
export function egVerifyScreenOptions(mode: ThemeMode = 'light') {
  const pageFactory = egPagePopScreenOptions({
    dragDismiss: true,
    mode,
    stackHeader: 'none',
  });

  return (args: EgVerifyScreenOptionsArgs) => ({
    ...pageFactory({
      navigation: args.navigation,
    }),
    safeAreaInsets: { top: 0, right: 0, bottom: 0, left: 0 },
  });
}
