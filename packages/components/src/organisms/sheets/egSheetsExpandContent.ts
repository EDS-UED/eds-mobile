import { useEgSheets } from './egSheetsContext.js';
import type { EgSheetsDetent } from './EgSheets.types.js';

/** EgSheets「展开更多」· 内容 `EgEdsAnimaDeformSwap.active` 是否与 lg 档联动。 */
export function egSheetsExpandContentActive(detent: EgSheetsDetent): boolean {
  return detent === 'large';
}

/** 须在 `EgSheets` 内容插槽内调用。 */
export function useEgSheetsExpandContentActive(): boolean {
  const { detent } = useEgSheets();
  return egSheetsExpandContentActive(detent);
}