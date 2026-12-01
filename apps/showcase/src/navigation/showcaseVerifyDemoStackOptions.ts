import {
  EgEdsAnimaPage,
  shouldUseEgPageNativeStack,
  type ThemeMode,
} from '@eds/mobile-components';

import { showcaseStackRouteOptions } from '@/navigation/showcaseStackLayoutOptions';

type VerifyDemoStackArgs = {
  navigation: { goBack: () => void };
  route: { key?: string; name?: string };
};

/** Verify 全屏演示 · motion-page 上下（自底推入）。 */
export function showcaseVerifyDemoScreenOptions(mode: ThemeMode) {
  const nativePage = shouldUseEgPageNativeStack();
  const pageFactory = EgEdsAnimaPage({
    direction: 'vertical',
    dragDismiss: true,
    mode,
    jsStack: !nativePage,
    stackHeader: 'none',
  });

  return (args: VerifyDemoStackArgs) => ({
    ...showcaseStackRouteOptions('验证'),
    ...pageFactory({
      navigation: args.navigation,
      route: { key: args.route.key ?? args.route.name ?? 'verify-demo' },
    }),
  });
}