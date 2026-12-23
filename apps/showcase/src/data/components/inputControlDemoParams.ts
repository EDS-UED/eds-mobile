import type { ThemeMode } from '@eds/mobile-components';

export type InputControlDemoParams = {
  mode: ThemeMode;
  valueText: string;
  showValueText: boolean;
  showNavigation: boolean;
  showTrailing: boolean;
  useCustomTrailing: boolean;
  previousDisabled: boolean;
  nextDisabled: boolean;
  doneDisabled: boolean;
  fieldCount: number;
};

function flag(value: unknown): boolean {
  return value === true || value === '1' || value === 'true';
}

export function buildInputControlDemoParams(
  state: Record<string, unknown>,
): Record<string, string> {
  const mode = state.mode === 'dark' ? 'dark' : 'light';
  const valueText =
    typeof state.valueText === 'string' ? state.valueText : '中华人民共和国生态环境法典';
  const fieldCountRaw = Number(state.fieldCount ?? '3');
  const fieldCount = fieldCountRaw === 2 || fieldCountRaw === 4 ? fieldCountRaw : 3;
  return {
    mode,
    valueText,
    showValueText: flag(state.showValueText) ? '1' : '0',
    showNavigation: state.showNavigation === false ? '0' : '1',
    showTrailing: state.showTrailing === false ? '0' : '1',
    useCustomTrailing: flag(state.useCustomTrailing) ? '1' : '0',
    previousDisabled: flag(state.previousDisabled) ? '1' : '0',
    nextDisabled: flag(state.nextDisabled) ? '1' : '0',
    doneDisabled: flag(state.doneDisabled) ? '1' : '0',
    fieldCount: String(fieldCount),
  };
}

export function parseInputControlDemoParams(
  params: Record<string, string | string[] | undefined>,
): InputControlDemoParams {
  const mode = params.mode === 'dark' ? 'dark' : 'light';
  const valueText =
    typeof params.valueText === 'string' && params.valueText.length > 0
      ? params.valueText
      : '中华人民共和国生态环境法典';
  const fieldCountRaw = Number(params.fieldCount ?? '3');
  const fieldCount = fieldCountRaw === 2 || fieldCountRaw === 4 ? fieldCountRaw : 3;
  const showNavigation = params.showNavigation !== '0';
  const showTrailing = params.showTrailing !== '0';
  return {
    mode,
    valueText,
    showValueText: flag(params.showValueText),
    showNavigation,
    showTrailing,
    useCustomTrailing: flag(params.useCustomTrailing),
    previousDisabled: flag(params.previousDisabled),
    nextDisabled: flag(params.nextDisabled),
    doneDisabled: flag(params.doneDisabled),
    fieldCount,
  };
}