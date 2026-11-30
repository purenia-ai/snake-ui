<template>
    <view class="snake-sticky">
        <view class="snake-sticky__wrap" :class="[elClass, customClass]" :style="placeholderStyle">
            <view class="snake-sticky__content" :class="contentClass" :style="contentStyle">
                <slot />
            </view>
        </view>
    </view>
</template>

<script setup lang="ts">
/**
 * @component Sticky
 * @description 三层结构吸顶（外层容器 / 占位层 / 内容层）：测得可信几何后占位层常驻定高、内容层常驻绝对定位，fixed 切换不改变文档流；未测到几何前内容暂留文档流，且绝不带着无效宽高吸顶。判定线区分内容坐标（getRect）与视口坐标（IntersectionObserver）——H5 内置导航栏在视口内，节点信息已扣掉它而观察回调没有，混用会让吸顶整体偏移 44px。不支持 Observer 的环境降级为宿主推送滚动位置。
 * @see /components/sticky
 */

import {
    computed,
    getCurrentInstance,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
    type CSSProperties
} from 'vue';
import { getRect } from '../../libs/function/getRect';
import { guid } from '../../libs/function/guid';
import type { StickyEmits, StickyProps } from './types';

defineOptions({ name: 'Sticky', options: { virtualHost: true, styleIsolation: 'shared' } });

const props = withDefaults(defineProps<StickyProps>(), {
    offsetTop: 0,
    zIndex: 10,
    disabled: false,
    bgColor: 'transparent',
    scrollTop: 0,
    index: 0,
    customClass: '',
    customStyle: ''
});
const emit = defineEmits<StickyEmits>();
const instance = getCurrentInstance();

const fixed = ref(false);
const height = ref(0);
const width = ref(0);
const left = ref(0);
// H5 内置导航栏高度。uni-app 用 --window-top 下发（页面无导航栏时是 0），
// 其余端原生导航栏在视口之外，恒为 0。
const navCompensation = ref(0);

// 每个实例唯一类名，避免 CMS 循环中多个实例互相串扰：
// elClass 观察/取位占位层（吸顶判定依据它在文档流中的位置），contentClass 测量内容层（占位层高度被常驻样式钉死后，只有内容层能反映真实高度）。
const elClass = guid('snake-sticky');
const contentClass = guid('snake-sticky-content');
// 是否支持 IntersectionObserver（H5 / 微信小程序 / App 均支持）。
const supportsObserver = typeof uni !== 'undefined' && typeof uni.createIntersectionObserver === 'function';

let contentObserver: any = null;
// 高度校正会在下一个事件循环重建观察器，卸载后不能再建。
let destroyed = false;
// #ifdef H5
// H5 端用浏览器原生 ResizeObserver 监听内容尺寸（小程序端无对应 API，靠越线时机补测兜底），
// 不引入双 scroll-view 探测，CMS 多实例场景零额外节点。
let contentResizeObserver: ResizeObserver | null = null;
// #endif

function unitNumber(value: number | string | null | undefined) {
    const number = Number.parseFloat(String(value ?? 0));
    return Number.isFinite(number) ? number : 0;
}
function offsetTopPx(value: number | string | null | undefined) {
    const number = unitNumber(value);
    return number;
}
// 正规化 disabled，避免宿主把 "false" 字符串传进来后被当成 true。
const isDisabled = computed(() => {
    // CMS 数据可能传入字符串布尔值，公共类型保持 boolean，此处按 unknown 归一化。
    const value = props.disabled as unknown;
    return value === true || value === 1 || value === '1' || value === 'true';
});
// customNavHeight 显式传入（含 0）表示页面自己交代了顶部区域，不再自动补偿；
// 未传入时才按 H5 内置导航栏兜底。undefined / null / '' 都视为未传。
const hasCustomNavHeight = computed(() => {
    const value = props.customNavHeight as unknown;
    return value !== undefined && value !== null && value !== '';
});
// 内容坐标系里的吸顶线：offsetTop + 页面自绘的顶部区域。
// 原生导航栏不在内容坐标系里，所以不参与这个值。
const contentTop = computed(() => offsetTopPx(props.offsetTop) + unitNumber(props.customNavHeight));
// 视口坐标系里的吸顶线，也就是 fixed 的 top：内容坐标系 + H5 内置导航栏补偿。
// 显式传了 customNavHeight 说明页面自己交代了顶部区域，不再叠加内置导航栏。
const fixedTop = computed(() => contentTop.value + (hasCustomNavHeight.value ? 0 : navCompensation.value));
// 测得高度后进入「常驻占位」模式：占位层定高并成为内容层的包含块，
// 内容层常驻 absolute、吸顶时才换成 fixed —— 两种定位都不参与文档流，切换瞬间零布局变化。
// 未测到高度（首帧/降级）前内容保持 static 参与流，避免首屏高度为 0 的空窗。
const measured = computed(() => height.value > 0);
const placeholderStyle = computed<CSSProperties>(() =>
    measured.value ? { height: `${height.value}px`, position: 'relative' } : {}
);
const contentStyle = computed(() => [
    (fixed.value
        ? { position: 'fixed', top: `${fixedTop.value}px`, left: `${left.value}px`, width: `${width.value}px` }
        : measured.value
          ? { position: 'absolute', top: '0px', left: '0px', width: '100%' }
          : { position: 'static' }) as CSSProperties,
    { zIndex: props.zIndex, backgroundColor: props.bgColor },
    props.customStyle
]);

