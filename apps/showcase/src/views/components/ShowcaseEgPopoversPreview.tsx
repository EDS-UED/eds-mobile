import {
  EgPopovers,
  GlassBlurBackdrop,
  GlassBlurScope,
  type EgPopoversEdge,
} from '@eds/mobile-components';
import { StyleSheet, Text, View } from 'react-native';

import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import { GlassBoxPreviewBackdropGradient } from '@/views/tokens/glassBoxPreviewBackdrop';
import { GLASS_BOX_BACKDROP_ORB_PX } from '@/views/tokens/glassBoxPreviewMetrics';
import { edsSpacing, edsTokenFont } from '@/views/shared/resolveEdsTheme';
import { showcaseTheme } from '@/views/shared/showcaseTheme';

const EDGES = new Set<EgPopoversEdge>([
  'top-leading',
  'top-center',
  'top-trailing',
  'leading-top',
  'leading-middle',
  'leading-bottom',
  'trailing-top',
  'trailing-middle',
  'trailing-bottom',
  'bottom-leading',
  'bottom-center',
  'bottom-trailing',
]);

export type PopoversShowcaseContent = 'slot' | 'tip' | 'actions' | 'index';

function readEdge(value: unknown): EgPopoversEdge {
  return typeof value === 'string' && EDGES.has(value as EgPopoversEdge)
    ? (value as EgPopoversEdge)
    : 'leading-top';
}

function readContent(value: unknown): PopoversShowcaseContent {
  return value === 'tip' || value === 'actions' || value === 'index' ? value : 'slot';
}

function readMaxWidth(value: unknown): number | undefined {
  const parsed = typeof value === 'string' ? Number.parseInt(value, 10) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

const ACTIONS = ['复制地址', '分享', '设为默认'] as const;

/** 预览 · 背后渐变供 Menu box 采样；定制「内容」切换插槽占位 / 典型场景。 */
export function ShowcaseEgPopoversPreview(props: Record<string, unknown>) {
  const mode = props.mode === 'dark' ? 'dark' : 'light';
  const colors = useShowcaseColors();
  const content = readContent(props.content);
  const ink = {
    primary: colors['text-base-primary'] as string,
    secondary: colors['text-base-secondary'] as string,
    tertiary: colors['text-base-tertiary'] as string,
    divider: colors['stroke-divider-shallow'] as string,
  };

  const slot =
    content === 'tip' ? (
      <View style={styles.tip}>
        <Text style={[styles.tipTitle, { color: ink.primary }]}>网络手续费</Text>
        <Text style={[styles.tipBody, { color: ink.secondary }]}>
          由链上矿工收取，随网络拥堵程度浮动；EDS 不收取任何额外费用。
        </Text>
      </View>
    ) : content === 'actions' ? (
      <View style={styles.actions}>
        {ACTIONS.map((label, index) => (
          <View
            key={label}
            style={[
              styles.actionRow,
              index > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: ink.divider } : null,
            ]}
          >
            <Text style={[styles.actionLabel, { color: ink.primary }]}>{label}</Text>
          </View>
        ))}
      </View>
    ) : content === 'index' ? (
      <Text style={[styles.indexLetter, { color: ink.primary }]}>A</Text>
    ) : (
      <View style={[styles.slotPlaceholder, { borderColor: ink.tertiary }]}>
        <Text style={[styles.slotLabel, { color: ink.tertiary }]}>slot</Text>
      </View>
    );

  return (
    <View style={styles.host} testID={typeof props.testID === 'string' ? props.testID : undefined}>
      <View style={styles.stage}>
        <GlassBlurScope>
          <GlassBlurBackdrop style={StyleSheet.absoluteFill}>
            <View pointerEvents="none" style={styles.backdropHost}>
              <GlassBoxPreviewBackdropGradient colors={colors} />
            </View>
          </GlassBlurBackdrop>
          <View style={styles.contentLayer}>
            <EgPopovers
              mode={mode}
              edge={readEdge(props.edge)}
              size={props.size === 'default' ? 'default' : 'compact'}
              padded={props.padded !== false}
              maxWidth={readMaxWidth(props.maxWidth)}
              slot={slot}
            />
          </View>
        </GlassBlurScope>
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
    minHeight: edsSpacing('spacing-20') * 2,
    overflow: 'visible',
  },
  stage: {
    width: GLASS_BOX_BACKDROP_ORB_PX,
    height: GLASS_BOX_BACKDROP_ORB_PX,
    alignSelf: 'center',
    overflow: 'visible',
  },
  backdropHost: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  slotPlaceholder: {
    minWidth: edsSpacing('spacing-20') * 2,
    minHeight: edsSpacing('spacing-16'),
    borderWidth: 1,
    borderStyle: 'dashed',
    ...showcaseTheme.smoothRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotLabel: {
    ...edsTokenFont('footnote', '500', 'mono'),
  },
  tip: {
    gap: edsSpacing('spacing-1'),
  },
  tipTitle: {
    ...edsTokenFont('body-medium-strong', '600'),
  },
  tipBody: {
    ...edsTokenFont('footnote', '400'),
  },
  actions: {
    minWidth: edsSpacing('spacing-20') * 2,
  },
  actionRow: {
    paddingHorizontal: showcaseTheme.layout.cardPaddingHorizontal,
    paddingVertical: edsSpacing('spacing-3'),
  },
  actionLabel: {
    ...edsTokenFont('body-medium', '400'),
  },
  indexLetter: {
    ...edsTokenFont('headline', '700'),
    textAlign: 'center',
    minWidth: edsSpacing('spacing-6'),
  },
});
