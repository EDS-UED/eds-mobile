import { egVerifyScreenOptions, type ThemeMode } from '@eds/mobile-components';

import { showcaseStackRouteOptions } from '@/navigation/showcaseStackLayoutOptions';

type VerifyDemoStackArgs = {
  navigation: { goBack: () => void };
  route: { key?: string; name?: string };
};

/** Verify 全屏演示 · 与业务 `egVerifyScreenOptions` 同栈语义 + Showcase 栏标题。 */
export function showcaseVerifyDemoScreenOptions(mode: ThemeMode) {
  const verifyOptions = egVerifyScreenOptions(mode);
  return (args: VerifyDemoStackArgs) => ({
    ...showcaseStackRouteOptions(''),
    ...verifyOptions(args),
  });
}