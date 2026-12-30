import type { ViewProps } from 'react-native';
import { EgSymbol } from '../../_shared/symbol/EgSymbol.js';
import type { EgIconArrowGoTopProps } from './EgIconArrowGoTop.types.js';

/** RN icon — eds-arrow-go-top */
export function EgIconArrowGoTop(props: EgIconArrowGoTopProps & Pick<ViewProps, 'style'>) {
  const { testID, mode, size, fillTone, style, accessibilityLabel } = props;
  return (
    <EgSymbol
      name="eds-arrow-go-top"
      testID={testID ?? 'icon-eds-arrow-go-top'}
      mode={mode}
      size={size}
      fillTone={fillTone}
      style={style}
      accessibilityLabel={accessibilityLabel ?? "eds-arrow-go-top"}
    />
  );
}
