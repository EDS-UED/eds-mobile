# EDS Mobile Motion

```text
Base → Recipe → Semantic
```

**Semantic class** 与 RN **`EdsSemanticAnima('<scenarioId>')`** 同名：`className = motion-{scenarioId}`。

当前 spec 含 **`press`** · **`slide`** · **`layout-content`** · **`fade`** · **`deform`** · **`offset`** · **`menu`** · **`sheets`** · **`page`** · **`page-pop`** · **`page-shot`** 十一个场景；新增 Semantic 时按需补 Base / Recipe（勿私造未引用参数）。

---

## 1. Base

`base.json` → `dist/css/motion/base.css` · RN `mobileTheme.motion`

---

## 2. Recipe

`recipe.json` → `namedRecipes[]` + `--motion-recipe-*`

| id | 用途 |
|----|------|
| `press` | 按下 |
| `press-scale-out` | 松手回弹（无独立 Semantic） |
| `slide` | 滑选落位 |
| `drag` | slide 跟手（无独立 Semantic） |
| `layout-content` | 同壳正文 crossfade |
| `deform` | 形变（宽高、圆角、内容互换） |
| `offset` | 位移（spring 落点回弹 · 距离由调用方给定） |
| `menu` | 浮层自触发点倒出 |
| `menu-dismiss` | 浮层收回（无独立 Semantic） |
| `sheets` | Sheet 呈现（悬浮 ↔ 贴边） |
| `sheets-detent` | Sheet 档位吸附（无独立 Semantic） |
| `sheets-dismiss` | Sheet 收起（无独立 Semantic） |
| `sheets-page` | 上下级 Sheet 切换：一张卡片外形自上级档位伸缩到下级档位；内容层上级放大淡出 / 下级自小放大淡入，返回反向 |
| `page` | 普通页面左右切换（下层视差 · 轻回弹；page-shot 弹层内同用） |
| `page-back` | 返回 / 侧滑返回（无独立 Semantic） |
| `page-pop` | 自下全屏弹页入场：整页自屏底外升起落位，顶圆角 radius-2xl 随进度收到 0；下层后退成圆角卡片并压暗 |
| `page-pop-dismiss` | 自下全屏弹页离场：整页沿原路落回屏底外，顶圆角回到 radius-2xl，下层还原（无独立 Semantic） |
| `page-shot` | 弹层页面 / 卡片展开整页（App Store Today · 内可嵌套 `page`） |
| `page-shot-dismiss` | 整页飞回源 frame / 下拉收起（无独立 Semantic） |

---

## 3. Semantic

| class | scenarioId | recipe |
|-------|------------|--------|
| `.motion-press` | `press` | `press` |
| `.motion-slide` | `slide` | `slide` |
| `.motion-layout-content` | `layout-content` | `layout-content` |
| `.motion-deform` | `deform` | `deform` |
| `.motion-amount-input` | `amount-input` | `amount-input` |
| `.motion-offset` | `offset` | `offset` |
| `.motion-menu` | `menu` | `menu` |
| `.motion-sheets` | `sheets` | `sheets` |
| `.motion-page` | `page` | `page` |
| `.motion-page-pop` | `page-pop` | `page-pop` |
| `.motion-page-shot` | `page-shot` | `page-shot` |

**页面切换（声明）**：普通左右切换 → `page`；自下全屏弹页 → `page-pop`（独立 Recipe：入场整页自屏底外升起落位、顶圆角随行程收平、下层后退并压暗；离场 `page-pop-dismiss` 沿原路落回屏底外；与 EgSheets Pages / `sheets-page` 无关；全平台 RN 栈）；弹层页面、卡片等 → `page-shot`（触发元素不同，动效一致）；`page` 与 `page-shot` 可互相嵌套。左右业务默认 `createEgEdsAnimaPageNavigator()` + `screenOptions={EgEdsAnimaPage({ direction, dragDismiss, spring })}`（`@eds/mobile-components`）— iOS 26+ 系统 native-stack（系统 NavBar 样式 / 交互 / 转场），Android · iOS ≤25 走本 spec spring + `EgNavBar`（`spring` 默认开，关则 Recipe `motion-duration-page` timing）；page-shot 弹层内页面栈同理；EgSheets 壳内 Stack 关弹簧，iOS 26+ 走系统栈；自下弹页用 `createEgPagePopNavigator()` + `egPagePopScreenOptions` + 页内 `EgPagePop`；弹层页面 / 卡片用 `EgEdsAnimaPageShot` + `EgEdsAnimaPageShotTrigger`。Base spring 名 `page-pop` 仍只服务 Recipe `page-back`（左右返回），Semantic `page-pop` 用 `page-pop-in` / `page-pop-out`。

---

## RN

| 层 | 入口 |
|----|------|
| Base | `mobileTheme.motion`（`motion-ratio-*` → `.ratio`）· Showcase `base-*` |
| Recipe | `EdsRecipeAnima('<recipeId>')` |
| Semantic | `EdsSemanticAnima('<scenarioId>')` |

```typescript
import { EdsRecipeAnima, EdsSemanticAnima } from '@eds/mobile-animations';

EdsSemanticAnima('press');
EdsSemanticAnima('slide');
EdsSemanticAnima('page');
EdsSemanticAnima('page-pop');
EdsSemanticAnima('page-shot');
EdsRecipeAnima('press-scale-out');
EdsRecipeAnima('drag');
```

`compositions[]` 暂空；多步编排后续随 Semantic 增加再写 spec。

---

## 入口

```css
@import '@eds/mobile-tokens/motion';
```