// #ifdef H5
/**
 * 读取 uni-app H5 内置导航栏高度。
 * uni-app 把导航栏放在视口内并用 --window-top 下发（无导航栏的页面是 0），
 * 读不到时按 44 兜底，避免自定义导航栏页面被硬编码的 44 顶偏。
 */
function readNavCompensation() {
    if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') return 44;
    const value = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--window-top'));
    return Number.isFinite(value) ? value : 44;
}
navCompensation.value = readNavCompensation();
// #endif

async function setFixed(value: boolean) {
    if (fixed.value === value) return;
    // 吸顶瞬间补一次测量：内容（如 CMS 筛选数据）异步渲染时，挂载期重试可能仍测到 0。
    // 内容层常驻 absolute、按内容自然高度撑开，此刻测得的就是真实高宽与吸顶坐标。
    if (value) {
        await measure();
        // 没有可信几何（降级/查询失败）时宁可不吸顶：fixed 内容带着 0 宽高会渲染成一块空白，
        // 而占位层仍留着高度，看起来就是「吸顶那块什么都没有」。
        if (height.value <= 0 || width.value <= 0) return;
    }
    fixed.value = value;
    const detail = { isFixed: value, index: props.index };
    if (value) emit('fixed', detail);
    else emit('unfixed', detail);
    emit('change', detail);
}

function disconnectObserver() {
    if (contentObserver) {
        contentObserver.disconnect();
        contentObserver = null;
    }
}

// 高度校正后会重建观察器，放到下一轮事件循环里做，避免在回调栈内断开正在派发的 observer。
function scheduleReobserve() {
    setTimeout(observeContent, 0);
}

function observeContent() {
    disconnectObserver();
    if (destroyed || !supportsObserver) return;
    // 观察根的顶边取「吸顶线 + 自身高度」：占位层的可见比例随位置连续变化（比例 = (top - 吸顶线) / 高度），
    // 越过吸顶线时比例恰好归零。只用阈值 0，吸顶与解除都发生在同一条线上；根顶边若只取吸顶线，
    // 高于可视区的吸顶块比例永远到不了 1，初始回调之后会彻底静默。
    const offset = fixedTop.value + height.value;
    contentObserver = uni.createIntersectionObserver(instance?.proxy as any, { thresholds: [0] });
    contentObserver.relativeToViewport({ top: -offset });
    contentObserver.observe(`.${elClass}`, (res: any) => {
        if (isDisabled.value) return;
        const rect = res.boundingClientRect || {};
        // 占位层高度是常驻定值，回调里检测不到内容变化；在越线时机补测内容层，漂移超过 1px 才重建观察。
        const before = height.value;
        void measure().then(() => {
            if (Math.abs(height.value - before) > 1) scheduleReobserve();
        });
        // 观察回调给的是原生视口坐标：H5 里它含内置导航栏，判定用 fixedTop。
        // 判定取严格小于：正好压在吸顶线上不算吸顶，页面静止时不会进入 fixed，
        // 也就不会把静止态的几何当成吸顶快照。
        setFixed(Number(rect.top) < fixedTop.value);
    });
    // 观察建立时页面可能已经滚过吸顶线（返回页恢复滚动、锚点跳转、首屏带锚点），补一次实时判定。
    // getRect 给的是内容坐标（H5 已扣掉 --window-top），判定用 contentTop。
    getRect(`.${elClass}`, instance).then(rect => {
        if (!rect.height || isDisabled.value) return;
        setFixed(Number(rect.top) < contentTop.value);
    });
}

