---
name: 'fab'
description: 'Snake UI Fab 悬浮按钮参考。处理 fab、components 或相关 uni-app 使用问题时按需读取。'
triggers: ['fab', 'snake-fab', 'Fab', '悬浮按钮']
---

# Fab 悬浮按钮

悬浮在页面之上的主操作按钮：触发器固定在视口上，动作菜单由默认插槽自由组合，可拖动并自动吸边。

## 平台兼容性

| H5  | App | 微信小程序 | 支付宝小程序 |
| :-: | :-: | :--------: | :----------: |
|  √  |  √  |     √      |      √       |

展开方向依赖 `uni.createSelectorQuery` 测量动作区尺寸，测量不可用时保持 `direction` 的配置值，不会出现方向错乱。

## 基础用法

动作菜单写在默认插槽里，顺序即「离触发器由远到近」的顺序：

```vue
<template>
    <snake-fab @click="onTrigger">
        <snake-button shape="circle" size="mini" type="success" icon="star" @click="favorite" />
        <snake-button shape="circle" size="mini" type="warning" icon="chat" @click="contact" />
        <snake-button shape="circle" size="mini" type="primary" icon="share" @click="share" />
    </snake-fab>
</template>

<script setup lang="ts">
function favorite() {
    uni.showToast({ title: '已收藏', icon: 'none' });
}

function contact() {
    uni.showToast({ title: '联系客服', icon: 'none' });
}

function share() {
    uni.showToast({ title: '分享', icon: 'none' });
}

function onTrigger() {
    // 触发器被点击，早于展开/收起
}
</script>
```

触发器默认是主题色圆形按钮，展开时图标从 `plus` 切换为 `close`；`expandable="false"` 时点击触发器只派发 `click`，可以当普通悬浮按钮用：

```vue
<snake-fab :expandable="false" @click="publish" />
```

## 位置与方向

`position` 控制停靠位置，`direction` 控制动作菜单往哪一侧展开：

```vue
<snake-fab position="left-center" direction="right" :gap="24" />
```

| position 可选值 | 说明         |
| --------------- | ------------ |
| `right-bottom`  | 右下（默认） |
| `right-top`     | 右上         |
| `left-top`      | 左上         |
| `left-bottom`   | 左下         |
| `left-center`   | 左侧居中     |
| `right-center`  | 右侧居中     |
| `top-center`    | 顶部居中     |
| `bottom-center` | 底部居中     |

| direction 可选值 | 说明             |
| ---------------- | ---------------- |
| `top`            | 向上展开（默认） |
| `bottom`         | 向下展开         |
| `left`           | 向左展开         |
| `right`          | 向右展开         |

展开前会实测动作区尺寸：放不下就翻到对侧，两侧都放不下时保持 `direction`，由 `position` 决定是否够用。

`gap` 支持只写需要的边，缺省的边取 16：

```vue
<snake-fab :gap="{ bottom: 96, right: 20 }" />
```

运行中修改 `position`、`gap`、`size` 或 `direction` 会重新停靠，并按新的可用空间重新选向；拖动过的位置也会随之重置，拖动只影响当前这次摆放。

## 拖动与吸边

`draggable` 打开后按住触发器拖动，松手自动吸附到较近的左右边缘，并重新判断展开方向：

```vue
<snake-fab draggable :gap="12" />
```

触发器上的 `touchmove` 会阻止页面滚动，因此拖动过程中页面不会跟着滚动；轻点判定在 `touchend` 完成，拖动不会误触发点击。

## 自定义触发器

`trigger` 插槽整体替换默认触发器，插槽参数带 `active` / `disabled` 以及 `close()` / `toggle()`：

```vue
<snake-fab position="left-bottom" :expandable="false">
    <template #trigger="{ disabled, close }">
        <view class="share-pill" @click="share">
            <snake-icon name="share" :size="18" color="#ffffff" />
            <text class="share-pill__text">分享给朋友</text>
        </view>
    </template>
</snake-fab>
```

此时触发器尺寸由自己的样式决定；`size` 只用于计算停靠位置，挂载后组件会按实测尺寸校正边界。

## 受控展开

`v-model:active` 受控展开，配合 `open()` / `close()` / `toggle()` 可以由页面按钮驱动：

