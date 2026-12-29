import type { ShowcaseCatalogEntry } from '@/data/components/showcaseCatalog';

import type { ComponentSelfAnnotationSpec } from './componentAnnotationAssemble';

function iconAssetSelf(exportName: string): ComponentSelfAnnotationSpec {
  return {
    style: [
      `\`${exportName}\` 为 \`EgSymbol\` 固定 \`name\` 的 SVG 描边/填充资产。`,
      '着色由 `color` / `mode` 解析（常见 `text-base-primary` · `text-brand`）。',
    ],
    layout: [
      '正方形容器；边长由 `size` 映射 `symbol-xs` … `symbol-xl`（默认 `symbol-lg`）。',
    ],
  };
}

function cryptoAssetSelf(exportName: string): ComponentSelfAnnotationSpec {
  return {
    style: [
      `\`${exportName}\` 为 \`EgSymbol\` 加密资产 SVG；保留资产自带配色，可选 \`color\` 覆盖。`,
    ],
    layout: ['正方形容器；边长 `symbol-*` 与 Icon 族同一套 `size` 映射。'],
  };
}

function scaffoldSelf(exportName: string): ComponentSelfAnnotationSpec {
  return {
    style: [`\`${exportName}\` 色票与字阶将按 Figma 组件 token 锁定（当前为占位 View）。`],
    layout: ['几何将按 Figma Scale（control 高度 · spacing · radius）锁定。'],
    platform: ['默认 RN：`StyleSheet` + `mobileTheme`；无声明时不分叉 `Platform.OS`。'],
  };
}

