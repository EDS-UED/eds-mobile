import { mobileTheme } from '../../../theme/index.js';

const spacing = mobileTheme.spacing;

/** Status Card 边长 · `spacing-9`（36px）× 4 ≈ 144px。 */
export const EG_STATUS_CARD_SIZE = (spacing['spacing-9'] as number) * 4;

/** 内边距 · `spacing-5`（20px）。 */
export const EG_STATUS_CARD_PAD = spacing['spacing-5'] as number;

/** 勾选与文案间距 · `spacing-2`（8px）。 */
export const EG_STATUS_CARD_CONTENT_GAP = spacing['spacing-2'] as number;

/** 勾选动画尺寸 · `avatar-lg`（36px）。 */
export const EG_STATUS_CARD_TICK_SIZE = spacing['avatar-lg'] as number;

/** 默认文案 · 成功态。 */
export const EG_STATUS_CARD_DEFAULT_LABEL = '成功';

/** 卡片圆角 · `radius-lg`（24px）+ squircle。 */
export const EG_STATUS_CARD_RADIUS = spacing['radius-lg'] as number;

/** 屏显默认停留 · 2s。 */
export const EG_STATUS_CARD_DEFAULT_DWELL_MS = 2000;

/** 毛玻璃 · 对齐 CSS `var(--eds-blur-glass)` → `blur-md` / 2。 */
export const EG_STATUS_CARD_BLUR_PX = (spacing['blur-md'] as number) / 2;

/** 全屏浮层垂直锚点 · 视口高度 44%（卡片垂直中心）。 */
export const EG_STATUS_CARD_OVERLAY_Y_PERCENT = 44;