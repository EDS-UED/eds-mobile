import {
  EgSearch,
  GlassBlurBackdrop,
  GlassBlurScope,
  type ThemeMode,
} from '@eds/mobile-components';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { buildSearchDemoParams } from '@/data/components/searchDemoParams';
import { useShowcaseColors } from '@/hooks/useShowcaseColors';
import {
  ShowcasePreviewLaunchBlock,
  ShowcasePreviewSplitHost,
  ShowcasePreviewSplitUpper,
} from '@/views/shared/ShowcasePreviewSplitLayout';
import { GlassBoxPreviewBackdropGradient } from '@/views/tokens/glassBoxPreviewBackdrop';
import { GLASS_BOX_BACKDROP_ORB_PX } from '@/views/tokens/glassBoxPreviewMetrics';

const SEARCH_PREVIEW_EVENTS = ['default', 'tap', 'entering', 'done', 'disable'] as const;
type SearchPreviewEvent = (typeof SEARCH_PREVIEW_EVENTS)[number];

function resolveSearchPreviewEvent(raw: unknown): SearchPreviewEvent {
  const value = typeof raw === 'string' ? raw : 'default';
  return (SEARCH_PREVIEW_EVENTS as readonly string[]).includes(value)
    ? (value as SearchPreviewEvent)
    : 'default';
}

const SEARCH_EVENT_HINT: Record<SearchPreviewEvent, string> = {
  default: '默认',
  tap: '点击',
  entering: '输入中',
  done: '已输入',
  disable: '禁用',
};

/** EgSearch 详情 — 上：Customize 态组件；下：全屏底栏搜索交互。 */
export function ShowcaseEgSearchPreview(props: Record<string, unknown>) {
  const mode: ThemeMode = props.mode === 'dark' ? 'dark' : 'light';
  const colors = useShowcaseColors();
  const rawEvent = resolveSearchPreviewEvent(props.event);
  const placeholder = typeof props.placeholder === 'string' ? props.placeholder : 'Search';
  const defaultValue = typeof props.defaultValue === 'string' ? props.defaultValue : '';
  const disabled = props.disabled === true || rawEvent === 'disable';
  const event = rawEvent === 'disable' ? 'default' : rawEvent;
  const testID = typeof props.testID === 'string' ? props.testID : undefined;

  const demoHint = useMemo(() => {
    const eventLabel = SEARCH_EVENT_HINT[event];
    const placeholderBit = placeholder ? `占位「${placeholder}」` : '占位 Search';
    return `${placeholderBit} · ${eventLabel} · EdsSemanticAnima('offset' | 'deform')`;
  }, [event, placeholder]);

  const openDemo = () => {
    router.push({
      pathname: '/(components)/search-demo',
      params: buildSearchDemoParams(props),
    });
  };

  const colorOrb = <GlassBoxPreviewBackdropGradient colors={colors} />;

  return (
    <ShowcasePreviewSplitHost testID={testID}>
      <ShowcasePreviewSplitUpper>
        <GlassBlurScope>
          <View style={styles.previewStack}>
            {Platform.OS === 'android' ? (
              <GlassBlurBackdrop style={styles.orbHost}>
                {colorOrb}
              </GlassBlurBackdrop>
            ) : (
              <View pointerEvents="none" style={styles.orbHost}>
                {colorOrb}
              </View>
            )}
            <View style={styles.searchShell}>
              <EgSearch
                mode={mode}
                event={event}
                placeholder={placeholder}
                defaultValue={defaultValue}
                disabled={disabled}
                style={styles.searchChromeReset}
                testID={testID ?? 'input-search'}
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
  orbHost: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 0,
    overflow: 'visible',
  },
  searchShell: {
    zIndex: 1,
    alignSelf: 'stretch',
    justifyContent: 'center',
    minHeight: GLASS_BOX_BACKDROP_ORB_PX,
    overflow: 'visible',
  },
  searchChromeReset: {
    marginTop: 0,
    marginBottom: 0,
    marginRight: 0,
  },
});