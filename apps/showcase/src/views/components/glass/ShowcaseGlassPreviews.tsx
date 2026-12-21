import {
  GlassBlurScope,
  GlassControlShell,
  type EgGlassBlurTier,
  type EgGlassFaceTier,
  type EgGlassShadowTier,
  type GlassBoxClassName,
} from '@eds/mobile-components';
import { StyleSheet, View } from 'react-native';

import {
  readGlassBlurTier,
  readGlassFaceTier,
  readGlassShadowTier,
  readGlassBoxRadiusToken,
  readGlassPressLightTier,
  readGlassPressScaleTier,
  readNativeLiquidGlassStyle,
} from '@/data/tokens/glassEffectCustomizeModel';
import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import { GlassBoxEffectPreview } from '@/views/tokens/GlassBoxEffectPreview';
import { ScrollEdgeEffectPreviewLaunch } from '@/views/components/glass/ScrollEdgeEffectPreviewLaunch';

type GlassPreviewModeProps = {
  mode?: 'light' | 'dark';
  testID?: string;
};

type ShowcaseEgGlassPreviewProps = GlassPreviewModeProps & {
  box?: GlassBoxClassName;
  glassShadow?: EgGlassShadowTier;
  glassBlur?: EgGlassBlurTier;
};

/** EgGlass 详情 — BlurGlass 盒预览。 */
export function ShowcaseEgGlassPreview(props: ShowcaseEgGlassPreviewProps) {
  const {
    box = 'glass-box',
    mode = 'light',
    testID,
    glassShadow: glassShadowProp,
    glassBlur: glassBlurProp,
    ...rest
  } = props;
  void rest;
  const colors = useShowcaseColors();
  const glassFace = readGlassFaceTier(props);
  const glassShadow = glassShadowProp ?? readGlassShadowTier(props);
  const glassBlur = glassBlurProp ?? readGlassBlurTier(props);
  const nativeLiquidGlassStyle = readNativeLiquidGlassStyle(props);
  const pressLightTier = box === 'glass-box' ? readGlassPressLightTier(props) : undefined;
  const pressScaleTier = box === 'glass-box' ? readGlassPressScaleTier(props) : undefined;
  const glassBoxRadius = box === 'glass-box' ? readGlassBoxRadiusToken(props) : undefined;
  const useNativeLiquidTuning = box === 'glass-box' || box === 'glass-gray-box';

  return (
    <View style={styles.stageWrap} testID={testID}>
      <GlassBlurScope>
        <View style={styles.glassStage}>
          <GlassBoxEffectPreview
            className={box}
            mode={mode}
            colors={colors}
            glassFace={box === 'glass-box' ? glassFace : undefined}
            glassShadow={box === 'glass-box' ? glassShadow : undefined}
            glassBlur={box === 'glass-box' ? glassBlur : undefined}
            nativeLiquidGlassStyle={useNativeLiquidTuning ? nativeLiquidGlassStyle : undefined}
            interactive={useNativeLiquidTuning && box === 'glass-box' ? true : undefined}
            pressLightTier={pressLightTier}
            pressScaleTier={pressScaleTier}
            glassBoxRadius={glassBoxRadius}
          />
        </View>
      </GlassBlurScope>
    </View>
  );
}

type ShowcaseEgScrollEdgePreviewProps = GlassPreviewModeProps & Record<string, unknown>;

/** EgScrollEdgeEffect 详情 — 跳转全屏 page 演示（定制项经 query 带入）。 */
export function ShowcaseEgScrollEdgePreview(props: ShowcaseEgScrollEdgePreviewProps) {
  return (
    <View style={styles.scrollEdgeStage} testID={props.testID}>
      <ScrollEdgeEffectPreviewLaunch state={props} />
    </View>
  );
}

export function ShowcaseGlassControlShellPreview({ mode = 'light', testID }: GlassPreviewModeProps) {
  return (
    <View style={styles.controlShellStage} testID={testID}>
      <GlassControlShell shape="circle" mode={mode} accessibilityLabel="Glass control">
        <View style={styles.controlShellDot} />
      </GlassControlShell>
    </View>
  );
}

const styles = StyleSheet.create({
  stageWrap: {
    width: '100%',
    alignItems: 'center',
  },
  glassStage: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 8,
  },
  controlShellStage: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 24,
  },
  controlShellDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  scrollEdgeStage: {
    width: '100%',
    alignSelf: 'stretch',
  },
});