const SELF_BY_SLUG: Record<string, ComponentSelfAnnotationSpec | ((exportName: string) => ComponentSelfAnnotationSpec)> = {
  divider: {
    style: [
      'Module / Page 场景线色 `stroke-divider-deep`（module 浅底场景可用 `stroke-divider-shallow`）。',
    ],
    layout: ['线宽 `stroke-xs`（layout hairline 保底）；水平默认满宽 · 垂直可传 `length`。'],
  },
  'divider-end': {
    style: ['尾分 · 左右线 + 中点；色 `stroke-divider-deep`；点 `spacing-1`、间距 `spacing-2`。'],
    layout: ['线高 1px；水平 inset 由宿主传入（本组件不自带页边距）。'],
  },
  'avatar-body': {
    style: ['头像槽底 `material-card-shallow`；占位字 `typography-body-medium` · `text-base-primary`。'],
    layout: ['尺寸档 `symbol-*` / 头像 circle；与列表行对齐由宿主 `spacing` 决定。'],
  },
  'toggle-switch': {
    style: [
      '轨 off `material-card-deep` · on `material-brand`（禁用 on 轨 `status-disable-brand`）。',
      '拇指 Android `material-same-white`；iOS 系统拇指随 `UISwitch`。',
    ],
    layout: [
      '轨宽 `scale-8` / `scale-11` / `scale-13`（sm / md / lg）· 轨高 `switch-sm|md|lg`。',
      '轨内边距 `spacing-05`；拇指宽 `scale-4` / `scale-5-5` / `scale-7` · 高等于轨内高（胶囊）。',
      '默认尺寸 `lg`。',
    ],
    motion: ['RN：拇指横向 Reanimated spring（轨内 translate）。', 'iOS 26+ 系统 `UISwitch` 切换动画。'],
    platform: [
      'iOS 26+：`EgSwitchNative` 系统固有尺寸（不缩放）；尺寸档见 `EgSwitchRn`。',
      'Android · iOS ≤25：`EgSwitchRn` token 轨 52/44/32×24/20/16。',
    ],
  },
  'toggle-checkbox': {
    style: [
      '方壳描边未选 `stroke-toggle`；选中底/描边 `material-brand`。',
      '勾标 `oval-tick-mini` · 色 `material-same-white`。',
    ],
    layout: ['壳边长 `toggle-mark-sm|md|lg`；勾标固定 20px（`scale-5`）。默认 `md`。'],
    motion: ['勾与选中叠层 `motion-fade`（`getEgNavBarChromeFade` · ~180ms ease-in-out）。'],
  },
  'toggle-radio': {
    style: [
      '外圈未选 `stroke-toggle`；选中描边/内点 `material-brand`。',
      '内点填充 `material-same-white`。',
    ],
    layout: ['外径 `toggle-mark-sm|md|lg`；内点直径随档缩小。默认 `md`。'],
    motion: ['内点显隐 `motion-fade`（同 Checkbox fade recipe）。'],
  },
  'toggle-decide': {
    style: [
      '方壳同 Checkbox 描边语义；否决态可用语义色档（按 props）。',
      '勾标 `oval-tick-mini`。',
    ],
    layout: ['壳边长 `toggle-mark-sm|md|lg`；未决不绘制默认横线。默认 `md`。'],
    motion: ['选中/否决勾 `motion-fade`。'],
  },
  'tab-segmented-control': {
    style: [
      'RN：段未选 `text-base-secondary` · 选中 `text-base-primary` · 轨 `material-card-moderate`。',
      'iOS 26+：`@expo/ui` SwiftUI 分段 · 选中/聚焦系统绘制（无 RN 指示器横移 · 无 tint 覆盖）。UIKit 仅兜底。',
    ],
    layout: ['RN 轨 inset `spacing-05` · 胶囊 `radius-full`；size lg/md/sm 定轨高。'],
    motion: ['RN：指示器 `layout-content` 横移；系统分段走原生交互。'],
  },
  'tab-tabs': {
    style: ['标签未选 `text-base-secondary` · 选中 `text-face-primary` · `typography-body-medium`。'],
    layout: ['下划线/间距 `spacing-4`；与正文区顶距 `spacing-4`。'],
    motion: ['切换 `EdsSemanticAnima(\'layout-content\')`。'],
  },
  'feedback-reddot': {
    style: ['点色 `text-semantic-danger` / 品牌强调底（档内 token）。'],
    layout: ['直径 `scale-2` 档；相对宿主图标/文案角标定位（`position` 由父级）。'],
  },
  'feedback-message': {
    style: [
      '字 `typography-footnote-strong`；色调 material-brand / decor / status-danger / material-card-deep。',
    ],
    layout: ['最小宽 18px；内边距 `spacing-025` × `spacing-1-5`；胶囊 `radius-full`；高度随内容。'],
  },
  'feedback-toast': {
    style: [
      '容器 Effect `glass-box`（渐变面 · 表面描边 · 阴影浅 · blur shallow）；标准 / 危险仅文案色区分。',
      '字 `typography-body-small-heavy` · 标准 `text-base-primary` · 危险 `status-danger`。',
    ],
    layout: [
      '胶囊 `radius-full`；内边距 `spacing-2` × `spacing-4`。',
      '左右外边距 `spacing-10`（40px）· 最大宽 490px · 顶距 `spacing-1` + safe top；`overlay` z-index 1000。',
      '显隐 `EdsSemanticAnima(\'float\')` 自顶浮入 · 默认停留 3s（按住暂停）· 点按 md 放大。',
    ],
  },
  'feedback-status-card': {
    style: [
      '背衬 `effect-prompt` + `eds-blur-glass`（expo-blur）；字 `typography-body-large-heavy` · `text-same-white`。',
      '勾选 `EgDoneTick` · `avatar-lg` · `status-success`（无底色圆）。',
    ],
    layout: [
      '144×144 · `radius-lg`；内边距 `spacing-5`；勾选与文案间距 `spacing-2`。',
      '显隐 `EdsSemanticAnima(\'float\')` 方向中（scale + opacity）· 默认停留 2s。',
    ],
  },
  'tag-color': {
    style: ['色块底 semantic 彩色 · 字 `typography-body-small-heavy` · `text-base-primary`。'],
    layout: ['水平内边距 `spacing-2` · `spacing-3`；胶囊 `radius-full`。'],
  },
  'tag-system': {
    style: ['浅底 `material-card-shallow` · 字 `typography-body-small-heavy` · 状态色 `text-semantic-*`。'],
    layout: ['水平内边距 `spacing-2` · `spacing-3`；胶囊 `radius-full`。'],
  },
  'button-glass': {
    style: [
      '液态玻璃 preset（`liquid-glass/surface` tint · 高光 · 描边）。',
      '文案 `typography-body-medium` · `text-base-primary`。',
    ],
    layout: ['高度 `button-*` 档；内容水平 `spacing-4`；圆角 `radius-full`。'],
    motion: ['按压 `EdsSemanticAnima(\'press\')` · recipe `glass-press` / `glass-shimmer`。'],
    platform: ['iOS 26+ `EgGlassCapsuleNative`；其余 `EgGlassCapsuleRn` + expo-blur。'],
  },
  'input-input': {
    style: [
      '输入字 `typography-body-medium` · `text-base-primary`。',
      '占位 `text-base-tertiary` · 描边 `stroke-input` · focus `event-focus-brand`。',
    ],
    layout: [
      '高度 `input-md` 等档；水平内边距 `spacing-4` · `spacing-5`。',
      '外形默认圆形 `radius-full`；方形沿用现有 `radius-sm` / `radius-xs`。',
    ],
    motion: ['focus / blur 走 `event-focus` token（无整页 semantic）。'],
    other: [
      '默认 `inputControl` · **仅聚焦输入时**挂载 `EgInputControl`（iOS accessory · Android 贴键盘）· `false` 关闭。',
      'Showcase 预览区不常驻附加条 — 点进输入框后看键盘区域。',
    ],
  },
  'input-search': {
    style: [
      '输入条 / 关闭钮底 `glass-gray-box`（`material-card-deep` + blur）· 字 `typography-body-medium`。',
      '占位 `text-base-tertiary` · 搜索 / 清除 `symbol-md`（20px）· 清除 `eds-close-circle-fill`。',
    ],
    layout: [
      '高度 `input-md`（48px）；搜索条↔关闭钮 `spacing-2-5`（10px）。',
      '内边距水平 `spacing-4` · 圆角 `radius-full` · 默认外边距上/下/右 `spacing-6`（24px）。',
    ],
    other: [
      'Showcase「演示」a 底部 / b 距键盘与左右边缘 `spacing-3` · `EdsSemanticAnima(\'offset\').springConfig`',
      '输入框变宽变窄 · `EdsSemanticAnima(\'deform\')`；关闭钮入场 scale 0→1、离场 1→0',
      '聚焦空内容：框内清除可见 · `status-disable-base`；关闭胶囊始终可点',
    ],
  },
  'input-textarea': {
    style: [
      '多行字 `typography-body-medium` · 指针/光标 `text-brand`。',
      '浅底 `material-card-moderate`（`showBackground` 默认开；关 → `material-hide`）。',
    ],
    layout: ['最小高度 `spacing-12`×2；内边距水平 `spacing-4` · 垂直 `spacing-2`。'],
  },
};

