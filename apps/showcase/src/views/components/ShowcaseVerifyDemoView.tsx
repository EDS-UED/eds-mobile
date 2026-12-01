import {
  EgPage,
  EgVerify,
  egNavBarScrollContentReserve,
  getEgVerifyTypePreset,
  shouldUseEgPageNativeStack,
  type ThemeMode,
} from '@eds/mobile-components';
import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { parseVerifyDemoParams } from '@/data/components/verifyDemoParams';
import { useShowcaseStackNav } from '@/hooks/useShowcaseStackNav';
import { ShowcaseNavBlurBackdrop } from '@/navigation/ShowcaseNavBlurBackdrop';
import { ShowcaseStackScreen } from '@/views/shared/ShowcaseStackScreen';

/** EgVerify 全屏演示 — EgPage 内容区 + motion-page 上下入栈。 */
export function ShowcaseVerifyDemoView() {
  const params = useLocalSearchParams<Record<string, string | undefined>>();
  const demo = parseVerifyDemoParams(params);
  const mode = demo.mode as ThemeMode;
  const preset = getEgVerifyTypePreset(demo.type);
  const title = preset.title;
  const insets = useSafeAreaInsets();
  const nativeStack = shouldUseEgPageNativeStack();
  const {
    onScroll,
    scrollEventThrottle,
    stackScreenOptions,
    nativeStackNav,
    rnNavBar,
    rnScrollPaddingTop,
  } = useShowcaseStackNav(title);
  const scrollTopInset = nativeStack ? 0 : egNavBarScrollContentReserve(insets.top);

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
          style={styles.pageRoot}
          contentContainerStyle={
            nativeStackNav
              ? styles.pageContentNative
              : [styles.pageContent, { paddingTop: rnScrollPaddingTop }]
          }
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.verifyStage}>
            <EgVerify
              key={`${demo.type}-${demo.state}`}
              type={demo.type}
              state={demo.state}
              defaultValue={demo.defaultValue}
              verification={demo.verification}
              passwordErrorText={demo.passwordErrorText}
              countdownSeconds={demo.countdownSeconds}
              mode={mode}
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
    alignItems: 'center',
  },
  pageContentNative: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  verifyStage: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    paddingTop: 8,
  },
});