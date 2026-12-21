import type { EgFieldProps } from '../../_shared/props.js';

import type { EgInputControlHostOptions } from './egInputControlHost.js';

export type EgInputProps = EgFieldProps & {
  /**
   * 聚焦时键盘附加 {@link EgInputControl} · 默认开。
   * `false` 关闭 · 对象覆盖条 props（单字段默认展示上下导航且均为禁用）。
   */
  inputControl?: boolean | EgInputControlHostOptions;
};