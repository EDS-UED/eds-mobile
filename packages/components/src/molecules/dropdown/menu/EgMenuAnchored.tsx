import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  Dimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  Pressable as GesturePressable,
} from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { EgSymbol } from '../../../atoms/_shared/symbol/EgSymbol.js';
import { EgDivider } from '../../../atoms/divider/divider/EgDivider.js';
import { resolveEgGlassBoxNativeInteractive } from '../../../atoms/glass/glassBoxInteractive.js';
import { EgGlass } from '../../../atoms/glass/EgGlass.js';
import {
  EG_GLASS_BOX_PANEL,
  resolveGlassBoxCompositionFromPreset,
} from '../../../atoms/glass/egGlassBoxPresets.js';
import {
  EgGlassBoxFieldPressLayer,
  type useEgGlassBoxFieldPress,
} from '../../input/_shared/egGlassBoxFieldPress.js';
import {
  GlassBoxEdgeOuterLayers,
  isGlassBoxEdgeOuterLayer,
} from '../../../atoms/glass/GlassBoxEdgeLayers.js';
import { resolveGlassBoxSmoothCurve } from '../../../atoms/glass/glassBoxSmoothPath.js';
import { getNativeGlassView, isNativeLiquidGlassAvailable } from '../../../atoms/glass/nativeLiquidGlass.js';
import { isIos26OrLater } from '../../../shared/iosVersion.js';
import { shouldUseEgGlassNativeStack } from '../../../atoms/glass/resolveEgGlassStack.js';
import { rnGlassBoxOuterShadowHostStyle } from '../../../atoms/glass/glassBoxRnStyle.js';
import { edsFontStyle } from '../../../shared/fontFamily.js';
import { EG_SCROLL_INDICATOR_HIDDEN } from '../../../shared/scrollIndicator.js';
import { SmoothCornerView } from '../../../shared/smoothCorner/SmoothCornerView.js';
import { fieldTypography } from '../../../shared/typographyStyles.js';
import { getThemeColors, mobileTheme } from '../../../theme/index.js';
import {
  MENU_CONTENT_START,
  menuContainerStyle,
  menuContentOpacity,
  menuContentRevealTotalMs,
  menuContentRowStyle,
  menuInSpringConfig,
  menuOriginScale,
  menuOutSpringConfig,
  menuShadowOpacity,
  menuShellRadius,
  menuStretchStyle,
  menuTriggerLift,
  menuTriggerStyle,
} from '../../../shared/motion/menuMotion.js';
import {
  countEgMenuConfirmationRevealRows,
  EgMenuConfirmationPanel,
} from './_shared/egMenuConfirmationPanel.js';
import {
  partitionMenuItemHitRects,
  type EgMenuItemHitRect,
} from './_shared/egMenuItemHitTest.js';
import {
  EG_MENU_DEFAULT_MAX_HEIGHT_PX,
  EG_MENU_DEFAULT_WIDTH_PX,
  egMenuContainerPaddingHorizontalPx,
  egMenuContainerPaddingVerticalPx,
  egMenuDividerInsetPx,
  egMenuItemRowGapPx,
  egMenuItemIconLabelGapPx,
  egMenuItemPaddingEndPx,
  egMenuItemPaddingStartPx,
  egMenuItemPaddingVerticalPx,
  egMenuSectionGapPx,
  egMenuSectionTitlePaddingStartPx,
  egMenuSectionTitleColorToken,
  egMenuSectionTitlePaddingTopPx,
  egMenuSectionTitlePaddingBottomPx,
  egMenuItemPressBackgroundColorToken,
  egMenuItemSelectionIconDisplayPx,
  egMenuItemSelectionIconFillTone,
  egMenuItemSelectionIconName,
  resolveEgMenuMaxScrollHeight,
} from './_shared/egMenuLayoutDefaults.js';
import { normalizeEgMenuSections } from './_shared/egMenuModel.js';
import { renderEgMenuTrigger } from './_shared/renderEgMenuTrigger.js';
import {
  resolveEgMenuPanelFrame,
  type EgMenuAnchorRect,
} from './_shared/resolveEgMenuPanelFrame.js';
import type {
  EgMenuConfirmationContent,
  EgMenuItem,
  EgMenuProps,
  EgMenuSection,
} from './EgMenu.types.js';
import {
  useEgMenuTrackInteraction,
  type EgMenuStretchState,
} from './_shared/useEgMenuTrackInteraction.js';

/** Reduce Motion · menu → fade（与 motion-duration-fade 同档）。 */
const REDUCED_MOTION_FADE_MS = 180;

