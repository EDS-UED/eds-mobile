import { EgButton } from '@eds/mobile-components';
import { StyleSheet, View } from 'react-native';

import {
  buttonShowcaseVariantToFigmaType,
  buttonShowcaseWidthStyle,
  isButtonShowcaseSubtleTone,
  type ButtonShowcaseTone,
} from '@/data/components/buttonShowcaseModel';

type ShowcaseButtonPreviewProps = Record<string, unknown> & {
  mode?: 'light' | 'dark';
  testID?: string;
  tone?: ButtonShowcaseTone;
  variant?: string;
  width?: string;
  size?: 'lg' | 'md' | 'sm' | 'xs';
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  active?: boolean;
  labelStyle?: 'standard' | 'brand' | 'decor' | 'danger';
};

export function ShowcaseButtonPreview(props: ShowcaseButtonPreviewProps) {
  const {
    mode = 'light',
    testID,
    tone = 'brand',
    variant = 'solid',
    width = 'hug',
    size = 'lg',
    label = 'Button',
    disabled = false,
    loading = false,
    active = false,
    labelStyle = 'standard',
  } = props;

  const isBorderTone = isButtonShowcaseSubtleTone(tone);
  const figmaType = isBorderTone
    ? 'primary'
    : buttonShowcaseVariantToFigmaType(String(variant));
  const widthStyle = buttonShowcaseWidthStyle(String(width));
  const common = {
    mode,
    testID,
    figmaType,
    size,
    label,
    disabled,
    loading,
    active,
    labelStyle: isBorderTone ? labelStyle : undefined,
    style: widthStyle,
  };

  const button = <EgButton {...common} tone={tone} />;

  return (
    <View style={[styles.host, width === 'fill' ? styles.hostFill : null]}>
      {button}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    alignItems: 'center',
    width: '100%',
  },
  hostFill: {
    alignItems: 'stretch',
  },
});
