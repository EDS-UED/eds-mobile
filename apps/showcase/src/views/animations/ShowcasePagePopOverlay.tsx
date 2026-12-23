import { EgEdsAnimaOverlayModal } from '@eds/mobile-components/preview/motion';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';

/**
 * page-pop 演示宿主。
 * iOS 26+ 且页内顶栏驱动系统 scroll edge 时，内容在 `GlassMaskScrollEdgeHost` 的 ScreenStack 里，
 * 须由 `EgEdsAnimaOverlayModal`（`transparentModal`）承载；`FullWindowOverlay` 里顶栏能出、内容区空白。
 * 内层栈须等宿主量到真实高度再推页：高度为 0 时 RN stack 会把 progress 当成 1，先闪一层压暗。
 */
export function ShowcasePagePopOverlay({
  visible,
  onShow,
  onRequestClose,
  children,
}: {
  visible: boolean;
  onShow?: () => void;
  onRequestClose?: () => void;
  children: ReactNode;
}) {
  const [laidOut, setLaidOut] = useState(false);

  useEffect(() => {
    if (!visible) setLaidOut(false);
  }, [visible]);

  useEffect(() => {
    if (!visible || !laidOut) return;
    const frame = requestAnimationFrame(() => onShow?.());
    return () => cancelAnimationFrame(frame);
  }, [laidOut, onShow, visible]);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    if (event.nativeEvent.layout.height > 1) {
      setLaidOut(true);
    }
  }, []);

  return (
    <EgEdsAnimaOverlayModal visible={visible} onRequestClose={onRequestClose}>
      {visible ? (
        <View style={styles.fill} onLayout={handleLayout}>
          {children}
        </View>
      ) : null}
    </EgEdsAnimaOverlayModal>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