type MenuRowMeasurable = {
  measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void;
  measureLayout: (
    relativeToNativeNode: MenuRowMeasurable,
    onSuccess: (x: number, y: number, width: number, height: number) => void,
    onFail?: () => void,
  ) => void;
};

type MeasurableNode = {
  measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void;
};

/** 逐行显出的行数：Confirmation 文案/按钮 + 分组标题与条目各占一行。 */
function countEgMenuRevealRows(
  sections: EgMenuSection[],
  confirmation?: EgMenuConfirmationContent,
) {
  const confirmationRows = countEgMenuConfirmationRevealRows(confirmation);
  const sectionRows = sections.reduce(
    (count, section) => count + (section.title ? 1 : 0) + section.items.length,
    0,
  );
  return confirmationRows + sectionRows;
}

type EgMenuRevealClock = {
  elapsedMs: SharedValue<number>;
  reduceMotion: boolean;
};

function EgMenuRevealRow({
  index,
  clock,
  children,
}: {
  index: number;
  clock: EgMenuRevealClock;
  children: ReactNode;
}) {
  const { elapsedMs, reduceMotion } = clock;
  const disableWaveTranslate = Platform.OS === 'android';
  const style = useAnimatedStyle(
    () => menuContentRowStyle(elapsedMs.value, index, reduceMotion, disableWaveTranslate),
    [disableWaveTranslate, index, reduceMotion],
  );
  return <Animated.View style={style}>{children}</Animated.View>;
}

type EgMenuPanelProps = {
  sections: EgMenuSection[];
  confirmation?: EgMenuConfirmationContent;
  onConfirmationConfirm?: () => void;
  onConfirmationCancel?: () => void;
  selectedId?: string;
  mode: NonNullable<EgMenuProps['mode']>;
  onPick: (item: EgMenuItem) => void;
  menuWidth: number;
  maxScrollHeight: number;
  /** 内容层动画样式（收回时整体隐去）。 */
  contentAnimatedStyle?: Record<string, unknown>;
  /** 展开时内容逐行显出时钟。 */
  revealClock: EgMenuRevealClock;
  /** 按住拖拽拉伸状态（Reduce Motion 时不传）。 */
  stretch?: EgMenuStretchState;
  menuPanelBounds?: { left: number; top: number; width: number; height: number };
  /** 变化即重测滑选命中区（窗口坐标受展开 transform 影响，须在落定后测）。 */
  measureToken?: number;
};

