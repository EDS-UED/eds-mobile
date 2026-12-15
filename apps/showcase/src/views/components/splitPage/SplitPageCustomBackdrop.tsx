import { getThemeColors, type ThemeMode } from '@eds/mobile-components';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';

/** EgSplitPage「自定义主背景」示意 — 业务可传任意节点（渐变 / 图片等）。 */
export function SplitPageCustomBackdrop({ mode }: { mode: ThemeMode }) {
  const colors = getThemeColors(mode);
  return (
    <LinearGradient
      style={StyleSheet.absoluteFill}
      colors={[colors['box-page'] as string, colors['event-focus-brand'] as string]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    />
  );
}
