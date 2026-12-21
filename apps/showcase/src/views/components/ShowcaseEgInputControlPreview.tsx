import { EgInputControl, GlassBlurScope, type ThemeMode } from '@eds/mobile-components';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { buildInputControlDemoParams } from '@/data/components/inputControlDemoParams';
import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import {
  ShowcasePreviewLaunchBlock,
  ShowcasePreviewSplitHost,
  ShowcasePreviewSplitUpper,
} from '@/views/shared/ShowcasePreviewSplitLayout';
import { GlassBoxPreviewBackdropGradient } from '@/views/tokens/glassBoxPreviewBackdrop';
import { GLASS_BOX_BACKDROP_ORB_PX } from '@/views/tokens/glassBoxPreviewMetrics';

/** EgInputControl 详情 — 上：Customize 态玻璃条；下：全屏键盘 + 多字段交互。 */
export function ShowcaseEgInputControlPreview(props: Record<string, unknown>) {
  const mode: ThemeMode = props.mode === 'dark' ? 'dark' : 'light';
  const colors = useShowcaseColors();
  const testID = typeof props.testID === 'string' ? props.testID : undefined;

  const showValueText = props.showValueText === true;
  const valueText =
    typeof props.valueText === 'string' && props.valueText.length > 0 ? props.valueText : 'Input';
  const showNavigation = props.showNavigation !== false;
  const showTrailing = props.showTrailing !== false;
  const useCustomTrailing = props.useCustomTrailing === true;
  const previousDisabled = props.previousDisabled === true;
  const nextDisabled = props.nextDisabled === true;
  const doneDisabled = props.doneDisabled === true;
  const fieldCount = Number(props.fieldCount ?? '3');

  const demoHint = useMemo(() => {
    const bits = [
      valueText ? `文案「${valueText.slice(0, 8)}…」` : '默认文案',
      `${fieldCount === 2 || fieldCount === 4 ? fieldCount : 3} 字段`,
      'EdsSemanticAnima(\'offset\')',
    ];
    return bits.join(' · ');
  }, [fieldCount, valueText]);

  const openDemo = () => {
    router.push({
      pathname: '/(components)/input-control-demo',
      params: buildInputControlDemoParams(props),
    });
  };

  const colorOrb = <GlassBoxPreviewBackdropGradient colors={colors} />;

  return (
    <ShowcasePreviewSplitHost testID={testID}>
      <ShowcasePreviewSplitUpper>
        <GlassBlurScope>
          <View style={styles.previewStack}>
            <View style={styles.controlShell}>
              <EgInputControl
                mode={mode}
                valueText={valueText}
                showValueText={showValueText}
                showNavigation={showNavigation}
                showTrailing={showTrailing && !useCustomTrailing}
                previousDisabled={previousDisabled}
                nextDisabled={nextDisabled}
                doneDisabled={doneDisabled}
                previewBackdrop={colorOrb}
                style={styles.chromeReset}
                testID={testID ?? 'input-control'}
              />
            </View>
          </View>
        </GlassBlurScope>
      </ShowcasePreviewSplitUpper>
      <ShowcasePreviewLaunchBlock title="打开交互" hint={demoHint} onPress={openDemo} />
    </ShowcasePreviewSplitHost>
  );
}

const styles = StyleSheet.create({
  previewStack: {
    position: 'relative',
    alignSelf: 'stretch',
    minHeight: GLASS_BOX_BACKDROP_ORB_PX,
    justifyContent: 'center',
    overflow: 'visible',
  },
  controlShell: {
    zIndex: 1,
    alignSelf: 'stretch',
    justifyContent: 'center',
    minHeight: GLASS_BOX_BACKDROP_ORB_PX,
    overflow: 'visible',
  },
  chromeReset: {
    marginTop: 0,
    marginBottom: 0,
    marginRight: 0,
  },
});