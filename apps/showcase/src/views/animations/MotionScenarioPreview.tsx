import { EgMenu, EgEdsAnimaPress, type EgMenuProps } from '@eds/mobile-components';
import {
  AmountInputDemo,
  DeformDemo,
  FadeTabDemo,
  FloatBallDemo,
  OffsetSearchDemo,
  PageShotDemo,
  SlideSelectionDemo,
} from '@eds/mobile-components/preview/motion';
import { LayoutContentTabDemo } from '@eds/mobile-components/preview/layout-content';
import mobileTheme from '@eds/mobile-tokens/theme';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { findShowcaseCatalogEntry, mergeCatalogPreviewProps } from '@/data/components';
import type { MotionScenarioId } from '@/data/animations/motionScenarioCustomize';
import {
  deformKindOf,
  floatDirectionOf,
  offsetAxisOf,
  pageDirectionOf,
  type MotionScenarioCustomizeState,
} from '@/data/animations/motionScenarioCustomize';
import type { ShowcaseColorMap } from '@/hooks/useShowcaseColors';
import { ShowcaseSheetsPreview } from '@/views/components/ShowcaseSheetsPreview';
import { ShowcasePageNavigationDemo } from '@/views/animations/ShowcasePageNavigationDemo';
import { ShowcasePagePopNavigationDemo } from '@/views/animations/ShowcasePagePopNavigationDemo';
import { edsTokenFont } from '@/views/shared/resolveEdsTheme';
import { showcaseTheme as theme } from '@/views/shared/showcaseTheme';

type MotionScenarioPreviewProps = {
  scenario: MotionScenarioId;
  colors: ShowcaseColorMap;
  customize: MotionScenarioCustomizeState;
  menuCustomize: Record<string, unknown>;
};

function PressPreview({
  colors,
  pressIntensity,
  pressScaleDirection,
  pressDragStretch,
}: {
  colors: ShowcaseColorMap;
  pressIntensity: MotionScenarioCustomizeState['pressIntensity'];
  pressScaleDirection: MotionScenarioCustomizeState['pressScaleDirection'];
  pressDragStretch: MotionScenarioCustomizeState['pressDragStretch'];
}) {
  const [count, setCount] = useState(0);
  const scaleKey =
    pressScaleDirection === 'down'
      ? (`scale-press-down-${pressIntensity}` as const)
      : (`scale-press-${pressIntensity}` as const);
  const scaleValue =
    (mobileTheme.motion.scale[scaleKey] as number | undefined) ??
    (mobileTheme.motion.scale[
      pressScaleDirection === 'down' ? 'scale-press-down-sm' : 'scale-press-sm'
    ] as number);

  return (
    <View style={styles.previewBlock}>
      <EgEdsAnimaPress
        pressIntensity={pressIntensity}
        pressScaleDirection={pressScaleDirection}
        pressDragStretch={pressDragStretch}
        onPress={() => setCount((value) => value + 1)}
        style={[styles.tapButton, { backgroundColor: colors.brand as string }]}
      >
        <Text style={[styles.tapLabel, { color: colors['text-same-white'] as string }]}>
          Press · {scaleValue} · {count}
        </Text>
      </EgEdsAnimaPress>
    </View>
  );
}

const MENU_PREVIEW_ENTRY = findShowcaseCatalogEntry('menu-body');

function MenuPreview({ menuCustomize }: { menuCustomize: Record<string, unknown> }) {
  const props = useMemo(
    () =>
      MENU_PREVIEW_ENTRY
        ? mergeCatalogPreviewProps(MENU_PREVIEW_ENTRY, menuCustomize, 'light')
        : { mode: 'light', ...menuCustomize },
    [menuCustomize],
  );
  return <EgMenu {...(props as EgMenuProps)} />;
}

export function MotionScenarioPreview({
  scenario,
  colors,
  customize,
  menuCustomize,
}: MotionScenarioPreviewProps) {
  switch (scenario) {
    case 'slide':
      return (
        <View style={styles.previewBlock}>
          <SlideSelectionDemo
            mode="light"
            pressScale={customize.slidePressScale}
            followDrag={customize.slideFollowDrag}
          />
        </View>
      );
    case 'sheets':
      return (
        <View style={styles.previewBlock}>
          <ShowcaseSheetsPreview mode="light" />
        </View>
      );
    case 'page':
      return (
        <View style={styles.previewBlock}>
          <ShowcasePageNavigationDemo
            direction={pageDirectionOf(customize)}
            dragDismiss={customize.pageDragDismiss}
            contentWave={customize.pageContentWave}
            spring={customize.pageSpring}
          />
        </View>
      );
    case 'page-pop':
      return (
        <View style={styles.previewBlock}>
          <ShowcasePagePopNavigationDemo dragDismiss={customize.pagePopDragDismiss} />
        </View>
      );
    case 'page-shot':
      return (
        <View style={styles.previewBlock}>
          <PageShotDemo mode="light" />
        </View>
      );
    case 'menu':
      return (
        <View style={styles.previewBlock}>
          <MenuPreview menuCustomize={menuCustomize} />
        </View>
      );
    case 'layout-content':
      return (
        <View style={styles.previewBlock}>
          <LayoutContentTabDemo mode="light" />
        </View>
      );
    case 'fade':
      return (
        <View style={styles.previewBlock}>
          <FadeTabDemo mode="light" />
        </View>
      );
    case 'float':
      return (
        <View style={styles.previewBlock}>
          <FloatBallDemo
            key={floatDirectionOf(customize)}
            mode="light"
            direction={floatDirectionOf(customize)}
          />
        </View>
      );
    case 'deform':
      return (
        <View style={styles.previewBlock}>
          <DeformDemo key={deformKindOf(customize)} mode="light" kind={deformKindOf(customize)} />
        </View>
      );
    case 'offset':
      return (
        <View style={styles.previewBlock}>
          <OffsetSearchDemo
            key={offsetAxisOf(customize)}
            mode="light"
            axis={offsetAxisOf(customize)}
          />
        </View>
      );
    case 'amount-input':
      return (
        <View style={styles.previewBlock}>
          <AmountInputDemo mode="light" fitWidth={customize.amountFitWidth} kind={customize.amountKind} />
        </View>
      );
    case 'press':
      return (
        <PressPreview
          colors={colors}
          pressIntensity={customize.pressIntensity}
          pressScaleDirection={customize.pressScaleDirection}
          pressDragStretch={customize.pressDragStretch}
        />
      );
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  previewBlock: {
    width: '100%',
    alignItems: 'center',
    gap: theme.layout.cardGap,
  },
  tapButton: {
    minWidth: 200,
    paddingHorizontal: theme.layout.cardPaddingHorizontal,
    paddingVertical: theme.layout.cardPaddingVertical,
    borderRadius: theme.radius.full,
    alignItems: 'center',
  },
  tapLabel: {
    ...edsTokenFont('body-large', '600'),
  },
});