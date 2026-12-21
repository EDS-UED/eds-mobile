import { StyleSheet, type ViewProps, type ViewStyle } from 'react-native';
import { EgGlass } from '../../../atoms/glass/EgGlass.js';
import { EG_GLASS_BOX_CAPSULE } from '../../../atoms/glass/egGlassBoxPresets.js';
import { mobileTheme } from '../../../theme/index.js';
import { GlassInteraction } from '../../../atoms/glass/GlassInteraction.js';
import { EgGlassCapsuleContent } from './_shared/EgGlassCapsuleContent.js';
import { mergeEgGlassCapsuleHostStyle } from './_shared/mergeEgGlassCapsuleHostStyle.js';
import { resolveEgGlassCapsuleShellStyle } from './_shared/resolveEgGlassCapsuleShellStyle.js';
import { resolveEgGlassCapsuleSlots } from './_shared/resolveEgGlassCapsuleSlots.js';
import type { EgGlassCapsuleProps } from './EgGlassCapsule.types.js';
import { resolveEgGlassCapsulePressScaleTier } from './_shared/resolveEgGlassCapsulePressIntensity.js';

/** Android / iOS ≤25 — RN 栈 · `EgGlass` + `glass-button-box`；点按走 `GlassInteraction` → `EgEdsAnimaPress`（glass recipe）。 */
export function EgGlassCapsuleRn(props: EgGlassCapsuleProps & Pick<ViewProps, 'style'>) {
  const {
    kind,
    label,
    icon,
    iconCount = 1,
    iconAlt,
    iconThird,
    direction = 'horizontal',
    iconSlot,
    iconSlotEnd,
    avatarSlot,
    size = 'md',
    mode = 'light',
    disabled,
    onPress,
    testID,
    accessibilityLabel,
    style,
    pressOnQuickTapOnly,
  } = props;

  const resolvedIconCount = kind === 'icon' ? iconCount : 1;
  const slots = resolveEgGlassCapsuleSlots({
    kind,
    iconCount: resolvedIconCount,
    iconSlot,
    iconSlotEnd,
    avatarSlot,
  });

  const shellStyle = mergeEgGlassCapsuleHostStyle(
    resolveEgGlassCapsuleShellStyle(
      kind,
      size,
      resolvedIconCount,
      Boolean(slots.secondaryReplacement),
      direction,
    ),
    style,
  );

  const a11y =
    accessibilityLabel ??
    (kind === 'text'
      ? label ?? '编辑'
      : slots.primaryReplacement || slots.secondaryReplacement
        ? 'Menu'
        : icon ?? 'Menu');

  const pressScaleTier = resolveEgGlassCapsulePressScaleTier(kind, resolvedIconCount);

  return (
    <GlassInteraction
      press
      pressScaleTier={pressScaleTier}
      haptic
      disabled={disabled}
      onPress={onPress}
      testID={testID ?? (kind === 'icon' ? 'button-glass-icon' : 'button-glass-text')}
      accessibilityLabel={a11y}
      style={styles.hitTarget}
      pressDragStretch
    >
      <EgGlass
        {...EG_GLASS_BOX_CAPSULE}
        mode={mode}
        style={shellStyle}
        borderRadiusOverride={mobileTheme.spacing['radius-full'] as number}
      >
        <EgGlassCapsuleContent
          kind={kind}
          size={size}
          label={label}
          icon={icon}
          iconCount={resolvedIconCount}
          iconAlt={iconAlt}
          iconThird={iconThird}
          direction={direction}
          primaryReplacement={slots.primaryReplacement}
          secondaryReplacement={slots.secondaryReplacement}
          mode={mode}
        />
      </EgGlass>
    </GlassInteraction>
  );
}

const styles = StyleSheet.create({
  /** `auto` — 尊重父级 `alignItems`（RN 预览圆心居中）；行内左对齐由业务容器控制。 */
  hitTarget: {
    alignSelf: 'auto',
  },
});
