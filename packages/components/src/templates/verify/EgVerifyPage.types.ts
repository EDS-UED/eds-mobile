import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { EgVerifyProps } from '../../organisms/verify/EgVerify.types.js';
import type { EgPageProps } from '../page/EgPage.types.js';

/**
 * 全屏验证页 — `EgPage` 页壳 + 内嵌 `EgVerify`（`layout="page"`）。
 * 业务路由屏只传本类型 props，视觉与 Showcase `verify-demo` 一致。
 */
export type EgVerifyPageProps = Omit<EgPageProps, 'children' | 'navBar' | 'style' | 'testID'> &
  Omit<EgVerifyProps, 'layout' | 'mode'> & {
    mode?: EgPageProps['mode'];
    /** 关闭 · 顶栏 `eds-close` / 侧栏工具栏关闭。 */
    onDismiss: () => void;
    /** `EgPage` 根 `testID` · 默认 `eg-verify-page`。 */
    pageTestID?: string;
    /** `EgPage` 根样式。 */
    pageStyle?: StyleProp<ViewStyle>;
    /**
     * 高级：自定义子树时不再自动渲染 `EgVerify`。
     * 默认不传 — 由本组件挂载 `EgVerify layout="page"`。
     */
    children?: ReactNode;
  };