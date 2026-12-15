import { createContext, useCallback, useContext, useId } from 'react';

import { mobileTheme } from '../theme/index.js';

/** 分栏辅栏列表行外缘距栏边 · `spacing-5`（20px）。 */
export const EG_SPLIT_AUXILIARY_LIST_INSET = mobileTheme.spacing['spacing-5'] as number;

export type EgSplitAuxiliaryFocusStore = {
  focusedKey: string | null;
  focus: (key: string) => void;
};

/** `EgSplitPage` 并排（split / overlay）时的辅栏；单列与栏外为 null。 */
export const EgSplitAuxiliaryFocusContext = createContext<EgSplitAuxiliaryFocusStore | null>(null);

export function useIsEgSplitAuxiliary(): boolean {
  return useContext(EgSplitAuxiliaryFocusContext) != null;
}

/** 并排辅栏内点按即选中（`event-focus`）；显式 `focused` 优先。 */
export function useEgSplitAuxiliaryRowFocus(focusedProp: boolean | undefined) {
  const store = useContext(EgSplitAuxiliaryFocusContext);
  const key = useId();
  const markFocused = useCallback(() => store?.focus(key), [store, key]);
  return {
    inAuxiliary: store != null,
    focused: focusedProp ?? (store != null && store.focusedKey === key),
    markFocused,
  };
}
