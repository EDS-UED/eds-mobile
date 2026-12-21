import {
  applyMenuTriggerPreviewProps,
  findShowcaseCatalogEntry,
  mergeCatalogPreviewProps,
  resolveRnDocConfig,
  resolveShowcasePreviewComponent,
} from '@/data/components';
import {
  buildTabBarTextDefaultSelectedOptions,
  readTabBarTextTabCount,
} from '@/data/components/tabBarTextCustomizeModel';
import { switchPreviewRemountSuffix } from '@/data/components/switchCustomizeModel';
import { toggleMarkPreviewRemountSuffix } from '@/data/components/toggleMarkCustomizeModel';
import { buttonGlassIconPreviewRemountSuffix } from '@/data/components/buttonGlassCustomizeModel';
import { readTabSegmentCount } from '@/data/components/tabCustomizeModel';
import { showcaseInfraPreviewDefaults } from '@/data/components/showcaseInfraPreviewDefaults';
import type { EgNavBarAction } from '@eds/mobile-components';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShowcaseStackNav } from '@/hooks/useShowcaseStackNav';
import { useShowcaseDev } from '@/hooks/useShowcaseDev';
import { useShowcaseThemeContext } from '@/theme/ShowcaseThemeProvider';
import { useThemedStyles } from '@/hooks/useThemedStyles';
import type { ShowcaseColorMap } from '@/hooks/useShowcaseColors';
import { CustomizePanel } from '@/views/shared/CustomizePanel';
import { CustomizeSlotCardStack } from '@/views/shared/CustomizeSlotCardStack';
import { DocSection } from '@/views/shared/DocSection';
import { InspectSheet } from '@/views/shared/InspectSheet';
import { PropsDocCardList } from '@/views/shared/PropsDocCardList';
import { ShowcaseInspectTarget } from '@/views/shared/ShowcaseInspectTarget';
import { ShowcaseStackScreen } from '@/views/shared/ShowcaseStackScreen';
import { showcasePageBackgroundColor, showcaseTheme as theme } from '@/views/shared/showcaseTheme';
import { UsageSnippetBlock } from '@/views/shared/UsageSnippetBlock';
import { edsSpacing } from '@/views/shared/resolveEdsTheme';
import { MenuSectionsCustomizePanel } from '@/views/components/menu/MenuSectionsCustomizePanel';
import { ShowcaseNavBlurBackdrop } from '@/navigation/ShowcaseNavBlurBackdrop';
import { ShowcasePageScroll } from '@/views/shared/ShowcasePageScroll';
import {
  showcaseComponentPreviewContentStyle,
  showcaseDataListPreviewContentStyle,
  showcasePopoverPreviewContentStyle,
  showcaseSegmentedControlPreviewContentStyle,
  showcaseSplitPreviewContentStyle,
  showcaseTogglePreviewContentStyle,
} from '@/views/shared/showcaseComponentPreviewCanvas';
import { resolveShowcaseComponentAnnotation } from '@/data/components/resolveShowcaseComponentAnnotation';
import { ShowcaseComponentAnnotation } from '@/views/shared/ShowcaseComponentAnnotation';

function createComponentDetailStyles(
  colors: ShowcaseColorMap,
  nativeStackNav: boolean,
  dataListPreview: boolean,
  segmentedControlPreview: boolean,
  togglePreview: boolean,
  popoverPreview: boolean,
  splitPreview: boolean,
) {
  const pageBg = showcasePageBackgroundColor(colors);
  return StyleSheet.create({
  /** iOS 26+ 系统 scroll edge — 勿在 ScrollView 外包带底色 View（`contentStyle` 已设色）。 */
    scrollRoot: {
      flex: 1,
      ...(nativeStackNav ? null : { backgroundColor: pageBg }),
    },
    previewContent: dataListPreview
      ? showcaseDataListPreviewContentStyle
      : splitPreview
        ? showcaseSplitPreviewContentStyle
        : segmentedControlPreview
          ? showcaseSegmentedControlPreviewContentStyle
          : togglePreview
            ? showcaseTogglePreviewContentStyle
            : popoverPreview
              ? showcasePopoverPreviewContentStyle
              : showcaseComponentPreviewContentStyle,
    missing: {
      fontSize: 14,
      color: colors['text-base-secondary'] as string,
      textAlign: 'center',
    },
  });
}

