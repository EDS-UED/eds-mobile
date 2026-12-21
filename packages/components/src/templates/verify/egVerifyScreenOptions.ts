import { EgEdsAnimaPage } from '../../shared/motion/EgEdsAnimaPage.js';
import { shouldUseEgPageNativeStack } from '../page/index.js';
import type { ThemeMode } from '../../theme/index.js';

export type EgVerifyScreenOptionsArgs = {
  navigation: { goBack: () => void };
  route: { key?: string; name?: string };
};

/**
 * React Navigation `screenOptions` 工厂 — Verify 全屏自下推入（`motion-page` vertical）。
 * 与 Showcase `verify-demo` 栈配置对齐：`stackHeader: 'none'` · 栈 `safeAreaInsets` 清零（页内自算 safe）。
 */
export function egVerifyScreenOptions(mode: ThemeMode = 'light') {
  const nativePage = shouldUseEgPageNativeStack();
  const pageFactory = EgEdsAnimaPage({
    direction: 'vertical',
    dragDismiss: true,
    mode,
    jsStack: !nativePage,
    stackHeader: 'none',
  });

  return (args: EgVerifyScreenOptionsArgs) => ({
    ...pageFactory({
      navigation: args.navigation,
      route: { key: args.route.key ?? args.route.name ?? 'verify' },
    }),
    safeAreaInsets: { top: 0, right: 0, bottom: 0, left: 0 },
  });
}