// 降级方案：环境不支持 IntersectionObserver 时，由宿主推送的 scrollTop 触发实时几何判定。
function syncByScrollTop() {
    if (isDisabled.value) return;
    getRect(`.${elClass}`, instance).then(rect => {
        if (!rect.height) return;
        setFixed(Number(rect.top) < contentTop.value);
    });
}

/**
 * 一次测量取两份几何：内容层的高度（占位层定高后只有它能反映真实内容高度）、占位层的宽高与左偏移
 * （内容层吸顶后是 fixed 快照，拿它当下一轮输入会把快照越锁越死）。
 * 两份都有效才采纳；用「测不到就保留旧值」会把首帧的坏几何钉死，之后再也没有修正机会。
 */
async function measure() {
    const [contentRect, wrapRect] = await Promise.all([
        getRect(`.${contentClass}`, instance),
        getRect(`.${elClass}`, instance)
    ]);
    const nextHeight = Number(contentRect?.height) || 0;
    const nextWidth = Number(wrapRect?.width) || 0;
    if (nextHeight <= 0 || nextWidth <= 0) return false;
    height.value = nextHeight;
    width.value = nextWidth;
    left.value = Number(wrapRect?.left) || 0;
    return true;
}

async function update() {
    await nextTick();
    if (isDisabled.value) return;
    if (typeof uni === 'undefined' || typeof uni.createSelectorQuery !== 'function') return;
    // 兼容 MP 首屏异步内容/布局未完成时测量为 0 的情况：最多重试 5 次，避免首次拿到 0 就直接放弃。
    for (let attempt = 0; attempt < 5; attempt++) {
        if (await measure()) break;
        await new Promise(resolve => setTimeout(resolve, 50));
    }
    nextTick(() => {
        if (supportsObserver) observeContent();
        else syncByScrollTop();
    });
}

// 视口尺寸变化（旋转、分栏、键盘弹出）会让吸顶快照的 left、width 过期，重测才能回到当前布局。
function handleViewportResize() {
    // #ifdef H5
    navCompensation.value = readNavCompensation();
    // #endif
    if (!isDisabled.value) void update();
}

watch(
    () => [props.offsetTop, props.customNavHeight],
    () => {
        if (!isDisabled.value) void update();
    }
);
watch(
    () => isDisabled.value,
    disabled => {
        if (disabled) {
            setFixed(false);
            disconnectObserver();
        } else {
            void update();
        }
    }
);
// scrollTop 仅作为降级方案的触发源；支持 Observer 时吸顶由观察回调驱动，不参与计算。
watch(
    () => props.scrollTop,
    () => {
        if (!supportsObserver) syncByScrollTop();
    }
);
onMounted(() => {
    void update();
    // #ifdef H5
    // 内容尺寸变化（异步数据、图片加载）→ 重测并重建观察，H5 端无需等待越线时机。
    if (typeof document !== 'undefined' && typeof ResizeObserver === 'function') {
        const contentEl = document.querySelector(`.${contentClass}`);
        if (contentEl) {
            contentResizeObserver = new ResizeObserver(() => void update());
            contentResizeObserver.observe(contentEl);
        }
    }
    // #endif
    if (typeof uni !== 'undefined' && typeof uni.onWindowResize === 'function') {
        uni.onWindowResize(handleViewportResize);
    }
});
onBeforeUnmount(() => {
    destroyed = true;
    disconnectObserver();
    // #ifdef H5
    contentResizeObserver?.disconnect();
    contentResizeObserver = null;
    // #endif
    if (typeof uni !== 'undefined' && typeof uni.offWindowResize === 'function') {
        uni.offWindowResize(handleViewportResize);
    }
});
defineExpose({ update });
</script>
