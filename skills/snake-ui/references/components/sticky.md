---
name: 'sticky'
description: 'Snake UI Sticky 吸顶参考。处理 sticky、components 或相关 uni-app 使用问题时按需读取。'
triggers: ['sticky', 'snake-sticky', 'Sticky', '吸顶']
---

# Sticky 吸顶

通过节点测量和 IntersectionObserver 实现跨端吸顶，不再只依赖浏览器 CSS sticky。

## 平台兼容性

| H5  | App | 微信小程序 | 支付宝小程序 |
| :-: | :-: | :--------: | :----------: |
|  √  |  √  |     √      |      √       |

## 基础用法

```vue
<snake-sticky :offset-top="0" bg-color="#fff" @change="onStickyChange">
  <view>筛选导航</view>
</snake-sticky>
```

## 导航栏偏移与动态内容

H5 端使用 uni-app 内置导航栏的页面无需任何配置：未传入 `custom-nav-height` 时组件自动让出内置导航栏的高度（读取 uni-app 下发的 `--window-top`，读不到时按 44px 兜底），页面无导航栏时它是 `0`，不会凭空顶偏。小程序 / App 的原生导航栏在视口之外，默认从页面顶部吸附；页面自绘固定导航栏时通过 `custom-nav-height` 传入其高度，无导航栏页面显式传 `0`。显式传入 `custom-nav-height` 表示页面自己交代了顶部区域，组件不再叠加内置导航栏。

固定导航栏下使用 `offset-top` 避开导航区。`offset-top` 与 `custom-nav-height` 都按内容坐标系解释，H5 内置导航栏补偿只作用于吸顶后的 `top`，不影响吸顶判定。

判定为严格越过：节点正好压在吸顶线上不算吸顶，页面静止时内容保持在文档流内，只有真正越过吸顶线才切换为 `fixed`。测量拿不到有效宽高时组件不吸顶（宁可不吸顶，也不会渲染成一块留着高度却没有内容的空白）；视口尺寸变化（旋转、分栏）会自动重测并校正吸顶快照。内容高度变化后组件的吸顶判定会跟随校正；吸顶状态下内容尺寸变化，或异步内容渲染完成后，仍建议等待视图更新并调用实例 `update()` 重新测量。

## API

### Props

| 参数              | 说明                                                                                                        | 类型               | 默认值                 |
| ----------------- | ----------------------------------------------------------------------------------------------------------- | ------------------ | ---------------------- |
| `offsetTop`       | 吸顶或定位的顶部偏移量，数值按 px（375 稿）处理，带 px 后缀时按 px 处理                                     | `UnitValue`        | `0`                    |
| `customNavHeight` | 自定义导航栏高度，单位 px；未传入时 H5 端自动让出内置导航栏 `44`，其余端为 `0`；显式传 `0` 表示页面无导航栏 | `UnitValue`        | H5 端 `44`，其余端 `0` |
| `zIndex`          | 组件层级                                                                                                    | `number`           | `10`                   |
| `disabled`        | 是否禁用吸顶                                                                                                | `boolean`          | `false`                |
| `bgColor`         | 背景颜色                                                                                                    | `string`           | `transparent`          |
| `scrollTop`       | 外部滚动位置，仅在不支持 `IntersectionObserver` 的环境下作为降级判定的触发源                                | `number`           | `0`                    |
| `index`           | 当前数据项索引，事件回调中携带                                                                              | `number \| string` | `0`                    |
| `customClass`     | 根节点自定义类名                                                                                            | `string`           | `''`                   |
| `customStyle`     | 根节点自定义样式                                                                                            | `StyleValue`       | `''`                   |

### Events

| 事件名    | 触发时机         | 参数                 |
| --------- | ---------------- | -------------------- |
| `fixed`   | 进入固定状态     | `{ isFixed, index }` |
| `unfixed` | 离开固定状态     | `{ isFixed, index }` |
| `change`  | 固定状态发生变化 | `{ isFixed, index }` |

### Slots

| 插槽名    | 说明     |
| --------- | -------- |
| `default` | 吸顶内容 |

### Expose

| 方法       | 说明                           |
| ---------- | ------------------------------ |
| `update()` | 内容尺寸改变后异步重新测量位置 |

## 主题变量

组件未直接使用 CSS 主题变量。可通过 `bgColor` 设置背景，并通过 `customStyle` 覆盖其他视觉样式。
