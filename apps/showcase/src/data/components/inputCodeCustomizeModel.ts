import type { CatalogPreviewProps, FigmaComponentEntry } from '@eds/mobile-components/catalog';

type InputCodePreviewState = 'idle' | 'verifying' | 'success' | 'error';

const DEMO_CODE_VALUE = '889527';

export const inputCodeCustomizeDefaults = {
  state: 'idle' as InputCodePreviewState,
  showPaste: true,
  pasteLabel: '粘贴',
  errorHaptic: true,
  value: '',
};

export const inputCodeCustomizeControls = [
  {
    kind: 'select' as const,
    key: 'state',
    label: '状态',
    options: [
      { value: 'idle', label: '默认 / 输入' },
      { value: 'verifying', label: '验证中' },
      { value: 'success', label: '验证成功' },
      { value: 'error', label: '验证失败' },
    ],
  },
  {
    kind: 'boolean' as const,
    key: 'showPaste',
    label: '粘贴',
  },
  {
    kind: 'boolean' as const,
    key: 'errorHaptic',
    label: '失败震动',
  },
];

export function applyInputCodePreviewProps(
  entry: Pick<FigmaComponentEntry, 'slug'>,
  merged: CatalogPreviewProps,
): CatalogPreviewProps {
  if (entry.slug !== 'input-code') {
    return merged;
  }
  const pasteLabel =
    merged.pasteLabel == null || String(merged.pasteLabel).trim() === ''
      ? inputCodeCustomizeDefaults.pasteLabel
      : String(merged.pasteLabel);
  const withPasteLabel: CatalogPreviewProps = { ...merged, pasteLabel };
  const state = (merged.state ?? inputCodeCustomizeDefaults.state) as InputCodePreviewState;
  if (state === 'verifying' || state === 'success') {
    const raw = merged.value;
    const text = raw == null ? '' : String(raw);
    if (text.replace(/\D/g, '').length < 6) {
      return { ...withPasteLabel, value: DEMO_CODE_VALUE };
    }
  }
  if (state === 'error') {
    return { ...withPasteLabel, value: '' };
  }
  return withPasteLabel;
}