function buttonSceneSelf(slug: string, exportName: string): ComponentSelfAnnotationSpec {
  const base: ComponentSelfAnnotationSpec = {
    style: [],
    layout: ['高度 `button-xl` … `button-xs`；水平内边距 `spacing-5` 起。'],
    motion: ['按压 `EdsSemanticAnima(\'press\')`。'],
  };

  switch (slug) {
    case 'button-brand':
      return {
        ...base,
        style: [
          `${exportName} 底 material-brand · 字 typography-body-medium-heavy · on-brand 色票。`,
        ],
      };
    case 'button-danger':
      return {
        ...base,
        style: [`${exportName} 底语义 danger · 字 typography-body-medium-heavy。`],
      };
    case 'button-decor':
      return {
        ...base,
        style: [`${exportName} 浅底 material-card-shallow · 字 text-base-primary。`],
        motion: undefined,
      };
    case 'button-link':
      return {
        style: [`${exportName} 字 typography-body-medium · text-brand · 无底。`],
        layout: ['行内宽度随文案；最小点按区域 `spacing-4`。'],
        motion: ['按压 `EdsSemanticAnima(\'press\')`。'],
      };
    case 'button-option':
      return {
        style: [`${exportName} 描边/底随选中档 · 字 typography-body-medium。`],
        layout: ['高度 `button-md`；左右 `spacing-4`。'],
        motion: ['选中态 `EdsSemanticAnima(\'press\')`。'],
      };
    case 'button-combo-action':
    case 'button-combo-action-alt':
      return {
        style: [`${exportName} 主/次按钮组合色票同 Brand/Decor 档。`],
        layout: ['并排间距 `spacing-3`；各子钮独立 `button-*` 高。'],
      };
    case 'button-icon-container':
      return {
        style: [
          `${exportName} 色调：品牌/装饰/危险底 + stroke-same-white；浅 material-card-deep + stroke-base-primary；无背景 material-hide + stroke-base-primary · 点按 event-tap。`,
        ],
        layout: ['圆形容器 scale-14…7；图标 symbol-lg/md/sm/xs；点按 motion-scale-press-down-lg。'],
      };
    default:
      return {
        style: [`${exportName} 色/字走 Button 族 semantic token。`],
        layout: base.layout,
        motion: base.motion,
      };
  }
}

