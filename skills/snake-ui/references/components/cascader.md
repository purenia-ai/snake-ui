---
name: 'cascader'
description: 'Snake UI Cascader 级联选择器参考。处理 cascader、components 或相关 uni-app 使用问题时按需读取。'
triggers: ['cascader', 'snake-cascader', 'Cascader', '级联选择器']
---

# Cascader 级联选择器

底部弹层内按层级逐列展开：顶部是已选路径的列头，点列头可以回到上一层，下面只渲染当前这一列。适合省市区、商品类目这类多层数据。

和 [picker](/components/picker)、[select-picker](/components/select-picker) 的区别：`snake-picker` 是滚轮联动，`snake-select-picker` 是单层列表勾选，`snake-cascader` 是逐层下钻，`v-model` 默认拿到最后一层的值。

## 平台兼容性

| H5  | App | 微信小程序 | 支付宝小程序 |
| :-: | :-: | :--------: | :----------: |
|  √  |  √  |     √      |      √       |

## 基础用法

```vue
<snake-cell title="所在地区" :value="regionLabel || '请选择'" is-link @click="show = true" />
<snake-cascader v-model="region" v-model:visible="show" :options="regions" title="选择地区" />
```

```ts
const regions = [
    {
        value: 'zj',
        text: '浙江',
        children: [{ value: 'hz', text: '杭州', children: [{ value: 'xh', text: '西湖区' }] }]
    },
    { value: 'sh', text: '上海', children: [{ value: 'pd', text: '浦东新区' }] }
];
const region = ref('');
const show = ref(false);
```

选中最后一级（没有 `children` 的节点）会自动提交并关闭；选中中间层只往下展开一列，不提交。

## 异步加载

给 `lazy-load` 就切到异步模式：每次展开新的一列才请求这一层的数据。`option` 为 `null` 表示请求根节点，`resolve([])` 表示该节点没有下级、按叶子处理。

```vue
<snake-cascader v-model="path" v-model:visible="show" :lazy-load="loadLevel" title="选择类目" />
```

```ts
// 异步模式下 v-model 是整条路径的数组，回显时按路径逐级加载
const path = ref<(string | number)[]>([]);

function loadLevel(option, tabIndex, resolve) {
    fetchChildren(option?.value ?? null).then(list => resolve(list.map(item => ({ value: item.id, text: item.name }))));
}
```

为了不重复请求，已加载的分支会缓存进内部选项树；再次打开时能命中缓存就直接重建，命中不了才按 `v-model` 的路径逐级加载。

## 任意级可选

`check-strictly` 打开后，点中间层不会自动提交，需要点右上角确认按钮；再点一次已选项可以取消选中，并清掉更深的列。

```vue
<snake-cascader v-model="category" v-model:visible="show" :options="tree" check-strictly title="选择类目" />
```

## 异步确认

`before-confirm` 在提交前执行：只有**显式** `return true` 或 resolve `true` 才会提交并关闭；返回 `false`、不返回值、抛错都会保持弹层打开，等待期间确认按钮置灰。

```vue
<snake-cascader v-model="region" v-model:visible="show" :options="regions" :before-confirm="beforeConfirm" />
```

```ts
async function beforeConfirm(value, selectedOptions) {
    return await checkRemote(value); // 返回 false 时弹层保持打开
}
```

## 自定义字段

选项默认读 `value` / `text` / `children` / `tip` / `isLeaf`。数据字段不一样时用对应的 `xxx-key` 改名，不必把数据转一遍：

```vue
<snake-cascader
    v-model="id"
    v-model:visible="show"
    :options="tree"
    value-key="id"
    text-key="name"
    children-key="nodes"
/>
```

`tip` 用来说明「已停售」「含 3 个品牌」这类补充信息，渲染在文案下方；`disabled: true` 的项置灰不可点；`isLeaf: true` 的项点击即提交，异步模式下也不会再去请求下一层。

## 外观

