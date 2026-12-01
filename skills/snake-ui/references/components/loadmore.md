---
name: 'loadmore'
description: 'Snake UI Loadmore 加载更多参考。处理 loadmore、components 或相关 uni-app 使用问题时按需读取。'
triggers: ['loadmore', 'snake-loadmore', 'Loadmore', '加载更多']
---

# Loadmore 加载更多

用于列表底部反馈分页状态。组件不直接请求数据：点击待加载状态派发 `loadmore`，点击失败状态派发 `retry`，由业务更新 `status`。

## 平台兼容性

| H5  | App | 微信小程序 | 支付宝小程序 |
| :-: | :-: | :--------: | :----------: |
|  √  |  √  |     √      |      √       |

## 基础用法

```vue
<snake-loadmore :status="status" @loadmore="loadNextPage" />
```

## 配合列表触底加载

数据不满一屏时 `onReachBottom` 不会触发，所以要同时保留点击加载的入口。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { onReachBottom } from '@dcloudio/uni-app';
import type { LoadmoreStatus } from '@puresnake/snake-ui';

const status = ref<LoadmoreStatus>('loadmore');
const list = ref<string[]>([]);
const page = ref(0);

async function fetchPage() {
    status.value = 'loading';
    try {
        const next = await requestPage(page.value + 1);
        if (!next.length) {
            status.value = 'nomore';
            return;
        }
        page.value += 1;
        list.value.push(...next);
        status.value = 'loadmore';
    } catch {
        status.value = 'error';
    }
}

onReachBottom(() => {
    if (status.value === 'loadmore') fetchPage();
});
</script>

<template>
    <view v-for="item in list" :key="item">{{ item }}</view>
    <snake-loadmore :status="status" @loadmore="fetchPage" @retry="fetchPage" />
</template>
```

## 加载失败与重试

`status="error"` 时整块可点击，派发 `retry`；「重试」默认用主题主色突出，置空 `retry-text` 可以只留失败文案。

```vue
<snake-loadmore status="error" @retry="fetchPage" />
<snake-loadmore status="error" retry-text="" error-text="网络不给力，稍后再试" />
```

## 动画与结束线

```vue
<snake-loadmore status="loading" icon-type="flower" icon-color="#06D290" />
<snake-loadmore status="loading" icon-type="dots" :icon-size="20" />
<snake-loadmore status="nomore" is-dot nomore-text="已经到底啦" />
<snake-loadmore status="nomore" :line="false" />
<snake-loadmore status="nomore" line-length="50%" />
```

`iconType` 的 `circle` / `flower` / `dots` / `wave` 分别对应 `snake-loading` 的圆环、12 瓣点阵、三点跳动与柱状起伏；`spinner` 与 `flower` 是同一个动画的别名。

两侧分隔线默认是 24px 的短横；`lineLength` 改长度，传 `50%` 这类百分比会收回文字两侧铺满整行。

## 自定义内容

`default` 插槽替换待加载与没有更多状态的文案，`loading`、`error` 插槽替换对应状态的内容；两侧分隔线仍由组件的 `line` 控制。

```vue
<snake-loadmore status="nomore">
    <text class="footer-hint">已经到底啦，去首页逛逛</text>
</snake-loadmore>

<snake-loadmore status="error">
    <template #error>
        <text>加载失败</text>
        <text class="footer-retry" @click="fetchPage">点我再试一次</text>
    </template>
</snake-loadmore>
```

## API

### Props

| 参数           | 说明                                                                                              | 类型                     | 默认值         |
| -------------- | ------------------------------------------------------------------------------------------------- | ------------------------ | -------------- |
| `status`       | 状态，可选值 `loadmore`（待加载）/ `loading`（加载中）/ `nomore`（没有更多）/ `error`（加载失败） | `LoadmoreStatus`         | `loadmore`     |
| `loadText`     | 待加载文案；也可传 `{ loadmore, loading, nomore, error, retry }` 一次配置全部文案                 | `string \| LoadmoreText` | `加载更多`     |
| `loadingText`  | 加载中状态文案                                                                                    | `string`                 | `加载中`       |
| `nomoreText`   | 无更多数据文案                                                                                    | `string`                 | `没有更多了`   |
| `errorText`    | 加载失败文案                                                                                      | `string`                 | `加载失败`     |
| `retryText`    | 失败态的重试文案；置空则只显示失败文案                                                            | `string`                 | `重试`         |
| `bgColor`      | 背景颜色                                                                                          | `string`                 | `transparent`  |
| `icon`         | 加载中是否显示动画图标                                                                            | `boolean`                | `true`         |
| `iconType`     | 加载图标形态，可选值 `circle` / `flower` / `spinner` / `dots` / `wave`                            | `LoadmoreIconType`       | `circle`       |
| `iconColor`    | 加载图标颜色                                                                                      | `string`                 | 主题浅文本色   |
| `iconSize`     | 加载图标尺寸，数值按 px（375 稿）处理                                                             | `number \| string`       | `17`           |
| `retryColor`   | 重试文案颜色                                                                                      | `string`                 | 主题主色       |
| `isDot`        | `nomore` 状态是否用 `●` 代替文案                                                                  | `boolean`                | `false`        |
| `line`         | 是否显示文案两侧的分隔线                                                                          | `boolean`                | `true`         |
| `lineLength`   | 分隔线长度，数值按 px（375 稿）处理；传 `50%` 等百分比可铺满整行                                  | `number \| string`       | `24`           |
| `color`        | 文字颜色                                                                                          | `string`                 | 主题次要文字色 |
| `fontSize`     | 文字大小，数值按 px（375 稿）处理                                                                 | `UnitValue`              | `14`           |
| `marginTop`    | 组件顶部外边距                                                                                    | `UnitValue`              | `0`            |
| `marginBottom` | 组件底部外边距                                                                                    | `UnitValue`              | `0`            |
| `height`       | 组件高度，数值按 px（375 稿）处理                                                                 | `UnitValue`              | `auto`         |
| `customClass`  | 根节点自定义类名                                                                                  | `string`                 | `''`           |
| `customStyle`  | 根节点自定义样式                                                                                  | `StyleValue`             | `''`           |

### Events

| 事件名     | 触发时机                          | 参数          |
| ---------- | --------------------------------- | ------------- |
| `loadmore` | `status` 为 `loadmore` 时点击组件 | -             |
| `retry`    | `status` 为 `error` 时点击组件    | -             |
| `click`    | 点击组件，任何状态都触发          | 当前 `status` |

### Slots

| 插槽名    | 说明                                          |
| --------- | --------------------------------------------- |
| `default` | 替换 `loadmore` 与 `nomore` 状态的文案        |
| `loading` | 替换 `loading` 状态的内容（图标与文案）       |
| `error`   | 替换 `error` 状态的内容（失败文案与重试入口） |

## 主题变量

| 变量名                         | 说明             |
| ------------------------------ | ---------------- |
| `--snake-color-text-light`     | 加载图标默认颜色 |
| `--snake-color-text-secondary` | 状态文字默认颜色 |
| `--snake-color-primary`        | 重试文案默认颜色 |
