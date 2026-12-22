import { EgKeyBoard, type ThemeMode } from '@eds/mobile-components';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { parseKeyBoardDemoParams } from '@/data/components/keyboardDemoParams';
import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import { useShowcaseStackNav } from '@/hooks/useShowcaseStackNav';
import { ShowcaseNavBlurBackdrop } from '@/navigation/ShowcaseNavBlurBackdrop';
import { ShowcaseSansText } from '@/components/ShowcaseSansText';
import { ShowcaseStackScreen } from '@/views/shared/ShowcaseStackScreen';
import { edsSpacing } from '@/views/shared/resolveEdsTheme';
import {
  showcaseDetailScreenBackgroundColor,
  showcaseTheme,
} from '@/views/shared/showcaseTheme';

const DEMO_TITLE = 'KeyBoard 演示';

/** EgKeyBoard 全屏演示 — 金额在上，键盘贴底；定制项经路由参数带入。 */
export function ShowcaseKeyBoardDemoView() {
  const params = useLocalSearchParams<Record<string, string | undefined>>();
  const colors = useShowcaseColors();
  const insets = useSafeAreaInsets();
  const demo = parseKeyBoardDemoParams(params);
  const mode = demo.mode as ThemeMode;
  const background = showcaseDetailScreenBackgroundColor(colors);
  const { stackScreenOptions, rnNavBar, nativeStackNav, rnScrollPaddingTop } =
    useShowcaseStackNav(DEMO_TITLE);
  const amountPaddingTop = nativeStackNav
    ? edsSpacing('spacing-8')
    : rnScrollPaddingTop + edsSpacing('spacing-8');
  const keyboardBottom = Math.max(insets.bottom, edsSpacing('spacing-4'));
  const [value, setValue] = useState('');

  return (
    <ShowcaseStackScreen>
      <Stack.Screen options={stackScreenOptions} />
      {rnNavBar}
      <ShowcaseNavBlurBackdrop>
        <View style={[styles.screen, { backgroundColor: background }]}>
          <View style={[styles.amountStage, { paddingTop: amountPaddingTop }]}>
            <ShowcaseSansText
              weight="700"
              style={[
                showcaseTheme.font.tokenBlockTitle,
                { color: colors['text-base-primary'] as string },
              ]}
            >
              {value.length > 0 ? value : '0'}
            </ShowcaseSansText>
          </View>
          <EgKeyBoard
            mode={mode}
            type={demo.type}
            value={value}
            onChangeText={setValue}
            submitLabel={demo.submitLabel}
            showSubmit={demo.showSubmit}
            showDecimal={demo.showDecimal}
            pressHapticEnabled={demo.pressHapticEnabled}
            disabled={demo.disabled}
            style={{ paddingBottom: keyboardBottom }}
            testID="keyboard-demo"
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
  amountStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: showcaseTheme.layout.pageInset,
  },
});
