import { useId } from 'react';
import { PixelRatio, StyleSheet } from 'react-native';
import { ClipPath, Defs, G, Path, Svg } from 'react-native-svg';

import { rnColorFromHex } from './glassBoxRnStyle.js';
import { glassBoxSmoothRectPath, type GlassBoxSmoothCurve } from './glassBoxSmoothPath.js';
import type { GlassBoxShadowLayer } from './resolveGlassBox.js';

/** 亚像素模糊（≤ 1pt）的内阴影按清晰边绘制，3x 屏上差异不足 1 物理像素。 */
const EDGE_INSET_MAX_BLUR = 1;

/** RN `boxShadow` 只画圆弧；平滑圆角下贴边的清晰层须走与本体同一条曲线。 */
export function isGlassBoxEdgeOuterLayer(layer: GlassBoxShadowLayer): boolean {
  return !layer.inset && layer.blurRadius === 0;
}

export function isGlassBoxEdgeInsetLayer(layer: GlassBoxShadowLayer): boolean {
  return layer.inset && layer.blurRadius <= EDGE_INSET_MAX_BLUR;
}

type GlassBoxEdgeLayersProps = {
  layers: GlassBoxShadowLayer[];
  curve: GlassBoxSmoothCurve;
  width: number;
  height: number;
  radius: number;
};

/** CSS 外阴影：（偏移 + spread 的本体）减去本体 · 叠在本体之后。挖空边内收 1 物理像素，避免与本体抗锯齿间露缝。 */
export function GlassBoxEdgeOuterLayers({ layers, curve, width, height, radius }: GlassBoxEdgeLayersProps) {
  const clipId = `eg-glass-edge-outer-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  if (layers.length === 0 || width <= 0 || height <= 0) {
    return null;
  }

  const margin =
    Math.ceil(
      Math.max(
        ...layers.map(
          (layer) => Math.max(Math.abs(layer.offsetX), Math.abs(layer.offsetY)) + Math.max(layer.spread ?? 0, 0),
        ),
      ),
    ) + 1;
  const canvasWidth = width + margin * 2;
  const canvasHeight = height + margin * 2;
  const seam = 1 / PixelRatio.get();
  const hole = glassBoxSmoothRectPath(
    curve,
    margin + seam,
    margin + seam,
    width - seam * 2,
    height - seam * 2,
    Math.max(0, radius - seam),
  );
  const outsideBody = `M0 0 H${canvasWidth} V${canvasHeight} H0 Z ${hole}`;

  return (
    <Svg
      pointerEvents="none"
      width={canvasWidth}
      height={canvasHeight}
      style={[styles.outerCanvas, { left: -margin, top: -margin }]}
    >
      <Defs>
        <ClipPath id={clipId}>
          <Path d={outsideBody} clipRule="evenodd" />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${clipId})`}>
        {layers.map((layer, index) => {
          const spread = layer.spread ?? 0;
          const d = glassBoxSmoothRectPath(
            curve,
            margin + layer.offsetX - spread,
            margin + layer.offsetY - spread,
            width + spread * 2,
            height + spread * 2,
            Math.max(0, radius + spread),
          );
          return <Path key={index} d={d} fill={rnColorFromHex(layer.color)} />;
        })}
      </G>
    </Svg>
  );
}

/** CSS 内阴影：本体减去（偏移 + 内缩 spread 的本体）· 置于本体裁切层内（由其平滑圆角裁掉外侧）。 */
export function GlassBoxEdgeInsetLayers({ layers, curve, width, height, radius }: GlassBoxEdgeLayersProps) {
  if (layers.length === 0 || width <= 0 || height <= 0) {
    return null;
  }

  const bleed = 2;
  const outer = `M${-bleed} ${-bleed} H${width + bleed} V${height + bleed} H${-bleed} Z`;

  return (
    <Svg pointerEvents="none" width={width} height={height} style={styles.insetCanvas}>
      {layers.map((layer, index) => {
        const spread = layer.spread ?? 0;
        const hole = glassBoxSmoothRectPath(
          curve,
          layer.offsetX + spread,
          layer.offsetY + spread,
          width - spread * 2,
          height - spread * 2,
          Math.max(0, radius - spread),
        );
        return (
          <Path key={index} d={`${outer} ${hole}`} fillRule="evenodd" fill={rnColorFromHex(layer.color)} />
        );
      })}
    </Svg>
  );
}

const styles = StyleSheet.create({
  outerCanvas: {
    position: 'absolute',
  },
  insetCanvas: {
    position: 'absolute',
    left: 0,
    top: 0,
    zIndex: 4,
    elevation: 4,
  },
});