function EgMenuPanel({
  sections,
  confirmation,
  onConfirmationConfirm,
  onConfirmationCancel,
  selectedId,
  mode,
  onPick,
  menuWidth,
  maxScrollHeight,
  contentAnimatedStyle,
  revealClock,
  stretch,
  menuPanelBounds,
  measureToken,
}: EgMenuPanelProps) {
  const colors = getThemeColors(mode);
  const containerPadH = egMenuContainerPaddingHorizontalPx();
  const containerPadV = egMenuContainerPaddingVerticalPx();
  const confirmationOnly = Boolean(confirmation) && sections.length === 0;
  const scrollPadH = confirmationOnly ? 0 : containerPadH;
  const scrollPadV = confirmationOnly ? 0 : containerPadV;
  const itemPadV = egMenuItemPaddingVerticalPx();
  const itemPadStart = egMenuItemPaddingStartPx();
  const itemPadEnd = egMenuItemPaddingEndPx();
  const itemIconLabelGap = egMenuItemIconLabelGapPx();
  const dividerInset = egMenuDividerInsetPx();
  const sectionTitleColorToken = egMenuSectionTitleColorToken();
  const sectionTitlePadStart = egMenuSectionTitlePaddingStartPx();
  const sectionTitlePadTop = egMenuSectionTitlePaddingTopPx();
  const sectionTitlePadBottom = egMenuSectionTitlePaddingBottomPx();
  const itemPressBgToken = egMenuItemPressBackgroundColorToken();
  const typoBase = mobileTheme.typography.base;
  const sectionGap = egMenuSectionGapPx();
  const itemRadius = mobileTheme.spacing['radius-lg'] as number;
  const itemRowGap = egMenuItemRowGapPx();
  const [contentHeight, setContentHeight] = useState(0);
  const [trackActive, setTrackActive] = useState(false);
  const needsScroll = contentHeight > maxScrollHeight;
  /** Glass Box 按压变亮 · {@link EgGlassBoxFieldPressLayer} 在每帧写入。 */
  const glassPressBindingsRef = useRef<ReturnType<typeof useEgGlassBoxFieldPress>>({});

  const flatItems = useMemo(
    () => sections.flatMap((section) => section.items),
    [sections],
  );

  const itemById = useMemo(() => {
    const map = new Map<string, EgMenuItem>();
    flatItems.forEach((item) => {
      map.set(item.id, item);
    });
    return map;
  }, [flatItems]);

  const rowRefs = useRef(new Map<string, MenuRowMeasurable>());
  const innerRef = useRef(null as MenuRowMeasurable | null);
  const rebuildGenerationRef = useRef(0);
  const layoutsShared = useSharedValue<EgMenuItemHitRect[]>([]);
  const innerOriginY = useSharedValue(0);
  const scrollOffsetY = useSharedValue(0);

  const rebuildHitRects = useCallback(() => {
    const generation = rebuildGenerationRef.current + 1;
    rebuildGenerationRef.current = generation;

    const inner = innerRef.current as unknown as MenuRowMeasurable | null;
    if (!inner?.measureInWindow) {
      layoutsShared.value = [];
      return;
    }

    const targets = flatItems.flatMap((item) => {
      const node = rowRefs.current.get(item.id);
      if (!node?.measureLayout) {
        return [];
      }
      return [{ item, node }];
    });

    if (targets.length === 0) {
      layoutsShared.value = [];
      return;
    }

    inner.measureInWindow((_innerX: number, innerY: number) => {
      if (rebuildGenerationRef.current !== generation) {
        return;
      }
      innerOriginY.value = innerY;

      let remaining = targets.length;
      const measured: EgMenuItemHitRect[] = [];

      const finish = () => {
        remaining -= 1;
        if (remaining === 0) {
          layoutsShared.value = partitionMenuItemHitRects(measured);
        }
      };

      targets.forEach(({ item, node }) => {
        node.measureLayout(
          inner,
          (_x: number, y: number, _w: number, h: number) => {
            if (rebuildGenerationRef.current !== generation) {
              return;
            }
            measured.push({ top: y, bottom: y + h, itemId: item.id });
            finish();
          },
          () => {
            if (rebuildGenerationRef.current !== generation) {
              return;
            }
            if (node.measureInWindow) {
              node.measureInWindow((_wx: number, wy: number, _ww: number, wh: number) => {
                measured.push({ top: wy - innerY, bottom: wy - innerY + wh, itemId: item.id });
                finish();
              });
              return;
            }
            finish();
          },
        );
      });
    });
  }, [flatItems, innerOriginY, layoutsShared]);

  const rebuildScheduledRef = useRef(false);
  const scheduleRebuildHitRects = useCallback(() => {
    if (rebuildScheduledRef.current) {
      return;
    }
    rebuildScheduledRef.current = true;
    requestAnimationFrame(() => {
      rebuildScheduledRef.current = false;
      rebuildHitRects();
    });
  }, [rebuildHitRects]);

  useEffect(() => {
    rebuildHitRects();
  }, [rebuildHitRects, sections, measureToken]);

  const isItemDisabled = useCallback(
    (itemId: string) => itemById.get(itemId)?.disabled === true,
    [itemById],
  );

  const handleTapItem = useCallback(
    (itemId: string) => {
      const item = itemById.get(itemId);
      if (item) {
        onPick(item);
      }
    },
    [itemById, onPick],
  );

  const onTrackActiveChange = useCallback((active: boolean) => {
    setTrackActive(active);
    const bindings = glassPressBindingsRef.current;
    if (active) {
      bindings.onPressIn?.();
    } else {
      bindings.onPressOut?.();
    }
  }, []);

  const { gesture, hoverItemId } = useEgMenuTrackInteraction({
    disabled: false,
    layoutsShared,
    innerOriginY,
    scrollOffsetY,
    isItemDisabled,
    onTapItem: handleTapItem,
    onTrackActiveChange,
    stretch,
    menuPanelBounds,
    hitTestUsesLocalY: true,
  });

  const syncGlassPressIn = useCallback(() => {
    glassPressBindingsRef.current.onPressIn?.();
  }, []);

  const syncGlassPressOut = useCallback(() => {
    glassPressBindingsRef.current.onPressOut?.();
  }, []);

  const selectionIconName = egMenuItemSelectionIconName();
  const selectionIconPx = egMenuItemSelectionIconDisplayPx();
  const selectionIconFillTone = egMenuItemSelectionIconFillTone();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        glass: {
          width: menuWidth,
          alignSelf: 'flex-start',
        },
        glassHost: {
          overflow: 'hidden',
        },
        scroll: {
          maxHeight: maxScrollHeight,
        },
        innerTrack: {
          width: menuWidth,
        },
        inner: {
          position: 'relative',
        },
        section: {},
        sectionTitleWrap: {
          paddingLeft: sectionTitlePadStart,
          paddingRight: itemPadEnd,
          paddingTop: sectionTitlePadTop,
          paddingBottom: sectionTitlePadBottom,
        },
        sectionTitle: {
          fontSize: typoBase['size-footnote'] as number,
          lineHeight: typoBase['line-height-footnote'] as number,
          ...edsFontStyle(String(typoBase['weight-medium'] as number) as '500'),
          color: colors[sectionTitleColorToken] as string,
        },
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: itemPadStart,
          paddingRight: itemPadEnd,
          paddingVertical: itemPadV,
          borderRadius: itemRadius,
          borderCurve: 'continuous',
          // Android RN 点按底须裁切圆角；iOS 保持 visible 与 EgDataListRow 一致。
          overflow: Platform.OS === 'android' ? 'hidden' : 'visible',
        },
        rowPressed: {
          backgroundColor: colors[itemPressBgToken] as string,
        },
        trailingSelection: {
          width: selectionIconPx,
          height: selectionIconPx,
          marginLeft: itemIconLabelGap,
          alignItems: 'center',
          justifyContent: 'center',
        },
        iconSlot: {
          width: mobileTheme.spacing['symbol-md'] as number,
          height: mobileTheme.spacing['symbol-xl'] as number,
          marginRight: itemIconLabelGap,
          alignItems: 'center',
          justifyContent: 'center',
        },
        label: {
          flex: 1,
          ...fieldTypography('lg'),
          color: colors['text-base-primary'] as string,
        },
        labelDestructive: {
          color: colors['text-danger-primary'] as string,
        },
        labelDisabled: {
          opacity: 0.45,
        },
      }),
    [
      colors,
      itemPadStart,
      itemPadEnd,
      itemPadV,
      itemRowGap,
      itemIconLabelGap,
      selectionIconPx,
      itemRadius,
      menuWidth,
      containerPadH,
      containerPadV,
      sectionGap,
      sectionTitlePadStart,
      sectionTitlePadTop,
      sectionTitlePadBottom,
      sectionTitleColorToken,
      itemPressBgToken,
      typoBase,
    ],
  );

  const sectionRevealStart = useMemo(() => {
    let next = countEgMenuConfirmationRevealRows(confirmation);
    return sections.map((section) => {
      const start = next;
      next += (section.title ? 1 : 0) + section.items.length;
      return start;
    });
  }, [confirmation, sections]);

  const menuScroll = (
    <View collapsable={false} style={styles.innerTrack}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingHorizontal: scrollPadH,
          paddingVertical: scrollPadV,
        }}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        scrollEnabled={needsScroll && !trackActive}
        scrollEventThrottle={16}
        onScroll={(event) => {
          scrollOffsetY.value = event.nativeEvent.contentOffset.y;
        }}
        {...EG_SCROLL_INDICATOR_HIDDEN}
        onContentSizeChange={(_, height) => {
          setContentHeight(height);
          scheduleRebuildHitRects();
        }}
      >
        <GestureDetector gesture={gesture}>
          <View
            ref={(node) => {
              innerRef.current = node as unknown as MenuRowMeasurable | null;
            }}
            style={styles.inner}
            collapsable={false}
            onLayout={scheduleRebuildHitRects}
          >
          {confirmation ? (
            <EgMenuConfirmationPanel
              confirmation={confirmation}
              mode={mode}
              onConfirm={() => onConfirmationConfirm?.()}
            />
          ) : null}
          {confirmation && sections.length > 0 ? <View style={{ height: sectionGap }} /> : null}
          {sections.map((section, sectionIndex) => {
            const revealStart = sectionRevealStart[sectionIndex] ?? 0;
            const itemRevealStart = revealStart + (section.title ? 1 : 0);
            return (
            <View key={section.title ?? `section-${sectionIndex}`}>
              {sectionIndex > 0 ? (
                <EgMenuRevealRow index={revealStart} clock={revealClock}>
                  <View style={{ height: sectionGap }} />
                  <View style={{ paddingHorizontal: dividerInset }}>
                    <EgDivider variant="module" mode={mode} orientation="horizontal" />
                  </View>
                  <View style={{ height: sectionGap }} />
                </EgMenuRevealRow>
              ) : null}
              <View style={styles.section}>
                {section.title ? (
                  <EgMenuRevealRow index={revealStart} clock={revealClock}>
                    <View style={styles.sectionTitleWrap} onLayout={scheduleRebuildHitRects}>
                      <Text style={styles.sectionTitle}>{section.title}</Text>
                    </View>
                  </EgMenuRevealRow>
                ) : null}
                {section.items.map((item, itemIndex) => {
                  const selected = item.id === selectedId;
                  const rowHover = item.id === hoverItemId;
                  return (
                    <View
                      key={item.id}
                      ref={(node) => {
                        if (node) {
                          rowRefs.current.set(item.id, node as unknown as MenuRowMeasurable);
                        } else {
                          rowRefs.current.delete(item.id);
                        }
                      }}
                      collapsable={false}
                      onLayout={scheduleRebuildHitRects}
                      style={itemIndex > 0 ? { marginTop: itemRowGap } : undefined}
                    >
                      <EgMenuRevealRow index={itemRevealStart + itemIndex} clock={revealClock}>
                      <GesturePressable
                        disabled={item.disabled}
                        onPress={() => handleTapItem(item.id)}
                        onPressIn={item.disabled ? undefined : syncGlassPressIn}
                        onPressOut={item.disabled ? undefined : syncGlassPressOut}
                        accessibilityRole="menuitem"
                        accessibilityState={{ selected, disabled: item.disabled }}
                      >
                      <SmoothCornerView
                        radius={itemRadius}
                        style={[
                          styles.row,
                          rowHover ? styles.rowPressed : null,
                          item.disabled ? styles.labelDisabled : null,
                        ]}
                      >
                        {item.icon ? (
                          <View style={styles.iconSlot}>
                            <EgSymbol
                              name={item.icon}
                              size="sm"
                              mode={mode}
                              strokeColorToken={
                                item.destructive ? 'text-danger-primary' : 'text-base-primary'
                              }
                            />
                          </View>
                        ) : null}
                        <Text
                          style={[
                            styles.label,
                            item.destructive ? styles.labelDestructive : null,
                            item.disabled ? styles.labelDisabled : null,
                          ]}
                        >
                          {item.label}
                        </Text>
                        {selected ? (
                          <View style={styles.trailingSelection}>
                            <EgSymbol
                              name={selectionIconName}
                              displayPx={selectionIconPx}
                              fillTone={selectionIconFillTone}
                              mode={mode}
                            />
                          </View>
                        ) : null}
                      </SmoothCornerView>
                      </GesturePressable>
                      </EgMenuRevealRow>
                    </View>
                  );
                })}
              </View>
            </View>
            );
          })}
          </View>
        </GestureDetector>
      </ScrollView>
    </View>
  );

  const nativeMenuLiquidGlass =
    Platform.OS === 'ios' &&
    isIos26OrLater() &&
    isNativeLiquidGlassAvailable() &&
    shouldUseEgGlassNativeStack(EG_GLASS_BOX_PANEL.box);

  const glassNativeInteractive = resolveEgGlassBoxNativeInteractive({ interactive: true });

  const menuContent = (
    <Animated.View style={contentAnimatedStyle}>{menuScroll}</Animated.View>
  );

  return (
    <EgGlassBoxFieldPressLayer enabled pressScaleTier="sm" pressLightTier="low">
      {({ bindings }) => {
        glassPressBindingsRef.current = bindings;
        if (nativeMenuLiquidGlass) {
          /** iOS 26+ · 内容进原生 `GlassView` 壳（含 {@link EgMenuConfirmation} 纯确认态）。 */
          return (
            <EgGlass
              {...EG_GLASS_BOX_PANEL}
              mode={mode}
              interactive={glassNativeInteractive}
              interactivePassthroughChildren
              borderRadiusOverride={itemRadius}
              style={styles.glass}
            >
              {menuContent}
            </EgGlass>
          );
        }
        return (
          <View style={[styles.glass, styles.glassHost]}>
            {/* 玻璃须在内容之下：iOS BlurView 会模糊其背后的一切；内容留在布局流中撑开面板高度。 */}
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <EgGlass
                {...EG_GLASS_BOX_PANEL}
                mode={mode}
                interactive={glassNativeInteractive}
                borderRadiusOverride={itemRadius}
                style={StyleSheet.absoluteFill}
              />
            </View>
            {menuContent}
          </View>
        );
      }}
    </EgGlassBoxFieldPressLayer>
  );
}

