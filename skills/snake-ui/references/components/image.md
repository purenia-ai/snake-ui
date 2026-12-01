---
name: 'image'
description: 'Snake UI Image 图片参考。处理 image、components 或相关 uni-app 使用问题时按需读取。'
triggers: ['image', 'snake-image', 'Image', '图片']
---

# Image 图片

封装 uni-app `image`，提供加载、失败、淡入、圆角、圆形、WebP、长按菜单和图片预览能力。`src` 变化时只重置状态、由原生 `image` 自己重新请求；要就地重试同一地址时调用 `reload()`。

## 平台兼容性

| H5  | App | 微信小程序 | 支付宝小程序 |
| :-: | :-: | :--------: | :----------: |
|  √  |  √  |     √      |      √       |

## 基础用法

```vue
<snake-image
    src="/static/logo.png"
    alt="Snake UI 标志"
    width="100%"
    height="160px"
    mode="aspectFill"
    :radius="16"
    preview
/>
<snake-image src="/static/avatar.png" alt="用户头像" width="60px" height="60px" shape="circle" />
```

## 加载状态

### 加载中

加载中默认在浅灰占位块（`--snake-color-surface-muted`）内居中显示静态 `photo` 图标，图标尺寸跟随容器短边收敛在 12–24px 之间。需要品牌占位图时传 `loading-img`，需要动效、文字或骨架屏时使用 `loading` 插槽。

```vue
<!-- 默认表现：占位块 + 静态 photo 图标 -->
<snake-image src="/static/product.png" width="100%" height="110px" />

<!-- 品牌占位图 -->
<snake-image src="/static/product.png" width="100%" height="110px" loading-img="/static/image-loading.png" />

<!-- 需要动画时显式声明 -->
<snake-image src="/static/product.png" width="100%" height="110px">
  <template #loading>
    <snake-loading size="24" />
  </template>
</snake-image>
```

加载态默认不使用动画，需要转圈、文案或骨架屏时由 `loading` 插槽自行组合。传入 `loading-icon=""` 只保留占位底色；传入 `show-loading="false"` 可隐藏整层加载反馈。

### 加载失败

失败时默认在浅灰占位块中显示居中图标（默认 `error-circle`），图标尺寸与加载状态一致，不在图片内叠加文案。简单的错误图使用 `error-img`；需要文案等自定义内容时使用 `error` 插槽，插槽内容会替换默认图标。

```vue
<snake-image src="/static/not-found.png" width="100%" height="110px" error-img="/static/image-error.png" />

<snake-image src="/static/not-found.png" width="100%" height="110px">
  <template #error>
    <view class="image-error">图片暂时无法显示</view>
  </template>
</snake-image>
```

传入 `show-error="false"` 可隐藏失败反馈。两个状态的渲染优先级均为：同名插槽 > `loading-img` / `error-img` > 默认图标；占位图自身请求失败时同样回退到默认图标，不会停留在空白状态。`src` 为空时按占位图标显示。

替换 `src` 时图片节点保持常驻，只重置状态，因此不会打断淡入或多发一次请求；失败态则会卸载图片节点，由占位层接管显示，`reload()` 重新挂载节点完成"同地址重试"。

`height="auto"` 下失败态由占位层撑高（不小于 60px），容器不会塌成 0；若同时关闭 `show-error`，失败态没有任何占位内容，容器高度为 0，此时请给 `width` / `height` 显式赋值。

## 视口懒加载

`lazy-load` 使用 `uni.createIntersectionObserver`，仅在进入视口预加载距离后创建真实图片请求。组件不会同时启用原生 `image` 的 `lazy-load`，避免两套懒加载调度相互影响。`loadingImg` 与 `errorImg` 在组件内部按状态直接渲染，未配置时才回退为默认图标；需要复杂状态内容时使用同名插槽，插槽优先。

```vue
<snake-image
    src="/static/product.png"
    lazy-load
    :lazy-threshold="160"
    loading-img="/static/image-loading.png"
    error-img="/static/image-error.png"
/>
```

`lazy-threshold` 默认为 `100`；数值越大，图片会在距视口更远的位置开始请求。

## 展示样式

### 填充模式

通过 `mode` 控制图片在容器内的裁剪和对齐方式，常用商品图使用 `aspectFill`，完整展示图片使用 `aspectFit`。

```vue
<snake-image src="/static/product.png" width="100px" height="100px" mode="aspectFill" />
<snake-image src="/static/product.png" width="100px" height="100px" mode="aspectFit" />
```

