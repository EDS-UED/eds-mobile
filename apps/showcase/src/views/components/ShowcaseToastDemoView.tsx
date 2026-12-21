import { EgButton, EgToast } from '@eds/mobile-components';
import { Stack } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import { useShowcaseStackNav } from '@/hooks/useShowcaseStackNav';
import { ShowcaseNavBlurBackdrop } from '@/navigation/ShowcaseNavBlurBackdrop';
import { ShowcaseStackScreen } from '@/views/shared/ShowcaseStackScreen';
import { showcaseDetailScreenBackgroundColor } from '@/views/shared/showcaseTheme';

const DEMO_TITLE = 'Toast';
const DEMO_LABEL = '中文English';

/** 全屏演示 — 中部仅隐藏按钮；顶浮层 EgToast。 */
export function ShowcaseToastDemoView() {
  const colors = useShowcaseColors();
  const background = showcaseDetailScreenBackgroundColor(colors);
  const { stackScreenOptions, rnNavBar } = useShowcaseStackNav(DEMO_TITLE);
  const [visible, setVisible] = useState(true);

  const showToast = useCallback(() => {
    setVisible(true);
  }, []);

  const hideToast = useCallback(() => {
    setVisible(false);
  }, []);

  return (
    <ShowcaseStackScreen>
      <Stack.Screen options={stackScreenOptions} />
      {rnNavBar}
      <ShowcaseNavBlurBackdrop>
        <View style={[styles.screen, { backgroundColor: background }]}>
          <View style={styles.centerStage} pointerEvents="box-none">
            <EgButton
              label={visible ? '隐藏 Toast' : '再次显示 Toast'}
              tone="brand"
              size="md"
              onPress={visible ? hideToast : showToast}
              style={styles.centerButton}
            />
          </View>

          <EgToast
            overlay
            visible={visible}
            mode="light"
            label={DEMO_LABEL}
            onDwellEnd={hideToast}
          />
        </View>
      </ShowcaseNavBlurBackdrop>
    </ShowcaseStackScreen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centerStage: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    zIndex: 2,
  },
  centerButton: {
    alignSelf: 'center',
  },
});