- 弹层是 [snake-action-sheet](/components/action-sheet)（`show-cancel` 关闭、`close` 插槽放确认按钮）：标题 15px 居中；`check-strictly` 模式下右侧是确认按钮，否则不显示。
- 列头 40px：复用 [snake-tabs](/components/tabs)（`bar-match-item` 等宽滑块），横向滚动，已选的层显示选中项文案、未选的层显示「请选择」，当前层主色加粗且下划线贴合文案；层级变深时当前列会自动滚动到中间。
- 列表区高度由 `list-height` 控制（默认 `336px`），超出滚动；整行 48px，选中项主色加粗并在右侧显示对勾。
- 打开时默认定位到最深一层，关闭且未确认时草稿丢弃、`v-model` 保持原值。

## API

### Props

| 参数                  | 说明                                                                  | 类型                          | 默认值       |
| --------------------- | --------------------------------------------------------------------- | ----------------------------- | ------------ |
| `customStyle`         | 根节点自定义样式                                                      | `StyleValue`                  | `''`         |
| `customClass`         | 根节点自定义类名                                                      | `string`                      | `''`         |
| `modelValue`          | 选中值：静态模式为叶子值，异步模式为路径数组（v-model）               | `CascaderValue`               | `undefined`  |
| `visible`             | 弹层开合（v-model:visible）                                           | `boolean`                     | `false`      |
| `options`             | 层级选项数据                                                          | `CascaderOption[]`            | `[]`         |
| `title`               | 弹层标题                                                              | `string`                      | 语言包默认值 |
| `checkStrictly`       | 是否任意级可选，开启后需点确认按钮提交                                | `boolean`                     | `false`      |
| `confirmText`         | `checkStrictly` 模式下确认按钮文案                                    | `string`                      | 语言包默认值 |
| `valueKey`            | 值字段名                                                              | `string`                      | `'value'`    |
| `textKey`             | 文案字段名                                                            | `string`                      | `'text'`     |
| `childrenKey`         | 子节点字段名                                                          | `string`                      | `'children'` |
| `tipKey`              | 提示文案字段名                                                        | `string`                      | `'tip'`      |
| `isLeafKey`           | 叶子标记字段名，值为 `true` 时点击直接提交                            | `string`                      | `'isLeaf'`   |
| `lazyLoad`            | 异步加载子节点的回调，传入即启用异步模式                              | `CascaderLazyLoad`            | -            |
| `beforeConfirm`       | 确认前拦截器，需显式返回 `true` 才会提交                              | `CascaderBeforeConfirm`       | -            |
| `closeOnClickOverlay` | 是否允许点击遮罩关闭（未确认则回滚）                                  | `boolean`                     | `true`       |
| `safeAreaInsetBottom` | 是否开启底部安全区适配                                                | `boolean`                     | `true`       |
| `rootPortal`          | 是否把弹层传送到页面根节点，避免被祖先的 `transform`、`overflow` 裁剪 | `boolean`                     | `false`      |
| `round`               | 面板圆角，`true` 取 `--snake-radius-large`，`false` 为直角            | `boolean \| number \| string` | `true`       |
| `listHeight`          | 列表区高度，单位 px（375 设计稿）                                     | `number`                      | `336`        |
| `activeColor`         | 选中色，缺省取主题主色                                                | `string`                      | `''`         |
| `emptyText`           | 空数据文案                                                            | `string`                      | 语言包默认值 |
| `disabled`            | 是否禁用整组件，禁用后无法打开                                        | `boolean`                     | `false`      |
| `zIndex`              | 弹出时的层级，`0` 表示使用弹层默认层级                                | `number \| string`            | `0`          |

### Events

