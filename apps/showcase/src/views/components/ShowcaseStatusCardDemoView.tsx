import { mobileTheme } from '@eds/mobile-tokens/theme';
import { EgButton, EgStatusCard } from '@eds/mobile-components';
import { Stack } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import { useShowcaseStackNav } from '@/hooks/useShowcaseStackNav';
import { ShowcaseNavBlurBackdrop } from '@/navigation/ShowcaseNavBlurBackdrop';
import { ShowcaseStackScreen } from '@/views/shared/ShowcaseStackScreen';
import { showcaseDetailScreenBackgroundColor } from '@/views/shared/showcaseTheme';

const DEMO_TITLE = 'Status Card';
const DEMO_LABEL = '成功';

/** 全屏演示 — 状态卡 44% 锚点；控制钮贴底（对齐 Toast demo）。 */
export function ShowcaseStatusCardDemoView() {
  const colors = useShowcaseColors();
  const insets = useSafeAreaInsets();
  const bottomPad = (mobileTheme.spacing['spacing-16'] as number) + Math.max(insets.bottom, 0);
  const background = showcaseDetailScreenBackgroundColor(colors);
  const { stackScreenOptions, rnNavBar } = useShowcaseStackNav(DEMO_TITLE);
  const [visible, setVisible] = useState(true);

  const showCard = useCallback(() => {
    setVisible(true);
  }, []);

  const hideCard = useCallback(() => {
    setVisible(false);
  }, []);

  return (
    <ShowcaseStackScreen>
      <Stack.Screen options={stackScreenOptions} />
      {rnNavBar}
      <ShowcaseNavBlurBackdrop>
        <View style={[styles.screen, { backgroundColor: background }]}>
          <View style={[styles.bottomStage, { paddingBottom: bottomPad }]} pointerEvents="box-none">
            <EgButton
              label={visible ? '隐藏 Status Card' : '再次显示 Status Card'}
              tone="brand"
              size="md"
              onPress={visible ? hideCard : showCard}
              style={styles.bottomButton}
            />
          </View>

          <EgStatusCard
            overlay
            visible={visible}
            mode="light"
            label={DEMO_LABEL}
            onDwellEnd={hideCard}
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
  bottomStage: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    zIndex: 2,
  },
  bottomButton: {
    alignSelf: 'center',
  },
});