export function EgMenuAnchored(props: EgMenuProps) {
  const {
    trigger,
    triggerIcon,
    sections: sectionsProp,
    items,
    selectedId: selectedIdProp,
    defaultSelectedId = 'messages',
    onSelect,
    size = 'md',
    disabled = false,
    mode = 'light',
    testID = 'eg-menu',
    accessibilityLabel,
    placement = 'bottom',
    align = 'start',
    menuWidth = EG_MENU_DEFAULT_WIDTH_PX,
    menuMaxHeight = EG_MENU_DEFAULT_MAX_HEIGHT_PX,
    confirmation,
  } = props;

  const sections = normalizeEgMenuSections({ sections: sectionsProp, items });
  const anchorRef = useRef<MeasurableNode | null>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const reduceMotion = useReducedMotion();
  const [anchor, setAnchor] = useState<EgMenuAnchorRect | null>(null);
  const [panelHeight, setPanelHeight] = useState(200);
  const [innerSelectedId, setInnerSelectedId] = useState(defaultSelectedId);
  const selectedId = selectedIdProp ?? innerSelectedId;
  const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
  const progress = useSharedValue(0);
  const closing = useSharedValue(false);
  const revealElapsedMs = useSharedValue(0);
  const stretchAmountX = useSharedValue(0);
  const stretchAmountY = useSharedValue(0);
  const stretchDirX = useSharedValue(1);
  const stretchDirY = useSharedValue(1);
  const revealRowCount = countEgMenuRevealRows(sections, confirmation);
  const revealTotalMs = menuContentRevealTotalMs(revealRowCount);
  const maxScrollHeight = resolveEgMenuMaxScrollHeight(menuMaxHeight);
  const [measureToken, setMeasureToken] = useState(0);
  const mountedRef = useRef(false);
  /** 首次挂载时等浮层完成布局再起 spring：Modal / blur 挂载占掉的帧不计入动画时钟，几何也已稳定。 */
  const presentPendingRef = useRef(false);

  const bumpMeasureToken = useCallback(() => setMeasureToken((value) => value + 1), []);
  const onDismissed = useCallback(() => {
    mountedRef.current = false;
    setMounted(false);
  }, []);

  const startPresent = useCallback(() => {
    presentPendingRef.current = false;
    const onPresented = (finished?: boolean) => {
      'worklet';
      if (finished) {
        scheduleOnRN(bumpMeasureToken);
      }
    };
    progress.value = reduceMotion
      ? withTiming(1, { duration: REDUCED_MOTION_FADE_MS }, onPresented)
      : withSpring(1, menuInSpringConfig, onPresented);
  }, [bumpMeasureToken, progress, reduceMotion]);

  useEffect(() => {
    closing.value = !open;
    if (open) {
      if (mountedRef.current || anchor == null) {
        mountedRef.current = true;
        setMounted(true);
        startPresent();
        return;
      }
      mountedRef.current = true;
      presentPendingRef.current = true;
      setMounted(true);
      return;
    }
    presentPendingRef.current = false;
    const onSettled = (finished?: boolean) => {
      'worklet';
      if (finished) {
        scheduleOnRN(onDismissed);
      }
    };
    progress.value = reduceMotion
      ? withTiming(0, { duration: REDUCED_MOTION_FADE_MS }, onSettled)
      : withSpring(0, menuOutSpringConfig, onSettled);
  }, [anchor, closing, onDismissed, open, progress, reduceMotion, startPresent]);

  const shellStyles = useMemo(
    () =>
      StyleSheet.create({
        anchor: {
          alignSelf: 'flex-start',
        },
        modalRoot: {
          flex: 1,
        },
        dismissLayer: {
          ...StyleSheet.absoluteFill,
        },
        floater: {
          position: 'absolute',
          width: menuWidth,
          zIndex: 1,
          ...(Platform.OS === 'android' ? { elevation: 8 } : null),
        },
        shell: {
          overflow: 'hidden',
          borderCurve: 'continuous',
        },
        shellNativeLiquid: {
          overflow: 'visible',
        },
        shadow: {
          ...StyleSheet.absoluteFill,
          borderCurve: 'continuous',
        },
      }),
    [menuWidth],
  );

  const openMenu = () => {
    if (disabled) {
      return;
    }
    const node = anchorRef.current;
    if (!node?.measureInWindow) {
      setOpen(true);
      return;
    }
    node.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setOpen(true);
    });
  };

  const closeMenu = () => setOpen(false);

  const pick = (item: EgMenuItem, close = true) => {
    if (item.disabled) {
      return;
    }
    if (selectedIdProp == null) {
      setInnerSelectedId(item.id);
    }
    onSelect?.(item.id, item);
    if (close) {
      closeMenu();
    }
  };

  const handleConfirmationConfirm = () => {
    confirmation?.onConfirm?.();
    closeMenu();
  };

  const handleConfirmationCancel = () => {
    confirmation?.onCancel?.();
    closeMenu();
  };

  const frame =
    anchor != null
      ? resolveEgMenuPanelFrame({
          anchor,
          panelWidth: menuWidth,
          panelHeight,
          windowWidth,
          windowHeight,
          placement,
          align,
        })
      : null;

  const transformOrigin = `${align === 'end' ? 'right' : align === 'center' ? 'center' : 'left'} ${
    placement === 'top' ? 'bottom' : 'top'
  }`;

  const useNativeMenuLiquidGlass = useMemo(
    () =>
      Platform.OS === 'ios' &&
      isIos26OrLater() &&
      isNativeLiquidGlassAvailable() &&
      shouldUseEgGlassNativeStack(EG_GLASS_BOX_PANEL.box),
    [],
  );

  const panelAnimatedStyle = useAnimatedStyle(() => {
    const motion = menuContainerStyle(
      progress.value,
      reduceMotion,
      menuOriginScale,
      closing.value,
    );
    if (!useNativeMenuLiquidGlass) {
      return motion;
    }
    return {
      opacity: 1,
      transform: motion.transform ?? [],
    };
  }, [useNativeMenuLiquidGlass]);

  const glassComposition = useMemo(
    () => resolveGlassBoxCompositionFromPreset(EG_GLASS_BOX_PANEL, mode),
    [mode],
  );
  const panelRadius = glassComposition.borderRadius ?? (mobileTheme.spacing['radius-lg'] as number);
  const roundRadius = menuWidth / 2;
  const nativeGlass = shouldUseEgGlassNativeStack(EG_GLASS_BOX_PANEL.box) && Boolean(getNativeGlassView());
  /** 面板 shell 裁切会盖掉 EgGlass 自身外阴影，外层阴影须与 EgGlass 同规则：原生不叠清晰边，RN 平滑圆角下清晰边走同曲线。 */
  const shadowCurve = nativeGlass ? null : resolveGlassBoxSmoothCurve(menuWidth, panelHeight, panelRadius);
  const edgeOuterShadows = useMemo(
    () => (shadowCurve ? glassComposition.shadows.filter(isGlassBoxEdgeOuterLayer) : []),
    [glassComposition.shadows, shadowCurve],
  );
  const shellShadowStyle = useMemo(
    () =>
      rnGlassBoxOuterShadowHostStyle(
        nativeGlass
          ? glassComposition.shadows.filter((layer) => layer.blurRadius > 0)
          : shadowCurve
            ? glassComposition.shadows.filter((layer) => !isGlassBoxEdgeOuterLayer(layer))
            : glassComposition.shadows,
      ),
    [glassComposition.shadows, nativeGlass, shadowCurve],
  );

  const shellAnimatedStyle = useAnimatedStyle(() => ({
    borderRadius: menuShellRadius(progress.value, roundRadius, panelRadius),
  }));

  const shadowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: menuShadowOpacity(progress.value, reduceMotion, closing.value),
  }));

  /** 0 展开未到内容段 · 1 展开已到内容段 · 2 收回中。展开越过 `MENU_CONTENT_START` 时起逐行显出时钟。 */
  useAnimatedReaction(
    () => (closing.value ? 2 : progress.value >= MENU_CONTENT_START ? 1 : 0),
    (phase, previous) => {
      if (phase === 0) {
        revealElapsedMs.value = 0;
      } else if (phase === 1 && previous === 0) {
        revealElapsedMs.value = withTiming(
          revealTotalMs,
          { duration: revealTotalMs, easing: Easing.linear },
          (finished?: boolean) => {
            'worklet';
            if (finished) {
              scheduleOnRN(bumpMeasureToken);
            }
          },
        );
      }
    },
    [bumpMeasureToken, revealTotalMs],
  );

  const stretch = useMemo<EgMenuStretchState | undefined>(() => {
    if (reduceMotion) {
      return undefined;
    }
    const top = frame?.top ?? 0;
    const left = frame?.left ?? 0;
    return {
      amountX: stretchAmountX,
      amountY: stretchAmountY,
      dirX: stretchDirX,
      dirY: stretchDirY,
      width: menuWidth,
      height: panelHeight,
      centerY: top + panelHeight / 2,
      left,
      top,
      windowWidth,
      windowHeight,
    };
  }, [
    frame?.left,
    frame?.top,
    menuWidth,
    panelHeight,
    reduceMotion,
    windowWidth,
    windowHeight,
    stretchAmountX,
    stretchAmountY,
    stretchDirX,
    stretchDirY,
  ]);

  const stretchAnimatedStyle = useAnimatedStyle(() =>
    menuStretchStyle(
      stretchAmountX.value,
      stretchAmountY.value,
      stretchDirX.value,
      stretchDirY.value,
      menuWidth,
      panelHeight,
    ),
  );

  const revealClock = useMemo<EgMenuRevealClock>(
    () => ({ elapsedMs: revealElapsedMs, reduceMotion }),
    [reduceMotion, revealElapsedMs],
  );

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: menuContentOpacity(progress.value, reduceMotion, closing.value),
  }));

  const triggerAnimatedStyle = useAnimatedStyle(() =>
    menuTriggerStyle(progress.value, reduceMotion, menuTriggerLift, closing.value),
  );

  const triggerCtx = { open: openMenu, disabled };
  const usesDefaultTrigger = props.trigger == null;
  const triggerNode = renderEgMenuTrigger({
    trigger,
    triggerIcon,
    size,
    mode,
    disabled,
    testID,
    accessibilityLabel,
    ctx: triggerCtx,
    nativeMenuHost: false,
  });

  const anchorBody =
    typeof trigger === 'function' || usesDefaultTrigger ? (
      triggerNode
    ) : (
      <Pressable
        disabled={disabled}
        onPress={openMenu}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? 'Menu'}
      >
        {triggerNode}
      </Pressable>
    );

  return (
    <>
      <View
        collapsable={false}
        ref={(node) => {
          anchorRef.current = node as unknown as MeasurableNode;
        }}
        style={shellStyles.anchor}
      >
        <Animated.View style={triggerAnimatedStyle}>{anchorBody}</Animated.View>
      </View>

      {mounted ? (
        <Modal visible={open} transparent animationType="none" onRequestClose={closeMenu}>
          <GestureHandlerRootView
            style={shellStyles.modalRoot}
            pointerEvents={open ? 'box-none' : 'none'}
          >
            <Pressable style={shellStyles.dismissLayer} onPress={closeMenu} accessibilityLabel="关闭菜单" />
            {frame ? (
              <Animated.View
                style={[
                  shellStyles.floater,
                  {
                    top: frame.top,
                    left: frame.left,
                    transformOrigin,
                  },
                  panelAnimatedStyle,
                ]}
                onLayout={(event: LayoutChangeEvent) => {
                  const { height } = event.nativeEvent.layout;
                  setPanelHeight((prev) => (prev === height ? prev : height));
                  if (presentPendingRef.current) {
                    presentPendingRef.current = false;
                    requestAnimationFrame(() => requestAnimationFrame(startPresent));
                  }
                }}
              >
                <Animated.View style={stretchAnimatedStyle}>
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      shellStyles.shadow,
                      { borderRadius: panelRadius },
                      shellShadowStyle,
                      shadowAnimatedStyle,
                    ]}
                  />
                  {shadowCurve ? (
                    <Animated.View
                      pointerEvents="none"
                      style={[StyleSheet.absoluteFill, shadowAnimatedStyle]}
                    >
                      <GlassBoxEdgeOuterLayers
                        layers={edgeOuterShadows}
                        curve={shadowCurve}
                        width={menuWidth}
                        height={panelHeight}
                        radius={panelRadius}
                      />
                    </Animated.View>
                  ) : null}
                  <Animated.View
                    style={[
                      shellStyles.shell,
                      shellAnimatedStyle,
                      useNativeMenuLiquidGlass ? shellStyles.shellNativeLiquid : null,
                    ]}
                  >
                    <EgMenuPanel
                      measureToken={measureToken}
                      sections={sections}
                      confirmation={confirmation}
                      onConfirmationConfirm={handleConfirmationConfirm}
                      onConfirmationCancel={handleConfirmationCancel}
                      selectedId={selectedId}
                      mode={mode}
                      menuWidth={menuWidth}
                      maxScrollHeight={maxScrollHeight}
                      onPick={(item) => pick(item, true)}
                      contentAnimatedStyle={contentAnimatedStyle}
                      revealClock={revealClock}
                      stretch={stretch}
                      menuPanelBounds={
                        frame
                          ? {
                              left: frame.left,
                              top: frame.top,
                              width: menuWidth,
                              height: panelHeight,
                            }
                          : undefined
                      }
                    />
                  </Animated.View>
                </Animated.View>
              </Animated.View>
            ) : null}
          </GestureHandlerRootView>
        </Modal>
      ) : null}
    </>
  );
}