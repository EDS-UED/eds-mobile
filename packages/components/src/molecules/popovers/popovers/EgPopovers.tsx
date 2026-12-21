import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { Path, Svg } from 'react-native-svg';

import { GlassBoxEffectLayers } from '../../../atoms/glass/GlassBoxEffectLayers.js';
import { GlassRnPressLightVeil } from '../../../atoms/glass/GlassRnPressLightVeil.js';
import { EgGlassBoxFieldPressLayer } from '../../input/_shared/egGlassBoxFieldPress.js';
import { getMaskedView } from '../../../atoms/glass/nativeMaskedView.js';
import { resolveGlassBoxComposition } from '../../../atoms/glass/resolveGlassBox.js';
import {
  buildPopoverOutlinePath,
  POPOVER_ARROW_H,
  resolvePopoverArrowSpanMin,
  resolvePopoverGeometry,
  resolvePopoverPanelMins,
} from '../_shared/popoverShape.js';
import { resolveEgPopoversPlacement } from '../_shared/resolveEgPopoversPlacement.js';
import {
  EG_POPOVERS_GLASS,
  EG_POPOVERS_PRESS_LIGHT_TIER,
  EG_POPOVERS_RADIUS,
  EG_POPOVERS_SLOT_PADDING,
} from './egPopoversMetrics.js';
import {
  EgPopoversShellLayers,
  EgPopoversSoftShadow,
  isEgPopoversSoftOuterShadow,
} from './EgPopoversShellLayers.js';
import type { EgPopoversProps } from './EgPopovers.types.js';

/**
 * Popovers · Figma 1453:1038 · `glass-menu-box`（同 EgMenu）裁进「面板 + 箭头」一体轮廓。
 *
 * - 面板随内容自适应（`size` 下限 · `maxWidth` 上限）；箭头四向固定 56×13、距边 44，箭头所在边至少容纳箭头 + 两侧圆角。
 * - 圆角 `radius-2xl`（面板过小时按尺寸收敛）。
 * - 毛玻璃经 MaskedView 裁进轮廓；外阴影 / 描边 / 内高光全部沿同一轮廓绘制，箭头与面板一体。
 */
export function EgPopovers({
  mode = 'light',
  edge = 'leading-top',
  slot,
  children,
  size = 'compact',
  padded = true,
  maxWidth,
  testID,
  style,
}: EgPopoversProps & Pick<ViewProps, 'style'>) {
  const content = slot ?? children;
  const mins = resolvePopoverPanelMins(size);
  const composition = useMemo(
    () =>
      resolveGlassBoxComposition(EG_POPOVERS_GLASS.box, mode, {
        glassFace: EG_POPOVERS_GLASS.glassFace,
        glassShadow: EG_POPOVERS_GLASS.glassShadow,
        glassBlur: EG_POPOVERS_GLASS.glassBlur,
      }),
    [mode],
  );
  const cornerRadius = EG_POPOVERS_RADIUS;
  const { side, align } = resolveEgPopoversPlacement(edge);
  const MaskedView = useMemo(() => getMaskedView(), []);

  const [panel, setPanel] = useState<{ width: number; height: number } | null>(null);
  const geometry = useMemo(
    () => (panel ? resolvePopoverGeometry(side, align, panel.width, panel.height, cornerRadius) : null),
    [align, cornerRadius, panel, side],
  );

  const softOuterShadows = useMemo(
    () => composition.shadows.filter(isEgPopoversSoftOuterShadow),
    [composition.shadows],
  );

  const onPanelLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setPanel((prev) =>
      prev && Math.abs(prev.width - width) < 0.5 && Math.abs(prev.height - height) < 0.5
        ? prev
        : { width, height },
    );
  }, []);

  const arrowDepth = POPOVER_ARROW_H;
  const arrowSpanMin = resolvePopoverArrowSpanMin(cornerRadius);
  const horizontalArrow = side === 'top' || side === 'bottom';
  const panelMinWidth = horizontalArrow ? Math.max(mins.panelMinW, arrowSpanMin) : mins.panelMinW;
  const panelMinHeight = horizontalArrow ? mins.panelMinH : Math.max(mins.panelMinH, arrowSpanMin);
  const hostInset: ViewStyle =
    side === 'top'
      ? { paddingTop: arrowDepth }
      : side === 'bottom'
        ? { paddingBottom: arrowDepth }
        : side === 'left'
          ? { paddingLeft: arrowDepth }
          : { paddingRight: arrowDepth };
  const cornerStyle: ViewStyle = {
    borderRadius: geometry?.radius ?? cornerRadius,
    borderCurve: 'continuous',
  };
  const outline = geometry ? buildPopoverOutlinePath(geometry) : '';

  return (
    <EgGlassBoxFieldPressLayer
      enabled
      pressScaleTier="none"
      pressLightTier={EG_POPOVERS_PRESS_LIGHT_TIER}
    >
      {({ bindings }) => (
        <Pressable
          onPressIn={bindings.onPressIn}
          onPressOut={bindings.onPressOut}
          style={StyleSheet.flatten([styles.host, hostInset, geometry ? undefined : styles.unmeasured, style])}
          testID={testID ?? 'popovers'}
        >
          {geometry ? (
            <View
              pointerEvents="none"
              style={[styles.backdrop, { width: geometry.width, height: geometry.height }]}
            >
              <EgPopoversSoftShadow
                geometry={geometry}
                shadows={softOuterShadows}
                MaskedView={MaskedView}
              />
              {MaskedView ? (
                <MaskedView
                  style={StyleSheet.absoluteFill}
                  maskElement={
                    <Svg width={geometry.width} height={geometry.height}>
                      <Path d={outline} fill="#ffffff" />
                    </Svg>
                  }
                >
                  <View style={StyleSheet.absoluteFill}>
                    <GlassBoxEffectLayers mode={mode} composition={composition} />
                    <GlassRnPressLightVeil mode={mode} cornerStyle={cornerStyle} />
                  </View>
                </MaskedView>
              ) : null}
              <EgPopoversShellLayers
                geometry={geometry}
                composition={composition}
                tokenFill={!MaskedView}
              />
            </View>
          ) : null}
          <View
            testID={testID ? `${testID}-slot` : 'popovers-slot'}
            collapsable={false}
            onLayout={onPanelLayout}
            style={StyleSheet.flatten([
              styles.panel,
              { minWidth: panelMinWidth, minHeight: panelMinHeight, maxWidth },
              padded ? styles.padded : styles.clip,
              padded ? undefined : cornerStyle,
            ]) as ViewStyle}
          >
            {content as ReactNode}
          </View>
        </Pressable>
      )}
    </EgGlassBoxFieldPressLayer>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: 'flex-start',
    overflow: 'visible',
  },
  unmeasured: {
    opacity: 0,
  },
  backdrop: {
    position: 'absolute',
    left: 0,
    top: 0,
    overflow: 'visible',
  },
  panel: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  padded: {
    padding: EG_POPOVERS_SLOT_PADDING,
  },
  clip: {
    overflow: 'hidden',
  },
});