### 圆形与圆角

```vue
<snake-image src="/static/avatar.png" width="60px" height="60px" shape="circle" />
<snake-image src="/static/product.png" width="120px" height="90px" :radius="16" />
```

## 图片预览

传入 `preview` 后，点击图片会调用 `uni.previewImage`。使用 `preview-urls` 可提供预览图集合；集合应包含当前 `src`。

```vue
<snake-image
    src="/static/product-1.png"
    width="120px"
    height="120px"
    preview
    :preview-urls="['/static/product-1.png', '/static/product-2.png']"
/>
```

## API

### Props

| 参数                  | 说明                                                        | 类型                  | 默认值         |
| --------------------- | ----------------------------------------------------------- | --------------------- | -------------- |
| `src`                 | 图片资源地址                                                | `string`              | `''`           |
| `alt`                 | 图片替代文本                                                | `string`              | `''`           |
| `mode`                | 裁剪缩放模式，如 `scaleToFill` / `aspectFit` / `aspectFill` | `ImageMode`           | `scaleToFill`  |
| `width`               | 组件宽度                                                    | `UnitValue`           | `100%`         |
| `height`              | 组件高度，传 `auto` 表示自适应                              | `UnitValue \| 'auto'` | `auto`         |
| `shape`               | 形状，可选值 `square`（方形）/ `circle`（圆形）             | `string`              | `square`       |
| `radius`              | 圆角尺寸，数值按 px（375 稿）处理                           | `UnitValue`           | `0`            |
| `lazyLoad`            | 是否开启视口懒加载，进入预加载范围后才请求真实图片          | `boolean`             | `false`        |
| `lazyThreshold`       | 视口懒加载的预加载距离                                      | `number`              | `100`          |
| `showMenuByLongpress` | 是否开启长按识别菜单                                        | `boolean`             | `false`        |
| `webp`                | 是否默认使用 WebP                                           | `boolean`             | `false`        |
| `fade`                | 是否开启淡入动画                                            | `boolean`             | `true`         |
| `duration`            | 淡入动画持续时间，单位 ms                                   | `number`              | `300`          |
| `bgColor`             | 背景颜色，未设置时使用 `--snake-color-surface-muted`        | `string`              | -              |
| `showLoading`         | 是否显示加载占位层（底色 + 状态图标）                       | `boolean`             | `true`         |
| `loadingIcon`         | 加载状态图标名称，默认静态图标；传 `''` 只留占位底色        | `string`              | `photo`        |
| `loadingImg`          | 加载中显示的占位图片地址                                    | `string`              | `''`           |
| `showError`           | 是否显示加载失败反馈                                        | `boolean`             | `true`         |
| `errorIcon`           | 加载失败图标名称                                            | `string`              | `error-circle` |
| `errorImg`            | 加载失败显示的回退图片地址                                  | `string`              | `''`           |
| `preview`             | 点击图片时是否调用 `uni.previewImage` 预览                  | `boolean`             | `false`        |
| `previewUrls`         | 预览图集合，应包含当前 `src`                                | `string[]`            | -              |
| `customClass`         | 根节点自定义类名                                            | `string`              | `''`           |
| `customStyle`         | 根节点自定义样式                                            | `StyleValue`          | `''`           |

### Events

| 事件名  | 触发时机     | 参数    |
| ------- | ------------ | ------- |
| `load`  | 图片加载成功 | `event` |
| `error` | 图片加载失败 | `event` |
| `click` | 点击图片     | `event` |

### Methods

| 方法名   | 说明                                                                                            | 参数 |
| -------- | ----------------------------------------------------------------------------------------------- | ---- |
| `reload` | 按当前 `src` 和懒加载策略重新请求图片：成功态下先卸载再挂载图片节点，从而对同一地址重新发起请求 | -    |

### Slots

| 插槽名    | 说明               |
| --------- | ------------------ |
| `loading` | 自定义加载状态     |
| `error`   | 自定义加载失败状态 |

## 主题变量

| 变量名                        | 说明                       |
| ----------------------------- | -------------------------- |
| `--snake-color-surface-muted` | 图片容器默认背景色         |
| `--snake-color-text-muted`    | 状态图标默认颜色           |
| `--snake-image-status-color`  | 加载状态文字与图标颜色     |
| `--snake-image-status-bg`     | 加载与失败占位块背景色     |
| `--snake-image-error-color`   | 加载失败状态文字与图标颜色 |
