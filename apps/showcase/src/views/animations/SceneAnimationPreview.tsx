import {
  EgDoneTick,
  EgMotionProcessing,
  EgMnemonicVerify,
  EgOdometer,
  EgRipplePulse,
  EgVerifyRingDots,
  VERIFY_RING_DEFAULT_SIZE,
  VERIFY_RING_ICON_PX,
  VERIFY_RING_INNER_SIZE,
} from '@eds/mobile-animations';
import { EgSymbol } from '@eds/mobile-components';
import { useMemo } from 'react';
import { StyleSheet, View, type TextStyle } from 'react-native';
import { edsFontStyle } from '@/lib/edsFontFamily';
import { edsSmoothRadius, edsTypographyRole } from '@/views/shared/resolveEdsTheme';

import type {
  SceneAnimationCustomizeState,
  VerifyRingInteraction,
} from '@/data/animations/sceneAnimationCustomize';
import type { SceneAnimationSlug } from '@/data/animations/sceneAnimationCatalog';
import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import { useShowcaseThemeContext } from '@/theme/ShowcaseThemeProvider';
import { showcaseTheme as theme } from '@/views/shared/showcaseTheme';

const ODOMETER_DEMO_VALUE = '$ 8,000.23';

type VerifyRingPreviewPhase = 'idle' | 'verifying' | 'success' | 'error';

function resolveVerifyRingPhase(interaction: VerifyRingInteraction): VerifyRingPreviewPhase {
  if (interaction === 'success') {
    return 'success';
  }
  if (interaction === 'verifying') {
    return 'verifying';
  }
  if (interaction === 'error') {
    return 'error';
  }
  return 'idle';
}

type SceneAnimationPreviewProps = {
  slug: SceneAnimationSlug;
  customize: SceneAnimationCustomizeState;
  /** EgOdometer 重播 intro。 */
  odometerReplayKey?: number;
};

function resolveToneColor(
  customize: SceneAnimationCustomizeState,
  colors: ReturnType<typeof useShowcaseColors>,
) {
  if (customize.tone === 'success') {
    return colors['status-success'] as string;
  }
  if (customize.tone === 'warning') {
    return colors['status-warning'] as string;
  }
  return colors['material-brand'] as string;
}

export function SceneAnimationPreview({
  slug,
  customize,
  odometerReplayKey = 0,
}: SceneAnimationPreviewProps) {
  const colors = useShowcaseColors();
  const { colorTheme: mode } = useShowcaseThemeContext();
  const toneColor = resolveToneColor(customize, colors);
  const brandPrimary = colors['material-brand'] as string;
  const brandTertiary = (colors['text-base-tertiary'] ?? colors['material-brand-weaken']) as string;
  const successColor = colors['status-success'] as string;
  const successWeaken = colors['status-success-weaken'] as string;
  const successMild = colors['status-success-mild'] as string;
  const disableBrand = colors['status-disable-brand'] as string;

  const odometerTextStyle = useMemo<TextStyle>(
    () => ({
      ...edsTypographyRole('display'),
      ...edsFontStyle('700'),
      color: colors['material-base-primary'] as string,
    }),
    [colors],
  );

  if (slug === 'verification-ring-dots') {
    const ringPhase = resolveVerifyRingPhase(customize.interaction);
    const ringDotsActive = customize.active && ringPhase === 'verifying';
    const showSuccessTick = ringPhase === 'success';
    const tickReplayKey = customize.active
      ? `verify-ring-tick-${customize.interaction}-on`
      : 'verify-ring-tick-static';
    const ringInnerBackground = showSuccessTick ? successWeaken : (colors['material-brand-weaken'] as string);
    const waitingPhase = ringPhase === 'idle' || ringPhase === 'error';
    const ringDotColor = showSuccessTick
      ? successMild
      : waitingPhase
        ? disableBrand
        : brandPrimary;
    const ringDotIdleColor = showSuccessTick
      ? successMild
      : waitingPhase
        ? disableBrand
        : brandTertiary;

    return (
      <View style={styles.stage}>
        <View style={styles.ringHost}>
          <EgVerifyRingDots
            key={`verify-ring-dots-${customize.interaction}`}
            active={ringDotsActive}
            ringSize={VERIFY_RING_DEFAULT_SIZE}
            color={ringDotColor}
            idleColor={ringDotIdleColor}
            idleOpacity={showSuccessTick ? 1 : undefined}
            style={StyleSheet.absoluteFill}
          />
          <View
            style={[
              styles.ringInner,
              edsSmoothRadius('radius-full'),
              {
                width: VERIFY_RING_INNER_SIZE,
                height: VERIFY_RING_INNER_SIZE,
                backgroundColor: ringInnerBackground,
              },
            ]}
          >
            {showSuccessTick ? (
              <EgDoneTick
                key={tickReplayKey}
                color={successColor}
                size={VERIFY_RING_ICON_PX}
              />
            ) : (
              <EgSymbol
                name="eds-key-fill"
                displayPx={VERIFY_RING_ICON_PX}
                mode={mode}
                strokeColorToken="material-brand"
              />
            )}
          </View>
        </View>
      </View>
    );
  }

  if (slug === 'business-success') {
    return (
      <View style={styles.stage}>
        <EgDoneTick color={toneColor} key={`done-${toneColor}`} />
      </View>
    );
  }

  if (slug === 'business-processing') {
    return (
      <View style={styles.stage}>
        <EgMotionProcessing active={customize.active} color={toneColor} />
      </View>
    );
  }

  if (slug === 'mnemonic-verification') {
    return (
      <View style={styles.stage}>
        <EgMnemonicVerify active={customize.active} color={toneColor} />
      </View>
    );
  }

  if (slug === 'odometer') {
    return (
      <View style={styles.stage}>
        <EgOdometer
          key={odometerReplayKey}
          value={ODOMETER_DEMO_VALUE}
          animateIntro={customize.active}
          textStyle={odometerTextStyle}
          style={styles.odometerPreview}
        />
      </View>
    );
  }

  return (
    <View style={styles.stage}>
      <EgRipplePulse active={customize.active} color={toneColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  ringHost: {
    width: VERIFY_RING_DEFAULT_SIZE,
    height: VERIFY_RING_DEFAULT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  odometerPreview: {
    alignSelf: 'center',
  },
});