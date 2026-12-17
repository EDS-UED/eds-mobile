import {
  EgPage,
  EgVerify,
  egNavBarScrollContentReserve,
  egVerifyDismissNavAction,
  egVerifyPageContentTopInset,
  getEgVerifyTypePreset,
  shouldUseEgPageNativeStack,
  type ThemeMode,
} from '@eds/mobile-components';
import { Stack, useLocalSearchParams, useNavigation } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { parseVerifyDemoParams } from '@/data/components/verifyDemoParams';
import { useShowcaseStackNav } from '@/hooks/useShowcaseStackNav';
import { ShowcaseNavBlurBackdrop } from '@/navigation/ShowcaseNavBlurBackdrop';
import { ShowcaseStackScreen } from '@/views/shared/ShowcaseStackScreen';

/** EgVerify 全屏演示 — 栏关闭 · 无栏标题 · 内容顶 12% · 主操作贴底。 */
export function ShowcaseVerifyDemoView() {
  const params = useLocalSearchParams<Record<string, string | undefined>>();
  const demo = parseVerifyDemoParams(params);
  const mode = demo.mode as ThemeMode;
  const preset = getEgVerifyTypePreset(demo.type);
  const navigation = useNavigation();
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const nativeStack = shouldUseEgPageNativeStack();
  const contentTopInset = egVerifyPageContentTopInset(windowHeight);
  const dismissNav = useMemo(
    () => egVerifyDismissNavAction(() => navigation.goBack()),
    [navigation],
  );
  const {
    onScroll,
    scrollEventThrottle,
    stackScreenOptions,
    nativeStackNav,
    rnNavBar,
    rnScrollPaddingTop,
  } = useShowcaseStackNav('', {
    showNavTitle: false,
    leftNavAction: dismissNav,
  });
  const scrollTopInset = nativeStack ? 0 : egNavBarScrollContentReserve(insets.top);
  const pageContentMinHeight = nativeStackNav
    ? windowHeight
    : Math.max(0, windowHeight - rnScrollPaddingTop);

  return (
    <ShowcaseStackScreen>
      <Stack.Screen options={stackScreenOptions} />
      {rnNavBar}
      <ShowcaseNavBlurBackdrop>
        <EgPage
          mode={mode}
          topInset={scrollTopInset}
          scrollTopInset={nativeStack ? undefined : scrollTopInset}
          contentInsetAdjustmentBehavior={nativeStack ? 'automatic' : 'never'}
          nativeScrollEdge={false}
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
          contentPaddingHorizontal={0}
          contentPaddingTop={0}
          contentPaddingBottom={0}
          keyboardShouldPersistTaps="handled"
          style={styles.pageRoot}
          contentContainerStyle={[
            styles.pageContent,
            { minHeight: pageContentMinHeight },
          ]}
        >
          <View style={[styles.verifyStage, { paddingTop: contentTopInset }]}>
            <EgVerify
              key={`${demo.type}-${demo.state}`}
              type={demo.type}
              state={demo.state}
              defaultValue={demo.defaultValue}
              verification={demo.verification}
              passwordErrorText={demo.passwordErrorText}
              countdownSeconds={demo.countdownSeconds}
              title={preset.title}
              mode={mode}
              layout="page"
            />
          </View>
        </EgPage>
      </ShowcaseNavBlurBackdrop>
    </ShowcaseStackScreen>
  );
}

const styles = StyleSheet.create({
  pageRoot: {
    flex: 1,
  },
  pageContent: {
    flexGrow: 1,
    alignItems: 'stretch',
  },
  verifyStage: {
    flex: 1,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
});