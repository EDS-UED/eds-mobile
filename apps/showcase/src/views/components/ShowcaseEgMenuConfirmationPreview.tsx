import { EgMenuConfirmation } from '@eds/mobile-components';
import type { ThemeMode } from '@eds/mobile-components';

import {
  menuConfirmationButtonPresetCustom,
  menuConfirmationCustomizeDefaults,
} from '@/data/components/menuConfirmationCustomizeModel';

type ShowcaseEgMenuConfirmationPreviewProps = Record<string, unknown>;

/** Menu · Confirmation 详情 Live — 插槽触发器 · 场景锁定 Md 按钮样式。 */
export function ShowcaseEgMenuConfirmationPreview(props: ShowcaseEgMenuConfirmationPreviewProps) {
  const mode: ThemeMode = props.mode === 'dark' ? 'dark' : 'light';
  const buttonPreset =
    props.buttonPreset === menuConfirmationButtonPresetCustom
      ? menuConfirmationButtonPresetCustom
      : menuConfirmationCustomizeDefaults.buttonPreset;

  const confirmLabel =
    buttonPreset === menuConfirmationButtonPresetCustom &&
    typeof props.confirmLabel === 'string'
      ? props.confirmLabel
      : String(menuConfirmationCustomizeDefaults.confirmLabel);

  return (
    <EgMenuConfirmation
      mode={mode}
      placement={props.placement === 'top' ? 'top' : 'bottom'}
      align={props.align === 'center' || props.align === 'end' ? props.align : 'start'}
      primaryText={typeof props.primaryText === 'string' ? props.primaryText : undefined}
      secondaryText={typeof props.secondaryText === 'string' ? props.secondaryText : undefined}
      showPrimaryText={props.showPrimaryText !== false}
      showSecondaryText={props.showSecondaryText !== false}
      showButtons={props.showButtons !== false}
      confirmLabel={confirmLabel}
      trigger={props.trigger as never}
      testID={typeof props.testID === 'string' ? props.testID : 'dropdown-confirmation'}
      forceRnImplementation={props.forceRnImplementation === true}
    />
  );
}