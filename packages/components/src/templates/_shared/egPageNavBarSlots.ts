import type { EgNavBarAction } from '../../organisms/tab-bar/nav-bar/EgNavBar.types.js';
import type {
  EgSplitPageNavBar,
  EgSplitPageNavBarSystemAction,
} from '../split-page/EgSplitPage.types.js';

export type EgPageNavBarSlots = {
  toolbar: EgNavBarAction[];
  leading: EgNavBarAction[];
  center: EgNavBarAction[];
  trailing: EgNavBarAction[];
};

const EMPTY_SLOTS: EgPageNavBarSlots = { toolbar: [], leading: [], center: [], trailing: [] };

function isRailAction(action: EgNavBarAction): boolean {
  return (action.kind ?? 'icon') === 'icon';
}

function systemAction(
  action: EgSplitPageNavBarSystemAction | undefined,
  icon: string,
  label: string,
): EgNavBarAction | null {
  if (!action) return null;
  return {
    kind: 'icon',
    icon,
    accessibilityLabel: action.accessibilityLabel ?? label,
    disabled: action.disabled,
    onPress: action.onPress,
  };
}

/**
 * 顶栏操作分流（与 `EgSplitPage` 同规则）— 有工具栏时：返回 → 关闭 → `toolbar` 操作入侧栏；
 * 无工具栏（竖屏）时：返回栏左；仅关闭（无返回）时关闭栏左；返回 + 关闭时关闭栏右。
 */
export function resolveEgPageNavBarSlots(
  nav: EgSplitPageNavBar | null | undefined,
  inRail: boolean,
): EgPageNavBarSlots {
  if (!nav) return EMPTY_SLOTS;
  const slots: EgPageNavBarSlots = { toolbar: [], leading: [], center: [], trailing: [] };
  const back = systemAction(nav.back, 'eds-arrow-left-ios', '返回');
  const close = systemAction(nav.close, 'eds-close', '关闭');
  if (back) (inRail ? slots.toolbar : slots.leading).push(back);
  if (close && inRail) slots.toolbar.push(close);
  if (close && !inRail && !back) slots.leading.push(close);
  for (const { placement = 'toolbar', ...action } of nav.actions ?? []) {
    if (placement === 'leading') slots.leading.push(action);
    else if (placement === 'center') slots.center.push(action);
    else if (placement === 'trailing') slots.trailing.push(action);
    else if (inRail && isRailAction(action)) slots.toolbar.push(action);
    else slots.trailing.push(action);
  }
  if (close && !inRail && back) slots.trailing.push(close);
  return slots;
}