```vue
<template>
    <snake-fab ref="fabRef" v-model:active="active">
        <snake-button shape="circle" size="mini" type="primary" icon="share" />
    </snake-fab>
    <snake-button @click="openMenu">展开菜单</snake-button>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { FabExpose } from '@puresnake/snake-ui';

const active = ref(false);
const fabRef = ref<FabExpose | null>(null);

function openMenu() {
    fabRef.value?.open();
}
</script>
```

## API

### Props

| 参数           | 说明                                                                    | 类型               | 默认值         |
| -------------- | ----------------------------------------------------------------------- | ------------------ | -------------- |
| `type`         | 触发器主题色，可选 `primary` / `success` / `warning` / `error` / `info` | `FabType`          | `primary`      |
| `position`     | 停靠位置，可选值见「位置与方向」                                        | `FabPosition`      | `right-bottom` |
| `direction`    | 动作区展开方向，可选 `top` / `right` / `bottom` / `left`                | `FabDirection`     | `top`          |
| `gap`          | 与视口四边的间距，数字表示四边同值                                      | `number \| FabGap` | `16`           |
| `size`         | 触发器直径，数值按 px（375 稿）处理                                     | `UnitValue`        | `48`           |
| `zIndex`       | 按钮层级                                                                | `number`           | `999`          |
| `disabled`     | 是否禁用，禁用时不响应拖动与点击                                        | `boolean`          | `false`        |
| `draggable`    | 是否可拖动，松手吸附到较近的左右边缘                                    | `boolean`          | `false`        |
| `expandable`   | 点击触发器是否展开动作区，`false` 时只派发 `click`                      | `boolean`          | `true`         |
| `active`       | 动作区是否展开，支持 `v-model:active`                                   | `boolean`          | `false`        |
| `inactiveIcon` | 未展开时默认触发器的图标名                                              | `string`           | `plus`         |
| `activeIcon`   | 展开时默认触发器的图标名                                                | `string`           | `close`        |
| `iconSize`     | 默认触发器图标尺寸，数值按 px（375 稿）处理                             | `UnitValue`        | `20`           |
| `customClass`  | 根节点自定义类名                                                        | `string`           | `''`           |
| `customStyle`  | 根节点自定义样式                                                        | `StyleValue`       | `''`           |

`gap`、`size`、`iconSize` 的裸数字按 375 稿 px 处理，带单位的字符串原样生效，例如 `size="112rpx"`。

### Events

| 事件名          | 说明                                 | 参数              |
| --------------- | ------------------------------------ | ----------------- |
| `click`         | 触发器被点击时触发，早于展开状态变化 | `event: unknown`  |
| `change`        | 动作区展开状态变化时触发             | `active: boolean` |
| `update:active` | `v-model:active` 的更新事件          | `active: boolean` |

### Methods

通过 `ref` 调用：

| 方法名   | 说明                                   | 参数 |
| -------- | -------------------------------------- | ---- |
| `open`   | 展开动作区，空间不足时先翻转方向再展开 | -    |
| `close`  | 收起动作区                             | -    |
| `toggle` | 在展开与收起之间切换                   | -    |

### Slots

| 插槽名    | 说明                                                       |
| --------- | ---------------------------------------------------------- |
| `default` | 动作区内容，插槽参数 `{ active, disabled, close, toggle }` |
| `trigger` | 整体替换默认触发器，插槽参数同 `default`                   |

## 主题变量

| 变量                    | 用途                          |
| ----------------------- | ----------------------------- |
| `--snake-color-primary` | `type="primary"` 的触发器底色 |
| `--snake-color-success` | `type="success"` 的触发器底色 |
| `--snake-color-warning` | `type="warning"` 的触发器底色 |
| `--snake-color-error`   | `type="error"` 的触发器底色   |
| `--snake-color-info`    | `type="info"` 的触发器底色    |
| `--snake-color-white`   | 默认触发器图标颜色            |
| `--snake-color-shadow`  | 触发器投影颜色                |

需要换品牌色时覆盖对应变量即可，例如让主色按钮跟随自定义主题：

```scss
.page-with-fab {
    --snake-color-primary: #ff6a0c;
}
```

动作项本身是插槽内容，样式完全由使用方决定，组件不做额外包裹与限制。
