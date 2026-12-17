import { GlassBlurBackdrop } from '@eds/mobile-components/glass';
import { NavigationContext, useIsFocused } from '@react-navigation/native';
import { useContext, type ReactNode } from 'react';
import { Platform, StyleSheet } from 'react-native';

/**
 * Android — 页面滚动内容作 `EgNavBar` 毛玻璃（BlurGlass）采样源。
 * 顶栏须为本组件兄弟节点（BlurView 不可位于自身 target 内）。iOS 原样返回 children。
 */
export function ShowcaseNavBlurBackdrop({ children }: { children: ReactNode }) {
  if (Platform.OS !== 'android') {
    return <>{children}</>;
  }
  const navigation = useContext(NavigationContext);
  if (!navigation) {
    return (
      <GlassBlurBackdrop style={styles.fill} active>
        {children}
      </GlassBlurBackdrop>
    );
  }
  return <FocusedBlurBackdrop>{children}</FocusedBlurBackdrop>;
}

/** 失焦屏（被 push 盖住）会被 react-native-screens detach，不再作采样源。 */
function FocusedBlurBackdrop({ children }: { children: ReactNode }) {
  const focused = useIsFocused();
  return (
    <GlassBlurBackdrop style={styles.fill} active={focused}>
      {children}
    </GlassBlurBackdrop>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
