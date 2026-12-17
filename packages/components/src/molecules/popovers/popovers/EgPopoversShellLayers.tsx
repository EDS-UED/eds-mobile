import { memo, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import { ClipPath, Defs, G, LinearGradient, Path, Stop, Svg } from 'react-native-svg';

import { formatRgba, parseHexColor } from '../../../atoms/glass/glassBoxColorUtils.js';
import { rnColorFromHex, rnGlassBoxOuterShadowHostStyle } from '../../../atoms/glass/glassBoxRnStyle.js';
import { getMaskedView } from '../../../atoms/glass/nativeMaskedView.js';
import type { GlassBoxComposition, GlassBoxShadowLayer } from '../../../atoms/glass/resolveGlassBox.js';
import { buildPopoverOutlinePath, type PopoverGeometry } from '../_shared/popoverShape.js';

/** ≤ 1pt 的模糊按清晰边绘制（3x 屏差异不足 1 物理像素）。 */
const CRISP_MAX_BLUR = 1;
/** 每级模糊带宽（pt）· 级数上限。 */
const BLUR_STEP = 0.5;
const BLUR_MAX_STEPS = 24;
/** 大范围环境影（如 `eds-shadow-box-shallow` 80px）分级会出色块，改走 RN `boxShadow`（见 {@link EgPopoversSoftShadow}）。 */
const SVG_OUTER_MAX_BLUR = 4;

export function isEgPopoversSoftOuterShadow(layer: GlassBoxShadowLayer): boolean {
  return !layer.inset && layer.blurRadius > SVG_OUTER_MAX_BLUR;
}

type ShapeLayer = { d: string; color: string };

function blurSteps(blur: number): number {
  return blur <= CRISP_MAX_BLUR ? 1 : Math.min(BLUR_MAX_STEPS, Math.max(2, Math.ceil(blur / BLUR_STEP)));
}

function scaledColor(hex: string, factor: number): string {
  const parsed = parseHexColor(hex);
  return parsed ? formatRgba({ ...parsed, a: parsed.a * factor }) : rnColorFromHex(hex);
}

/**
 * CSS box-shadow → 等透明度分级的轮廓：模糊 b（σ = b / 2）在形状边缘 ±b 内线性过渡，
 * 外阴影按 spread ± b 逐级外扩，内阴影按 spread ± b 逐级内缩「洞」。
 */
function shadowShapes(geometry: PopoverGeometry, layer: GlassBoxShadowLayer, origin: number): ShapeLayer[] {
  const blur = layer.blurRadius <= CRISP_MAX_BLUR ? 0 : layer.blurRadius;
  const steps = blurSteps(layer.blurRadius);
  const color = scaledColor(layer.color, 1 / steps);
  const shapes: ShapeLayer[] = [];
  for (let k = 1; k <= steps; k += 1) {
    const ramp = steps === 1 ? 0 : blur * ((2 * k - 1) / steps - 1);
    const amount = layer.spread + ramp;
    const d = buildPopoverOutlinePath(
      geometry,
      origin + layer.offsetX,
      origin + layer.offsetY,
      layer.inset ? -amount : amount,
    );
    if (d || layer.inset) shapes.push({ d, color });
  }
  return shapes;
}

type EgPopoversShellLayersProps = {
  geometry: PopoverGeometry;
  composition: GlassBoxComposition;
  /** 无 MaskedView（毛玻璃不可裁进轮廓）时以 token 填色 + overlay 承载 menu box。 */
  tokenFill: boolean;
};

/**
 * Popover 一体轮廓上的 `glass-menu-box` 阴影 / 描边 / 内高光：全部沿「面板 + 箭头」同一条 path，
 * 外阴影裁在轮廓外、内阴影裁在轮廓内，箭头与面板共享光影（RN `boxShadow` 只认矩形，会把两者割开）。
 */
export const EgPopoversShellLayers = memo(function EgPopoversShellLayers({
  geometry,
  composition,
  tokenFill,
}: EgPopoversShellLayersProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const outer = composition.shadows.filter(
    (layer) => !layer.inset && !isEgPopoversSoftOuterShadow(layer),
  );
  const inset = composition.shadows.filter((layer) => layer.inset);
  const margin =
    Math.ceil(
      Math.max(
        0,
        ...outer.map(
          (layer) =>
            Math.max(Math.abs(layer.offsetX), Math.abs(layer.offsetY)) +
            Math.max(layer.spread, 0) +
            layer.blurRadius,
        ),
      ),
    ) + 2;
  const width = geometry.width + margin * 2;
  const height = geometry.height + margin * 2;
  const body = buildPopoverOutlinePath(geometry, margin, margin);
  const canvas = `M0 0 H${width} V${height} H0 Z`;
  const fillLayer = composition.layers.find((layer) => layer.kind === 'fill');
  const gradient = composition.layers.find((layer) => layer.kind === 'overlayGradient');
  const showGradient = tokenFill && gradient?.kind === 'overlayGradient' && gradient.stops.length >= 2;

  return (
    <Svg
      pointerEvents="none"
      width={width}
      height={height}
      style={[styles.canvas, { left: -margin, top: -margin }]}
    >
      <Defs>
        <ClipPath id={`${id}-outside`}>
          <Path d={`${canvas} ${body}`} clipRule="evenodd" />
        </ClipPath>
        <ClipPath id={`${id}-inside`}>
          <Path d={body} />
        </ClipPath>
        {showGradient ? (
          <LinearGradient id={`${id}-overlay`} x1="0" y1="1" x2="0" y2="0">
            {gradient.stops.map((stop, index) => (
              <Stop key={index} offset={stop.position} stopColor={rnColorFromHex(stop.color)} />
            ))}
          </LinearGradient>
        ) : null}
      </Defs>
      {tokenFill && fillLayer?.kind === 'fill' ? <Path d={body} fill={rnColorFromHex(fillLayer.color)} /> : null}
      {showGradient ? <Path d={body} fill={`url(#${id}-overlay)`} /> : null}
      <G clipPath={`url(#${id}-outside)`}>
        {outer.flatMap((layer, index) =>
          shadowShapes(geometry, layer, margin).map((shape, step) => (
            <Path key={`o${index}-${step}`} d={shape.d} fill={shape.color} />
          )),
        )}
      </G>
      <G clipPath={`url(#${id}-inside)`}>
        {inset.flatMap((layer, index) =>
          shadowShapes(geometry, layer, margin).map((shape, step) => (
            <Path
              key={`i${index}-${step}`}
              d={shape.d ? `${canvas} ${shape.d}` : canvas}
              fillRule="evenodd"
              fill={shape.color}
            />
          )),
        )}
      </G>
    </Svg>
  );
});

type EgPopoversSoftShadowProps = {
  geometry: PopoverGeometry;
  shadows: GlassBoxShadowLayer[];
  /** 与毛玻璃同一 MaskedView：遮罩为轮廓之外，阴影不落在半透明箭头 / 面板之下。 */
  MaskedView: ReturnType<typeof getMaskedView>;
};

/** 大范围外阴影 · RN `boxShadow` 挂面板矩形，并裁掉轮廓内（含箭头）部分。 */
export function EgPopoversSoftShadow({ geometry, shadows, MaskedView }: EgPopoversSoftShadowProps) {
  if (shadows.length === 0) {
    return null;
  }
  const margin =
    Math.ceil(
      Math.max(
        ...shadows.map(
          (layer) =>
            Math.max(Math.abs(layer.offsetX), Math.abs(layer.offsetY)) +
            Math.max(layer.spread, 0) +
            layer.blurRadius,
        ),
      ),
    ) + 2;
  const width = geometry.width + margin * 2;
  const height = geometry.height + margin * 2;
  const shadowView = (
    <View
      style={{
        position: 'absolute',
        left: margin + geometry.panelX,
        top: margin + geometry.panelY,
        width: geometry.panelW,
        height: geometry.panelH,
        borderRadius: geometry.radius,
        borderCurve: 'continuous',
        ...rnGlassBoxOuterShadowHostStyle(shadows),
      }}
    />
  );
  const frame = { position: 'absolute' as const, left: -margin, top: -margin, width, height };
  if (!MaskedView) {
    return (
      <View pointerEvents="none" style={frame}>
        {shadowView}
      </View>
    );
  }
  return (
    <MaskedView
      style={frame}
      maskElement={
        <Svg width={width} height={height}>
          <Path
            d={`M0 0 H${width} V${height} H0 Z ${buildPopoverOutlinePath(geometry, margin, margin)}`}
            fillRule="evenodd"
            fill="#ffffff"
          />
        </Svg>
      }
    >
      <View style={StyleSheet.absoluteFill}>{shadowView}</View>
    </MaskedView>
  );
}

const styles = StyleSheet.create({
  canvas: {
    position: 'absolute',
  },
});
