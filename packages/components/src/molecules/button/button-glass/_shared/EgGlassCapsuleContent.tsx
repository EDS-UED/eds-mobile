import { Fragment, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EgSymbol } from '../../../../atoms/_shared/symbol/EgSymbol.js';
import { getThemeColors, mobileTheme, type ThemeMode } from '../../../../theme/index.js';
import { buttonTypography } from '../../../../shared/typographyStyles.js';
import type { ControlSize } from '../../../../shared/types.js';
import type {
  EgGlassCapsuleDirection,
  EgGlassCapsuleIconCount,
  EgGlassCapsuleKind,
} from '../EgGlassCapsule.types.js';

type EgGlassCapsuleContentProps = {
  kind: EgGlassCapsuleKind;
  size: ControlSize;
  label?: string;
  icon?: string;
  iconCount?: EgGlassCapsuleIconCount;
  iconAlt?: string;
  iconThird?: string;
  direction?: EgGlassCapsuleDirection;
  primaryReplacement?: ReactNode;
  secondaryReplacement?: ReactNode;
  mode: ThemeMode;
};

export function EgGlassCapsuleContent({
  kind,
  size,
  label,
  icon,
  iconCount = 1,
  iconAlt,
  iconThird,
  direction = 'horizontal',
  primaryReplacement,
  secondaryReplacement,
  mode,
}: EgGlassCapsuleContentProps) {
  const colors = getThemeColors(mode);
  const primaryColor = colors['text-base-primary'] as string;
  const gap = mobileTheme.spacing['spacing-4'] as number;

  if (kind === 'text') {
    const text = label ?? '编辑';
    return (
      <Text style={[buttonTypography(size), styles.text, { color: primaryColor }]} numberOfLines={1}>
        {text}
      </Text>
    );
  }

  if (iconCount === 1) {
    if (primaryReplacement) {
      return <View style={styles.center}>{primaryReplacement}</View>;
    }
    return (
      <View style={styles.center}>
        <EgSymbol
          name={icon ?? 'eds-list-lattice-mobile'}
          size="md"
          mode={mode}
          fillTone="primary"
        />
      </View>
    );
  }

  const first = icon ?? 'eds-list-lattice-mobile';
  const names = [first, iconAlt ?? first, iconThird ?? iconAlt ?? first].slice(0, iconCount);
  return (
    <View style={[direction === 'vertical' ? styles.iconColumn : styles.iconRow, { gap }]}>
      {names.map((name, index) =>
        index === names.length - 1 && secondaryReplacement ? (
          <Fragment key={index}>{secondaryReplacement}</Fragment>
        ) : (
          <EgSymbol key={index} name={name} size="md" mode={mode} fillTone="primary" />
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  iconColumn: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  text: {
    textAlign: 'center',
  },
});
