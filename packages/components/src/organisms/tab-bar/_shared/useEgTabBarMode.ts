import { useColorScheme } from 'react-native';

import { resolveThemeMode, type ThemeMode } from '../../../theme/index.js';

/** TabBar `mode` 未传时跟系统外观；显式 `light` / `dark` 仍以调用方为准。 */
export function useEgTabBarMode(modeProp?: ThemeMode): ThemeMode {
  const scheme = useColorScheme();
  return modeProp ?? resolveThemeMode(scheme);
}
