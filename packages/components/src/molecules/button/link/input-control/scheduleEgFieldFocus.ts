import type { RefObject } from 'react';

import type { EgFieldInputRef } from '../../../_shared/props.js';

/** iOS 键盘附加条点导航时先 blur 再 focus · 双 rAF 避免 accessory 被收起。 */
export function scheduleEgFieldFocus(ref: RefObject<EgFieldInputRef | null>) {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      ref.current?.focus();
    });
  });
}