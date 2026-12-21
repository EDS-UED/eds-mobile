import {
  EgAvatar,
  EgGlassCapsule,
  egButtonGlassSplitPairGapPx,
} from '@eds/mobile-components';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import {
  BUTTON_GLASS_SIZE_MODE_STANDARD,
  resolveShowcaseGlassCapsuleCustomStyle,
} from '@/data/components/buttonGlassCustomizeModel';
import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import { GlassBoxPreviewBackdropGradient } from '@/views/tokens/glassBoxPreviewBackdrop';
import { GLASS_BOX_BACKDROP_ORB_PX } from '@/views/tokens/glassBoxPreviewMetrics';
type ShowcaseGlassButtonPreviewProps = Record<string, unknown> & {
  mode?: 'light' | 'dark';
  kind?: 'text' | 'icon';
  size?: 'lg' | 'md' | 'sm' | 'xs';
  label?: string;
  icon?: string;
  iconCount?: 1 | 2 | 3 | '2-split' | '2-merge' | '3-merge' | string;
  iconAlt?: string;
  iconThird?: string;
  showAvatarSlot?: boolean;
  direction?: 'horizontal' | 'vertical';
  disabled?: boolean;
  customSize?: string;
  style?: ViewStyle;
};

function DemoAvatar() {
  return <EgAvatar initials="A" size="lg" colorIndex={3} accessibilityLabel="Avatar" />;
}

function resolveSplitIconCount(mode: string): number {
  if (mode === '3') {
    return 3;
  }
  if (mode === '2' || mode === '2-split') {
    return 2;
  }
  return 0;
}

function resolveMergedIconCount(mode: string): 2 | 3 | 0 {
  if (mode === '2-merge') {
    return 2;
  }
  if (mode === '3-merge') {
    return 3;
  }
  return 0;
}

/** 组件详情 — Live 用业务 `EgGlassCapsule`（iOS 26+ 原生 / 其它 RN）。 */
export function ShowcaseGlassButtonPreview(props: ShowcaseGlassButtonPreviewProps) {
  const {
    mode = 'light',
    kind = 'text',
    size = 'md',
    label = '编辑',
    icon = 'eds-list-lattice-mobile',
    iconCount = '1',
    iconAlt = 'eds-add',
    iconThird = 'eds-more-ios',
    showAvatarSlot = false,
    direction = 'horizontal',
    disabled = false,
    sizeMode = BUTTON_GLASS_SIZE_MODE_STANDARD,
    customSize,
    style,
  } = props;

  const colors = useShowcaseColors();
  const iconCountMode = String(iconCount ?? '1');
  const splitCount = resolveSplitIconCount(iconCountMode);
  const isSplitRow = splitCount >= 2;
  const mergedCount = resolveMergedIconCount(iconCountMode);
  const isIcon = kind === 'icon';
  const avatarSlot = showAvatarSlot ? <DemoAvatar /> : undefined;
  const iconName = String(icon ?? '').trim() || undefined;
  const iconAltName = String(iconAlt ?? '').trim() || undefined;
  const iconThirdName = String(iconThird ?? '').trim() || undefined;
  const splitGap = egButtonGlassSplitPairGapPx();
  const iconCustomShellStyle = isIcon
    ? resolveShowcaseGlassCapsuleCustomStyle({
        kind: 'icon',
        sizeMode,
        customSize,
      })
    : undefined;
  const iconButtonStyle = (
    iconCustomShellStyle
      ? StyleSheet.flatten([styles.previewButtonAlign, iconCustomShellStyle])
      : styles.previewButtonAlign
  ) as ViewStyle;
  const sharedIconButtonProps = {
    kind: 'icon' as const,
    mode,
    disabled,
    style: iconButtonStyle,
  };

  const noop = () => {};
  const previewBody = isIcon ? (
    mergedCount !== 0 ? (
      <EgGlassCapsule
        {...sharedIconButtonProps}
        icon={iconName}
        iconCount={mergedCount}
        iconAlt={iconAltName}
        iconThird={mergedCount === 3 ? iconThirdName : undefined}
        direction={direction}
        avatarSlot={avatarSlot}
        onPress={noop}
        onPressAlt={noop}
        onPressThird={mergedCount === 3 ? noop : undefined}
      />
    ) : isSplitRow ? (
      <View style={[direction === 'vertical' ? styles.splitColumn : styles.splitRow, { gap: splitGap }]}>
        {[iconName, iconAltName, splitCount === 3 ? iconThirdName : undefined]
          .filter((name): name is string => Boolean(name))
          .map((name, index) => (
            <EgGlassCapsule
              key={`${name}-${index}`}
              {...sharedIconButtonProps}
              icon={name}
              iconCount={1}
            />
          ))}
      </View>
    ) : (
      <EgGlassCapsule
        {...sharedIconButtonProps}
        icon={iconName}
        iconCount={1}
        avatarSlot={avatarSlot}
      />
    )
  ) : (
    <EgGlassCapsule
      kind="text"
      size={size}
      label={label}
      mode={mode}
      disabled={disabled}
      style={styles.previewButtonAlign}
    />
  );

  return (
    <View style={[styles.host, style]}>
      <View style={styles.stage}>
        <View pointerEvents="none" style={styles.backdropHost}>
          <GlassBoxPreviewBackdropGradient colors={colors} />
        </View>
        <View style={styles.contentLayer}>{previewBody}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    width: '100%',
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: GLASS_BOX_BACKDROP_ORB_PX + 8,
  },
  /** 与 `GLASS_BOX_BACKDROP_ORB_PX` 同边长 — 色轮与按钮共用坐标系（RN · 原生同几何）。 */
  stage: {
    width: GLASS_BOX_BACKDROP_ORB_PX,
    height: GLASS_BOX_BACKDROP_ORB_PX,
    alignSelf: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  backdropHost: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
  },
  contentLayer: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  previewButtonAlign: {
    alignSelf: 'center',
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  splitColumn: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
