import type { RefObject } from 'react';
import { Keyboard } from 'react-native';

import type { EgFieldInputRef } from '../../../_shared/props.js';

let dismissLocked = false;
let dismissUnlockBound = false;

function bindDismissUnlock() {
  if (dismissUnlockBound) {
    return;
  }
  dismissUnlockBound = true;
  Keyboard.addListener('keyboardDidHide', () => {
    dismissLocked = false;
  });
}

/** 勾选收键盘期间禁止再 `focus()`，避免 hold 把键盘抢回来。 */
export function lockEgFieldFocusForDismiss() {
  dismissLocked = true;
  bindDismissUnlock();
}

/**
 * iOS 键盘附加条点导航：须立刻 `focus()` 下一字段。
 * 延迟到 rAF 时键盘已开始收起，accessory 会一起关掉。
 */
export function scheduleEgFieldFocus(ref: RefObject<EgFieldInputRef | null>) {
  if (dismissLocked) {
    return;
  }
  ref.current?.focus();
}

/**
 * 键盘已收、TextInput 仍占 first responder 时，再 `focus()` 不会弹键盘。
 * 先 `blur()` 再 `focus()` 才能重新成为可输入态。
 */
export function restoreEgFieldFocus(ref: RefObject<EgFieldInputRef | null>) {
  const field = ref.current;
  if (!field) {
    return;
  }
  field.blur?.();
  field.focus();
}
