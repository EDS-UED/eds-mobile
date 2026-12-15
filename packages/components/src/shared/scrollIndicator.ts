/**
 * EDS 所有滚动区（EgPage · EgPageShot · EgSplitPage 栏 · EgSheets · EgMenu · EgToggle …）强制不显示滚动条 —
 * 须在 props 展开之后最后合入，consumer 不可覆盖。
 * iOS 关闭自动指示条内距 — 否则横向安全区（侧边控制栏）叠进指示条，位置偏离栏边。
 */
export const EG_SCROLL_INDICATOR_HIDDEN = {
  showsVerticalScrollIndicator: false,
  showsHorizontalScrollIndicator: false,
  automaticallyAdjustsScrollIndicatorInsets: false,
} as const;
