import { StyleSheet, Text, View, type TextStyle } from 'react-native';

import { EgNavBarActionView } from '../../organisms/tab-bar/nav-bar/EgNavBarActionView.js';
import type { EgNavBarAction } from '../../organisms/tab-bar/nav-bar/EgNavBar.types.js';
import { EG_NAV_BAR_TITLE_GAP } from '../../organisms/tab-bar/nav-bar/egNavBarMetrics.js';
import { presetTitle } from '../../shared/typographyStyles.js';
import { getThemeColors, mobileTheme, type ThemeMode } from '../../theme/index.js';
import type { EgSplitPageNavBarTitleAlign } from '../split-page/EgSplitPage.types.js';
import type { EgPageNavBarSlots } from './egPageNavBarSlots.js';

const BAR_GROUP_GAP = mobileTheme.spacing['spacing-2'] as number;

export const egPageNavBarUiStyles = StyleSheet.create({
  barRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: BAR_GROUP_GAP,
    marginRight: -EG_NAV_BAR_TITLE_GAP,
  },
  barGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: BAR_GROUP_GAP,
    minWidth: 0,
  },
  barGroupFill: {
    flex: 1,
  },
  barGroupEnd: {
    justifyContent: 'flex-end',
  },
  barTitle: {
    flexShrink: 1,
  },
  navFollow: { ...StyleSheet.absoluteFill },
  chromeRoot: {
    flex: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  chromeMain: {
    flex: 1,
    overflow: 'hidden',
  },
  chromeInner: {
    flex: 1,
  },
});

/** 顶栏内容行 — 左 / 中 / 右；与 `EgSplitPage` 栏顶栏同布局。 */
export function EgPageNavBarContent({
  title,
  titleAlign,
  titleStyle = presetTitle(),
  slots,
  mode,
  testID,
}: {
  title?: string;
  titleAlign: EgSplitPageNavBarTitleAlign;
  titleStyle?: TextStyle;
  slots: EgPageNavBarSlots;
  mode: ThemeMode;
  testID?: string;
}) {
  const styles = egPageNavBarUiStyles;
  const titleNode =
    title && titleAlign !== 'none' ? (
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        ellipsizeMode="tail"
        style={[titleStyle, styles.barTitle, { color: getThemeColors(mode)['text-base-primary'] as string }]}
      >
        {title}
      </Text>
    ) : null;
  const actions = (list: EgNavBarAction[], group: string) =>
    list.map((action, index) => (
      <EgNavBarActionView
        key={`${group}-${index}`}
        action={action}
        mode={mode}
        testID={testID ? `${testID}-${group}-${index}` : undefined}
      />
    ));
  const hasCenter = slots.center.length > 0 || (titleNode != null && titleAlign === 'center');
  const trailingTitle = !hasCenter && titleNode != null && titleAlign === 'trailing';
  return (
    <View style={styles.barRow} pointerEvents="box-none">
      <View style={[styles.barGroup, hasCenter || !trailingTitle ? styles.barGroupFill : null]} pointerEvents="box-none">
        {actions(slots.leading, 'leading')}
        {titleAlign === 'leading' ? titleNode : null}
      </View>
      {hasCenter ? (
        <View style={styles.barGroup} pointerEvents="box-none">
          {titleAlign === 'center' ? titleNode : null}
          {actions(slots.center, 'center')}
        </View>
      ) : null}
      <View
        style={[styles.barGroup, styles.barGroupEnd, hasCenter || trailingTitle ? styles.barGroupFill : null]}
        pointerEvents="box-none"
      >
        {titleAlign === 'trailing' ? titleNode : null}
        {actions(slots.trailing, 'trailing')}
      </View>
    </View>
  );
}