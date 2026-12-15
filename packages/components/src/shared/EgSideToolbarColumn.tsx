import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { EgGlassCapsule } from '../molecules/button/button-glass/EgGlassCapsule.js';
import { EgGlassCapsuleDirectionContext } from '../molecules/button/button-glass/_shared/egGlassCapsuleDirection.js';
import type { EgNavBarAction } from '../organisms/tab-bar/nav-bar/EgNavBar.types.js';
import { mobileTheme, type ThemeMode } from '../theme/index.js';
import { EG_SIDE_TOOLBAR_ACTIONS_TOP, EG_SIDE_TOOLBAR_CENTER_FROM_EDGE } from './sideToolbar.js';

const ACTION_GAP = mobileTheme.spacing['spacing-3'] as number;
const PADDING_BOTTOM = mobileTheme.spacing['spacing-4'] as number;

function ActionButtons({ action, mode }: { action: EgNavBarAction; mode: ThemeMode }) {
  const icons =
    action.iconCount === 2 && action.iconLayout !== 'combined' ? [action.icon, action.iconAlt] : [action.icon];
  return (
    <>
      {icons.map((icon, index) => (
        <EgGlassCapsule
          key={index}
          kind="icon"
          icon={icon}
          iconCount={action.iconCount === 2 && action.iconLayout === 'combined' ? 2 : 1}
          iconAlt={action.iconLayout === 'combined' ? action.iconAlt : undefined}
          size={action.size ?? 'md'}
          mode={mode}
          disabled={action.disabled}
          onPress={action.onPress}
          accessibilityLabel={action.accessibilityLabel}
        />
      ))}
    </>
  );
}

/**
 * 侧边工具栏竖排（HIG iPhone Duo Vertical controls）— 操作顶对齐系统状态区下方，TabBar 等 `footer` 贴底；
 * 合并胶囊随宿主垂直排列（`EgGlassCapsuleDirectionContext`）；
 * 位置 / 间距 / 中线锁定系统实测值，调用方不可改。
 */
export function EgSideToolbarColumn({
  edge,
  width,
  insets,
  actions,
  footer,
  mode,
  testID,
}: {
  edge: 'left' | 'right';
  width: number;
  insets: { top: number; bottom: number };
  actions: EgNavBarAction[];
  footer?: ReactNode;
  mode: ThemeMode;
  testID?: string;
}) {
  /** 内容中线对齐系统状态区 / 系统 Tab — 贴屏边一侧补内距把中线推到 `EG_SIDE_TOOLBAR_CENTER_FROM_EDGE`。 */
  const edgePadding = Math.max(0, 2 * EG_SIDE_TOOLBAR_CENTER_FROM_EDGE - width);
  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.column,
        {
          width,
          paddingTop: insets.top + EG_SIDE_TOOLBAR_ACTIONS_TOP,
          paddingBottom: insets.bottom + PADDING_BOTTOM,
          [edge === 'left' ? 'paddingLeft' : 'paddingRight']: edgePadding,
        },
      ]}
      testID={testID}
    >
      <EgGlassCapsuleDirectionContext.Provider value="vertical">
        <View style={styles.group}>
          {actions.map((action, index) => (
            <ActionButtons key={index} action={action} mode={mode} />
          ))}
        </View>
      </EgGlassCapsuleDirectionContext.Provider>
      {footer ? <View style={styles.group}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  group: {
    alignItems: 'center',
    gap: ACTION_GAP,
  },
});