export function ComponentDetailView() {
  const insets = useSafeAreaInsets();
  const { slug: slugParam } = useLocalSearchParams<{ slug: string }>();
  const slug = slugParam ?? '';
  const entry = findShowcaseCatalogEntry(slug);
  const doc = resolveRnDocConfig(slug, entry?.exportName);
  const exportName = entry?.exportName ?? doc?.componentTag ?? slug;
  const displayName = doc?.componentTag ?? exportName;
  const { mode, setMode, clearPinned } = useShowcaseDev();

  const onToggleInspectMode = useCallback(() => {
    if (mode === 'inspect') {
      clearPinned();
      setMode('preview');
      return;
    }
    setMode('inspect');
  }, [clearPinned, mode, setMode]);

  const inspectNavAction = useMemo<EgNavBarAction>(
    () => ({
      kind: 'text',
      label: mode === 'inspect' ? 'Preview' : 'Inspect',
      accessibilityLabel: mode === 'inspect' ? '返回预览模式' : 'Inspect 模式',
      onPress: onToggleInspectMode,
    }),
    [mode, onToggleInspectMode],
  );

  const {
    onScroll,
    scrollEventThrottle,
    stackScreenOptions,
    nativeStackNav,
    rnNavBar,
    rnScrollPaddingTop,
  } = useShowcaseStackNav(displayName, { showRight: true, right: inspectNavAction });
  const styles = useThemedStyles((c) =>
    createComponentDetailStyles(
      c,
      nativeStackNav,
      exportName === 'EgDataList',
      exportName === 'EgSegmentedControl',
      exportName === 'EgTab' ||
        exportName === 'EgToggle' ||
        exportName === 'EgInputCode' ||
        exportName === 'EgInput',
      exportName === 'EgPopovers' || exportName === 'EgLocate',
      exportName === 'EgSearch' ||
        exportName === 'EgToast' ||
        exportName === 'EgStatusCard' ||
        exportName === 'EgNavBar' ||
        exportName === 'EgTabBar' ||
        exportName === 'EgCregisTabBar' ||
        exportName === 'EgInputControl',
    ),
  );
  const scrollBottomExtra =
    Math.max(insets.bottom, edsSpacing('spacing-3')) +
    theme.layout.pageInset +
    (mode === 'inspect' ? 160 : 0);

  const { colorTheme } = useShowcaseThemeContext();
  const PreviewComponent = resolveShowcasePreviewComponent(exportName);

  const [customize, setCustomize] = useState<Record<string, unknown>>(
    () => doc?.customizeDefaults ?? {},
  );
  const applyCustomizeChange = (next: Record<string, unknown>) => {
    setCustomize((prev) => ({ ...prev, ...next }));
  };
  const [measuredLayout, setMeasuredLayout] = useState<string[]>([]);

  const previewProps = useMemo(() => {
    const previewMode =
      customize.mode === 'light' || customize.mode === 'dark' ? customize.mode : colorTheme;

    if (!entry) {
      return { testID: slug, mode: previewMode, ...customize };
    }
    const infraDefaults = showcaseInfraPreviewDefaults(slug);
    if (infraDefaults) {
      const merged = { mode: previewMode, testID: slug, ...infraDefaults, ...customize };
      return entry ? applyMenuTriggerPreviewProps(entry, merged) : merged;
    }
    return mergeCatalogPreviewProps(entry, customize, previewMode);
  }, [colorTheme, customize, entry, slug]);

  const previewRemountKey = useMemo(() => {
    if (!entry) {
      return slug;
    }
    if (
      entry.exportName === 'EgTab' ||
      entry.exportName === 'EgToggle' ||
      entry.exportName === 'EgSegmentedControl'
    ) {
      return entry.exportName === 'EgSegmentedControl'
        ? `${entry.slug}-${readTabSegmentCount(customize)}-${String(customize.size ?? 'lg')}-${String(customize.widthMode ?? 'hug')}-${String(customize.forceRnImplementation)}`
        : `${entry.slug}-${readTabSegmentCount(customize)}-${String(customize.size ?? 'lg')}-${String(customize.widthMode ?? 'hug')}`;
    }
    if (entry.exportName === 'EgDataList') {
      return `${entry.slug}-${String(customize.rowCount ?? '1')}-${String(customize.graphicEnabled)}-${String(customize.graphicType)}-${String(customize.primaryWeight)}-${String(customize.primaryTagEnabled)}-${String(customize.subBoldSegment)}-${String(customize.widgetEnabled)}-${String(customize.widgetShowTime)}-${String(customize.widgetShowTag)}-${String(customize.widgetShowAmount)}-${String(customize.widgetSlotEnabled)}-${String(customize.widgetShowCustom)}-${String(customize.widgetShowSwitch)}-${String(customize.widgetShowArrow)}-${String(customize.widgetShowMessage)}-${String(customize.widgetShowRedDot)}-${String(customize.interactive)}-${String(customize.pressHapticEnabled)}-${String(customize.touchGestureEnabled)}`;
    }
    if (entry.exportName === 'EgItem') {
      return `${entry.slug}-${String(customize.labelWeight ?? 'medium')}`;
    }
    if (entry.exportName === 'EgTabBarText') {
      return `${entry.slug}-${readTabBarTextTabCount(customize)}-${String(customize.defaultSelectedIndex ?? '0')}`;
    }
    if (entry.exportName === 'EgGlassCapsule') {
      return `${entry.slug}-${buttonGlassIconPreviewRemountSuffix(customize)}`;
    }
    if (entry.exportName === 'EgSwitch') {
      return `${entry.slug}-${switchPreviewRemountSuffix(customize)}-${String(customize.forceRnImplementation)}`;
    }
    if (
      entry.exportName === 'EgCheckbox' ||
      entry.exportName === 'EgRadio' ||
      entry.exportName === 'EgDecide'
    ) {
      return `${entry.slug}-${toggleMarkPreviewRemountSuffix(customize)}`;
    }
    return entry.slug;
  }, [customize, entry, slug]);

  const customizeControls = useMemo(() => {
    const controls = doc?.customizeControls ?? [];
    if (exportName !== 'EgTabBarText') {
      return controls;
    }
    const count = readTabBarTextTabCount(customize);
    return controls.map((control) => {
      if (control.kind === 'select' && control.key === 'defaultSelectedIndex') {
        return { ...control, options: buildTabBarTextDefaultSelectedOptions(count) };
      }
      return control;
    });
  }, [customize, doc?.customizeControls, exportName]);

  const usageCode = useMemo(() => {
    if (doc?.buildUsageSnippet) {
      return doc.buildUsageSnippet(customize);
    }
    return `<${doc?.componentTag ?? exportName} />`;
  }, [customize, doc, exportName]);

  const styleLines = useMemo(() => {
    const lines = Object.entries(customize)
      .filter(([, value]) => value !== undefined && value !== '')
      .map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
    if (measuredLayout.length > 0) {
      return [...lines, ...measuredLayout.map((line) => `measured ${line}`)];
    }
    return lines;
  }, [customize, measuredLayout]);

  return (
    <ShowcaseStackScreen>
      <Stack.Screen options={stackScreenOptions} />
      {rnNavBar}
      <ShowcaseNavBlurBackdrop>
        <ShowcasePageScroll
          nativeStackNav={nativeStackNav}
          rnScrollPaddingTop={rnScrollPaddingTop}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
          withTabBarInset={false}
          docSectionStack
          bottomInsetReplacesPagePadding
          bottomInsetExtra={scrollBottomExtra}
          style={styles.scrollRoot}
        >
          <DocSection title="预览" previewScreenFrame>
            <View style={styles.previewContent}>
              <ShowcaseInspectTarget
                inspect={{
                  label: exportName,
                  styleLines,
                  motionLines: ['preset: —', 'scene: —'],
                }}
                onMeasuredLayout={setMeasuredLayout}
              >
                {PreviewComponent ? (
                  <PreviewComponent key={previewRemountKey} {...previewProps} />
                ) : (
                  <Text style={styles.missing}>No export registered for {exportName}</Text>
                )}
              </ShowcaseInspectTarget>
            </View>
          </DocSection>

          <DocSection title="定制" egItemGroupFrame>
            {doc?.customizeLayout === 'menu-sections' ? (
              <MenuSectionsCustomizePanel state={customize} onChange={applyCustomizeChange} />
            ) : (
              <CustomizePanel
                controls={customizeControls}
                state={customize}
                onChange={applyCustomizeChange}
              />
            )}
          </DocSection>

          {doc?.customizeSlotCards?.length ? (
            <DocSection title={doc.customizeSlotSectionTitle ?? '插槽'} slotStack>
              <CustomizeSlotCardStack
                cardControls={doc.customizeSlotCards}
                state={customize}
                onChange={applyCustomizeChange}
              />
            </DocSection>
          ) : null}

          {doc?.customizeSlotControls?.length ? (
            <DocSection title="插槽" egItemGroupFrame>
              <CustomizePanel
                sectionDividers
                controls={doc.customizeSlotControls}
                state={customize}
                onChange={applyCustomizeChange}
              />
            </DocSection>
          ) : null}

          <DocSection title="用法">
            <UsageSnippetBlock
              importCode={
                doc?.importCode ?? `import { ${exportName} } from '@eds/mobile-components';`
              }
              usageCode={usageCode}
            />
          </DocSection>

          <DocSection title="组件 API" cardPadding="none">
            <PropsDocCardList rows={doc?.propRows ?? []} />
          </DocSection>

          <DocSection title="注释">
            <ShowcaseComponentAnnotation
              doc={resolveShowcaseComponentAnnotation(entry, exportName)}
            />
          </DocSection>
        </ShowcasePageScroll>
      </ShowcaseNavBlurBackdrop>

      <InspectSheet />
    </ShowcaseStackScreen>
  );
}