function tabBarSceneSelf(slug: string, exportName: string): ComponentSelfAnnotationSpec {
  if (slug === 'tab-bar-item' || slug === 'tab-bar-text') {
    return {
      style: [`${exportName} 文案 typography-body-small / small-heavy · 选中 text-face-primary。`],
      layout: ['项水平 `spacing-4` · 图标槽 `symbol-md`（若有）。'],
      motion: ['点按 `EdsSemanticAnima(\'press\')`；选中指示 spring。'],
    };
  }
  return {
    style: [`${exportName} 项字色/选中态 token。`],
    layout: ['栏高 token · 项均分或横滚由场景 preset 决定。'],
    motion: ['点按 `EdsSemanticAnima(\'press\')`。'],
    platform: slug === 'tab-bar-cregis'
      ? ['场景 preset 锁定 Cregis Tab 项间距与角标。']
      : undefined,
  };
}

function inputSceneSelf(slug: string, exportName: string): ComponentSelfAnnotationSpec {
  if (slug in SELF_BY_SLUG) {
    const spec = SELF_BY_SLUG[slug];
    return typeof spec === 'function' ? spec(exportName) : spec;
  }
  return {
    style: [`${exportName} 字 typography-body-medium · 描边/占位同 Input 族。`],
    layout: ['高度 `input-*` 档；内边距 `spacing-4` · `spacing-5`。'],
    motion: ['focus `event-focus` token。'],
  };
}

/** slug / export 模式 → 仅描述当前组件本体的注释条。 */
export function resolveSelfAnnotation(
  entry: Pick<ShowcaseCatalogEntry, 'slug' | 'exportName' | 'family'>,
): ComponentSelfAnnotationSpec | undefined {
  const { slug, exportName } = entry;

  const exact = SELF_BY_SLUG[slug];
  if (exact) {
    return typeof exact === 'function' ? exact(exportName) : exact;
  }

  if (slug.startsWith('icon-')) {
    return iconAssetSelf(exportName);
  }
  if (slug.startsWith('crypto-')) {
    return cryptoAssetSelf(exportName);
  }
  if (slug.startsWith('button-')) {
    return buttonSceneSelf(slug, exportName);
  }
  if (slug.startsWith('input-')) {
    return inputSceneSelf(slug, exportName);
  }
  if (slug.startsWith('tag-')) {
    const alt = slug.endsWith('-alt');
    return slug.includes('system')
      ? {
          style: [
            `${exportName} 浅底 material-card-shallow · 状态字色 text-semantic-*${alt ? '（Alt 场景）' : ''}。`,
          ],
          layout: ['内边距 `spacing-2` · `spacing-3` · 胶囊 `radius-full`。'],
        }
      : {
          style: [`${exportName} 色块 semantic · 字 typography-body-small-heavy${alt ? '（Alt）' : ''}。`],
          layout: ['内边距 `spacing-2` · `spacing-3` · 胶囊 `radius-full`。'],
        };
  }
  if (slug.startsWith('tab-bar-')) {
    return tabBarSceneSelf(slug, exportName);
  }
  if (slug.startsWith('avatar-preset-')) {
    return {
      style: [`${exportName} 预设图/底色 token。`],
      layout: ['圆形裁剪 `radius-full` · 边长 `symbol-xl` 档。'],
    };
  }

  return undefined;
}

export function scaffoldAnnotation(exportName: string): ComponentSelfAnnotationSpec {
  return scaffoldSelf(exportName);
}