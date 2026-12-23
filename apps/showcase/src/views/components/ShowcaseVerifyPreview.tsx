import type { ThemeMode } from '@eds/mobile-components';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  buildVerifyDemoParams,
  parseVerifyDemoParams,
} from '@/data/components/verifyDemoParams';
import {
  verifyCustomizeControls,
  verifyCustomizeDefaults,
} from '@/data/components/verifyCustomizeModel';
import { ShowcasePagePopOverlay } from '@/views/animations/ShowcasePagePopOverlay';
import { ShowcaseCardRow } from '@/views/shared/ShowcaseCardRow';
import { ShowcaseVerifyDemoStack } from '@/views/components/ShowcaseVerifyDemoView';
import { showcaseTheme } from '@/views/shared/showcaseTheme';

type ShowcaseVerifyPreviewProps = Record<string, unknown> & {
  mode?: ThemeMode;
};

function resolveVerifyPreviewHint(props: Record<string, unknown>): string {
  const type = String(props.type ?? verifyCustomizeDefaults.type);
  const state = String(props.state ?? verifyCustomizeDefaults.state);
  const typeControl = verifyCustomizeControls.find((control) => control.key === 'type');
  const stateControl = verifyCustomizeControls.find((control) => control.key === 'state');
  const typeLabel =
    typeControl?.kind === 'select'
      ? typeControl.options.find((option) => option.value === type)?.label ?? type
      : type;
  const stateLabel =
    stateControl?.kind === 'select'
      ? stateControl.options.find((option) => option.value === state)?.label ?? state
      : state;
  return `${typeLabel} · ${stateLabel} · EgPagePop 全屏演示`;
}

/**
 * EgVerify 详情预览 — 与 EgPagePop 同构：窗口浮层承载内层 page-pop 栈。
 * 不走 native stack `verify-demo`，避免 iOS 26+ 宿主先压暗再揭开。
 */
export function ShowcaseVerifyPreview(props: ShowcaseVerifyPreviewProps) {
  const hint = useMemo(() => resolveVerifyPreviewHint(props), [props]);
  const demo = useMemo(
    () => parseVerifyDemoParams(buildVerifyDemoParams(props)),
    [props],
  );
  const [open, setOpen] = useState(false);
  const [overlayReady, setOverlayReady] = useState(false);

  useEffect(() => {
    if (!open) setOverlayReady(false);
  }, [open]);

  return (
    <View style={styles.host} testID={typeof props.testID === 'string' ? props.testID : undefined}>
      <ShowcaseCardRow title="预览" hint={hint} onPress={() => setOpen(true)} />
      <ShowcasePagePopOverlay
        visible={open}
        onShow={() => setOverlayReady(true)}
        onRequestClose={() => setOpen(false)}
      >
        <ShowcaseVerifyDemoStack
          demo={demo}
          ready={overlayReady}
          onExit={() => setOpen(false)}
        />
      </ShowcasePagePopOverlay>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    gap: showcaseTheme.layout.cardGap,
  },
});
