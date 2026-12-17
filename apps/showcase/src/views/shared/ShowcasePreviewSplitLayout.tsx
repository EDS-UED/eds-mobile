import { useMotionPressScale } from '@eds/mobile-components';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import { ShowcaseCardRow } from '@/views/shared/ShowcaseCardRow';
import { showcaseCardFillColor, showcaseTheme } from '@/views/shared/showcaseTheme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const showcasePreviewSplitHostStyle: ViewStyle = {
  alignSelf: 'stretch',
  gap: showcaseTheme.layout.docSectionCardGap,
  paddingBottom: showcaseTheme.layout.previewContentPadding,
};

export const showcasePreviewSplitUpperStyle: ViewStyle = {
  alignSelf: 'stretch',
  overflow: 'visible',
  paddingHorizontal: showcaseTheme.layout.previewContentPadding,
  paddingTop: showcaseTheme.layout.previewContentPadding,
};

type ShowcasePreviewSplitHostProps = {
  children: ReactNode;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export function ShowcasePreviewSplitHost({ children, testID, style }: ShowcasePreviewSplitHostProps) {
  return (
    <View style={[showcasePreviewSplitHostStyle, style]} testID={testID}>
      {children}
    </View>
  );
}

export function ShowcasePreviewSplitUpper({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[showcasePreviewSplitUpperStyle, style]}>{children}</View>;
}

type ShowcasePreviewLaunchBlockProps = {
  title: string;
  hint?: string;
  onPress: () => void;
};

/** 下区 — box-flotation · 点按 tap xs 缩小。 */
export function ShowcasePreviewLaunchBlock({ title, hint, onPress }: ShowcasePreviewLaunchBlockProps) {
  const colors = useShowcaseColors();
  const { animatedStyle, onPressIn, onPressOut } = useMotionPressScale({
    pressRecipe: 'tap',
    pressIntensity: 'xs',
    pressScaleDirection: 'down',
  });

  return (
    <AnimatedPressable
      accessibilityRole="button"
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={[
        styles.launchBlock,
        showcaseTheme.blockRadius,
        { backgroundColor: showcaseCardFillColor(colors) },
        animatedStyle,
      ]}
    >
      <ShowcaseCardRow variant="embedded" title={title} hint={hint} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  launchBlock: {
    alignSelf: 'stretch',
    marginHorizontal: showcaseTheme.layout.previewContentPadding,
    paddingHorizontal: showcaseTheme.layout.cardPaddingHorizontal,
    paddingVertical: showcaseTheme.layout.cardPaddingVertical,
  },
});