| 事件名              | 触发时机                                   | 参数                                               |
| ------------------- | ------------------------------------------ | -------------------------------------------------- |
| `update:modelValue` | 确认提交                                   | `value`：静态为叶子值 / 异步为路径数组             |
| `update:visible`    | 打开或关闭弹层                             | `boolean`                                          |
| `open`              | 打开动画完成                               | -                                                  |
| `change`            | 草稿变化（每选中一层、回退、取消选中）     | `value`、`selectedOptions`（按层级顺序的已选选项） |
| `confirm`           | 确认提交                                   | `value`、`selectedOptions`                         |
| `close`             | 弹层关闭后（含确认关闭、遮罩与 `close()`） | -                                                  |

### Methods

| 方法名  | 说明                                    | 参数 | 返回值 |
| ------- | --------------------------------------- | ---- | ------ |
| `open`  | 打开弹层（需要绑定 `visible` 才能生效） | -    | -      |
| `close` | 关闭弹层并丢弃未确认的草稿              | -    | -      |

## 无障碍

- 每一行带 `role="option"` 与 `aria-selected`、`aria-disabled`。
- 列头是 `role="button"`，并带 `aria-label` 与 `aria-current` 标记当前层。
- `check-strictly` 模式的确认按钮是 `role="button"` 并带 `aria-disabled`。
- 禁用整组件时根节点带 `aria-disabled="true"`。

## 主题变量

| 变量                                       | 用途                              |
| ------------------------------------------ | --------------------------------- |
| `--snake-color-primary`                    | 默认选中色、列头当前层与确认按钮  |
| `--snake-color-text`                       | 标题与选项文字颜色                |
| `--snake-color-text-secondary`             | 列头未选中层颜色                  |
| `--snake-color-text-muted`                 | 提示文案与空态文字颜色            |
| `--snake-color-divider`                    | 头部分隔线颜色                    |
| `--snake-color-surface`                    | 面板与列头背景                    |
| `--snake-color-surface-muted`              | 行按下态背景                      |
| `--snake-radius-large`                     | `round` 为 `true` 时的面板圆角    |
| `--snake-cascader-bg`                      | 面板背景                          |
| `--snake-cascader-header-height`           | 头部高度，默认 `48px`             |
| `--snake-cascader-header-padding-x`        | 头部与行的左右内边距，默认 `16px` |
| `--snake-cascader-title-font-size`         | 标题字号，默认 `16px`             |
| `--snake-cascader-title-font-weight`       | 标题字重，默认 `600`              |
| `--snake-cascader-confirm-font-size`       | 确认按钮字号，默认 `15px`         |
| `--snake-cascader-nav-bg`                  | 列头背景                          |
| `--snake-cascader-nav-item-color`          | 列头未选中层颜色                  |
| `--snake-cascader-nav-item-active-color`   | 选中色（列头、选项、对勾共用）    |
| `--snake-cascader-item-height`             | 行最小高度，默认 `48px`           |
| `--snake-cascader-item-padding-y`          | 行上下内边距，默认 `10px`         |
| `--snake-cascader-item-font-size`          | 选项字号，默认 `15px`             |
| `--snake-cascader-item-active-font-weight` | 选中项字重，默认 `600`            |
| `--snake-cascader-tip-font-size`           | 提示文案字号，默认 `12px`         |
| `--snake-cascader-tip-color`               | 提示文案颜色                      |
| `--snake-cascader-item-disabled-opacity`   | 禁用项透明度，默认 `0.4`          |
| `--snake-cascader-loading-mask`            | 异步加载遮罩颜色                  |

## 实现说明

弹层结构参考 [wot-ui](https://github.com/wot-ui/wot-ui) 的 `wd-cascader`（MIT）移植，数据处理（路径回显、异步缓存、任意级可选）与其保持一致。

弹层和列头都复用本库组件：外层是 [snake-action-sheet](/components/action-sheet)（标题栏 + `close` 插槽 + 进出场事件），列头是 [snake-tabs](/components/tabs)（`bar-match-item` 让下划线贴合当前层文案，并自动把当前列滚到中间）。因此与 wot-ui 有一处接口差异：`close-on-click-modal` 在本库叫 `close-on-click-overlay`（与 `snake-select-picker` 一致）。
