import { Pressable, StyleSheet, View } from 'react-native';

import { EgGlass } from '../../atoms/glass/EgGlass.js';
import { EG_GLASS_BOX_PANEL } from '../../atoms/glass/egGlassBoxPresets.js';
import { EgSymbol } from '../../atoms/_shared/symbol/EgSymbol.js';
import { egButtonGlassIconMinSize } from '../../molecules/button/button-glass/_shared/resolveEgGlassCapsuleShellStyle.js';
import { renderTabBarItemSymbol } from '../../organisms/tab-bar/_shared/renderTabBarItemSymbol.js';
import {
  TAB_BAR_ICON_SIZE,
  TAB_BAR_INNER_PADDING,
  TAB_BAR_PILL_RADIUS,
} from '../../organisms/tab-bar/_shared/tabBarMetrics.js';
import { DEFAULT_TAB_BAR_ITEMS, useEgTabBarController } from '../../organisms/tab-bar/_shared/useEgTabBarController.js';
import type { ThemeMode } from '../../theme/index.js';
import type { EgSplitPageTabBar } from './EgSplitPage.types.js';

/**
 * 侧边控制栏 Tab（HIG iPhone Duo Vertical controls）— 竖排 icon、无文案（文案作无障碍标签）；
 * 数据 / 选中 / 材质与 EgTabBar 同源（`glass-tabbar-box` · `event-focus` 选中底）。
 */
export function EgSplitPageRailTabBar({
  tabBar,
  mode,
  testID,
}: {
  tabBar: EgSplitPageTabBar;
  mode: ThemeMode;
  testID?: string;
}) {
  const { items, selectedIndex, selectionFill, selectIndex, disabled } = useEgTabBarController({
    ...tabBar,
    mode,
    pressScale: false,
    followDrag: false,
  });
  const selectionAccent = tabBar.selectionAccent ?? 'brand';
  const itemSize = egButtonGlassIconMinSize();
  const list = items.length > 0 ? items : DEFAULT_TAB_BAR_ITEMS;

  return (
    <EgGlass {...EG_GLASS_BOX_PANEL} mode={mode} style={styles.glass} testID={testID}>
      <View style={styles.track} accessibilityRole="tablist" accessibilityLabel="TabBar">
        {list.map((item, index) => {
          const selected = index === selectedIndex;
          const icon =
            item.icon ??
            (item.symbolName ? (
              renderTabBarItemSymbol({
                symbolName: item.symbolName,
                symbolNameSelected: item.symbolNameSelected,
                selected,
                mode,
                selectionAccent,
              })
            ) : (
              <EgSymbol
                name="eds-square"
                mode={mode}
                size={TAB_BAR_ICON_SIZE}
                strokeColorToken={selected ? 'stroke-color-brand' : 'stroke-base-primary'}
              />
            ));
          return (
            <Pressable
              key={item.key}
              accessibilityRole="tab"
              accessibilityState={{ selected, disabled }}
              accessibilityLabel={item.accessibilityLabel ?? item.label}
              disabled={disabled}
              onPress={() => selectIndex(index)}
              testID={testID ? `${testID}-item-${item.key}` : undefined}
              style={[
                styles.item,
                { width: itemSize, height: itemSize },
                selected ? { backgroundColor: selectionFill } : null,
              ]}
            >
              {icon}
            </Pressable>
          );
        })}
      </View>
    </EgGlass>
  );
}

const styles = StyleSheet.create({
  glass: {
    borderRadius: TAB_BAR_PILL_RADIUS,
  },
  track: {
    padding: TAB_BAR_INNER_PADDING,
    alignItems: 'center',
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: TAB_BAR_PILL_RADIUS,
  },
});
