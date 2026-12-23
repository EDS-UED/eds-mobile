import { shouldUseEgPageNativeStack } from '@eds/mobile-components';

/**
 * Verify 全屏演示宿主屏 — 段栈在 iOS 26+ 是 native page，不能跑 page-pop interpolator。
 * 本屏无转场、透明，真正的 `motion-page-pop` 由内层 `createEgPagePopNavigator` 承担。
 * 详情「预览」走窗口浮层，不经本路由，避免 native modal 先压暗再揭开。
 */
export function showcaseVerifyDemoScreenOptions() {
  const nativePage = shouldUseEgPageNativeStack();
  if (nativePage) {
    return {
      headerShown: false,
      animation: 'none' as const,
      presentation: 'transparentModal' as const,
      contentStyle: { backgroundColor: 'transparent' },
    };
  }
  return {
    headerShown: false,
    animationEnabled: false,
    cardStyle: { backgroundColor: 'transparent' },
    contentStyle: { backgroundColor: 'transparent' },
  };
}
