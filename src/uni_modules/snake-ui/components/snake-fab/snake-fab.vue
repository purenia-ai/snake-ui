<template>
    <view
        class="snake-fab"
        :class="[customClass, { 'is-dragging': dragging, 'is-disabled': disabled }]"
        :style="rootStyle"
    >
        <view
            class="snake-fab__trigger"
            :class="[`snake-fab__trigger--${type}`, { 'snake-fab__trigger--disabled': disabled }]"
            :style="triggerStyle"
            :hover-class="disabled ? 'none' : 'snake-fab__trigger--hover'"
            :hover-stay-time="70"
            @touchstart="handleTouchStart"
            @touchmove.stop.prevent="handleTouchMove"
            @touchend="handleTouchEnd"
            @touchcancel="resetTouch"
            @click.stop="handleTriggerClick"
        >
            <slot name="trigger" :active="innerActive" :disabled="disabled" :close="close" :toggle="toggle">
                <Icon
                    :name="innerActive ? activeIcon : inactiveIcon"
                    :size="iconSizeValue"
                    color="var(--snake-color-white, #ffffff)"
                />
            </slot>
        </view>
        <view
            v-if="expandable"
            class="snake-fab__actions"
            :class="[
                `snake-fab__actions--${innerDirection}`,
                dockRight ? 'snake-fab__actions--dock-right' : 'snake-fab__actions--dock-left',
                { 'snake-fab__actions--open': innerActive }
            ]"
        >
            <slot :active="innerActive" :disabled="disabled" :close="close" :toggle="toggle" />
        </view>
    </view>
</template>

<script setup lang="ts">
/**
 * @component Fab
 * @description 页面级悬浮按钮：八种停靠位置、四向展开的动作区、拖动吸边，以及空间不足时自动翻转展开方向。
 * @see /components/fab
 */

import { computed, getCurrentInstance, nextTick, onMounted, reactive, ref, watch } from 'vue';
import zIndex from '../../libs/config/zIndex';
import { getSystemInfo } from '../../libs/function/system';
import { addUnit, unitToPx } from '../../libs/function/unit';
import Icon from '../snake-icon/snake-icon.vue';
import type { FabDirection, FabEmits, FabExpose, FabGap, FabPosition, FabProps } from './types';

defineOptions({ name: 'Fab', options: { virtualHost: true, styleIsolation: 'shared' } });

const props = withDefaults(defineProps<FabProps>(), {
    type: 'primary',
    position: 'right-bottom',
    direction: 'top',
    gap: 16,
    size: 48,
    zIndex: zIndex.fab,
    disabled: false,
    draggable: false,
    expandable: true,
    active: false,
    inactiveIcon: 'plus',
    activeIcon: 'close',
    iconSize: 20,
    customClass: '',
    customStyle: ''
});
const emit = defineEmits<FabEmits>();

/** 超过该位移才判定为拖动，轻点时的轻微抖动不算。 */
const DRAG_THRESHOLD = 6;
/** 方向判断留出的余量，贴边展开时不至于压住触发器。 */
const FLIP_TOLERANCE = 8;
/** touchend 已处理轻点后，合成点击的忽略窗口，单位 ms。 */
const TAP_WINDOW = 400;
/** gap 缺省值，与 action 区的 8px 留白一起构成默认呼吸感。 */
const DEFAULT_GAP = 16;

const instance = getCurrentInstance();
const systemInfo = getSystemInfo();
/** 固定定位的坐标空间就是页面视口，与 windowWidth / windowHeight 一致。 */
const viewport = reactive({
    width: Number(systemInfo.windowWidth) || 375,
    height: Number(systemInfo.windowHeight) || 667
});
const box = reactive({ width: unitToPx(props.size), height: unitToPx(props.size) });
const pos = reactive({ left: 0, top: 0 });
const innerActive = ref(props.active);
const innerDirection = ref<FabDirection>(props.direction);
const dragging = ref(false);
/** 动作区实测尺寸，用于判断展开方向放不放得下；测量失败时保持配置方向。 */
const actionRect = ref<{ width: number; height: number } | null>(null);

const iconSizeValue = computed<string | number>(() => props.iconSize ?? 20);

const resolvedGap = computed<Required<FabGap>>(() => {
    const gap = props.gap;
    if (typeof gap === 'number') return { top: gap, right: gap, bottom: gap, left: gap };
    return {
        top: gap?.top ?? DEFAULT_GAP,
        right: gap?.right ?? DEFAULT_GAP,
        bottom: gap?.bottom ?? DEFAULT_GAP,
        left: gap?.left ?? DEFAULT_GAP
    };
});

/** 拖动边界随尺寸与间距收敛。 */
const bounds = computed(() => {
    const gap = resolvedGap.value;
    return {
        minLeft: gap.left,
        minTop: gap.top,
        maxLeft: Math.max(gap.left, viewport.width - box.width - gap.right),
        maxTop: Math.max(gap.top, viewport.height - box.height - gap.bottom)
    };
});

/**
 * 动作区宽于触发器时朝哪边溢出：贴着哪一侧就把内容对齐到那一侧，
 * 否则带文字的宽动作项会被推到屏幕外。
 */
const dockRight = computed(() => pos.left + box.width / 2 >= viewport.width / 2);

const rootStyle = computed(() => [
    {
        left: `${pos.left}px`,
        top: `${pos.top}px`,
        zIndex: Number(props.zIndex) || zIndex.fab
    },
    props.customStyle
]);
const triggerStyle = computed(() => ({ width: addUnit(props.size), height: addUnit(props.size) }));

function clamp(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value));
}

function setPosition(left: number, top: number) {
    const limit = bounds.value;
    pos.left = clamp(left, limit.minLeft, limit.maxLeft);
    pos.top = clamp(top, limit.minTop, limit.maxTop);
}

/** 停靠位置只决定初值：拖动过的按钮不因为父组件重渲染而跳回原位。 */
function applyPosition(position: FabPosition) {
    const gap = resolvedGap.value;
    const horizontalCenter = Math.round((viewport.width - box.width) / 2);
    const verticalCenter = Math.round((viewport.height - box.height) / 2);
    const rightEdge = viewport.width - box.width - gap.right;
    const bottomEdge = viewport.height - box.height - gap.bottom;
    const lefts: Record<FabPosition, number> = {
        'left-top': gap.left,
        'right-top': rightEdge,
        'left-bottom': gap.left,
        'right-bottom': rightEdge,
        'left-center': gap.left,
        'right-center': rightEdge,
        'top-center': horizontalCenter,
        'bottom-center': horizontalCenter
    };
    const tops: Record<FabPosition, number> = {
        'left-top': gap.top,
        'right-top': gap.top,
        'left-bottom': bottomEdge,
        'right-bottom': bottomEdge,
        'left-center': verticalCenter,
        'right-center': verticalCenter,
        'top-center': gap.top,
        'bottom-center': bottomEdge
    };
    setPosition(lefts[position], tops[position]);
}

function queryRect(selector: string): Promise<{ width: number; height: number } | null> {
    return new Promise(resolve => {
        if (typeof uni === 'undefined' || typeof uni.createSelectorQuery !== 'function') {
            resolve(null);
            return;
        }
        try {
            uni.createSelectorQuery()
                .in(instance?.proxy)
                .select(selector)
                .boundingClientRect(rect => {
                    const target = (Array.isArray(rect) ? rect[0] : rect) as { width?: number; height?: number } | null;
                    const width = Number(target?.width);
                    const height = Number(target?.height);
                    resolve(width > 0 && height > 0 ? { width, height } : null);
                })
                .exec();
        } catch {
            resolve(null);
        }
    });
}

/** 自定义触发器未必是 size 声明的尺寸，量到实际值再算边界。 */
async function measureTrigger() {
    const rect = await queryRect('.snake-fab__trigger');
    if (!rect) {
        // 量不到时退回 size 声明值，至少让 css 尺寸与边界计算一致
        const size = unitToPx(props.size);
        box.width = size;
        box.height = size;
        return;
    }
    box.width = rect.width;
    box.height = rect.height;
}

async function measureActions() {
    const rect = await queryRect('.snake-fab__actions');
    if (rect) actionRect.value = rect;
}

/** 放不下就翻到对侧；两侧都放不下时保持配置方向，交给使用方调 position / direction。 */
function resolveDirection(): FabDirection {
    const base = props.direction;
    const metrics = actionRect.value;
    if (!metrics) return base;
    const gap = resolvedGap.value;
    const space: Record<FabDirection, number> = {
        top: pos.top - gap.top,
        bottom: viewport.height - pos.top - box.height - gap.bottom,
        left: pos.left - gap.left,
        right: viewport.width - pos.left - box.width - gap.right
    };
    const need: Record<FabDirection, number> = {
        top: metrics.height,
        bottom: metrics.height,
        left: metrics.width,
        right: metrics.width
    };
    if (space[base] >= need[base] + FLIP_TOLERANCE) return base;
    const opposite: Record<FabDirection, FabDirection> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
    return space[opposite[base]] > space[base] ? opposite[base] : base;
}

function notify(active: boolean) {
    emit('update:active', active);
    emit('change', active);
}

async function activate() {
    if (!props.expandable || props.disabled) return;
    if (!actionRect.value) await measureActions();
    innerDirection.value = resolveDirection();
    innerActive.value = true;
}

async function toggle() {
    if (!props.expandable || props.disabled) return;
    if (innerActive.value) {
        innerActive.value = false;
        notify(false);
        return;
    }
    await activate();
    if (innerActive.value) notify(true);
}

async function open() {
    if (!props.expandable || props.disabled || innerActive.value) return;
    await activate();
    if (innerActive.value) notify(true);
}

function close() {
    if (!innerActive.value) return;
    innerActive.value = false;
    notify(false);
}

let touchStart = { x: 0, y: 0, left: 0, top: 0 };
let touchMoved = false;
let lastTouchAt = 0;

function readTouch(event: unknown) {
    const touches = (event as { touches?: ArrayLike<{ clientX: number; clientY: number }> } | null)?.touches;
    if (!touches || !touches.length) return null;
    const touch = touches[0];
    return typeof touch?.clientX === 'number' && typeof touch?.clientY === 'number' ? touch : null;
}

/**
 * 轻点判定全部走 touchend：可拖动模式下 touchmove 上的 preventDefault 会吃掉合成点击，
 * 而小程序与 H5 的点击时序又不相同，统一在 touchend 处理、按时间窗忽略随后的 click 最稳。
 */
function handleTouchStart(event: unknown) {
    const touch = readTouch(event);
    if (!touch) return;
    touchStart = { x: touch.clientX, y: touch.clientY, left: pos.left, top: pos.top };
    touchMoved = false;
}

function handleTouchMove(event: unknown) {
    const touch = readTouch(event);
    if (!touch) return;
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    if (!touchMoved && Math.abs(deltaX) < DRAG_THRESHOLD && Math.abs(deltaY) < DRAG_THRESHOLD) return;
    touchMoved = true;
    if (!props.draggable || props.disabled) return;
    dragging.value = true;
    setPosition(touchStart.left + deltaX, touchStart.top + deltaY);
}

function resetTouch() {
    touchMoved = false;
    dragging.value = false;
}

function handleTouchEnd() {
    const moved = touchMoved;
    resetTouch();
    if (!moved) {
        lastTouchAt = Date.now();
        handleTap();
        return;
    }
    // 手指在触发器上起手滚动页面时也会收到 touchend，位移过大一律不当作点击
    if (props.draggable && !props.disabled) {
        lastTouchAt = Date.now();
        snapToEdge();
    }
}

function handleTriggerClick(event: unknown) {
    // touchend 已经处理过这次轻点，忽略随之而来的合成点击
    if (Date.now() - lastTouchAt < TAP_WINDOW) return;
    handleTap(event);
}

function handleTap(event?: unknown) {
    if (props.disabled) return;
    emit('click', event);
    void toggle();
}

/** 松手后吸附到更近的一侧，并重新判断展开方向。 */
function snapToEdge() {
    const gap = resolvedGap.value;
    const towardLeft = pos.left + box.width / 2 < viewport.width / 2;
    setPosition(towardLeft ? gap.left : viewport.width - box.width - gap.right, pos.top);
    if (innerActive.value) innerDirection.value = resolveDirection();
}

const layoutKey = computed(() =>
    [
        props.position,
        box.width,
        box.height,
        resolvedGap.value.top,
        resolvedGap.value.right,
        resolvedGap.value.bottom,
        resolvedGap.value.left
    ].join('|')
);

applyPosition(props.position);

watch(layoutKey, () => {
    applyPosition(props.position);
    // 尺寸、间距或停靠位置变化后，展开中的动作区要按新的可用空间重新选向
    if (innerActive.value) innerDirection.value = resolveDirection();
});

// 触发器样式直接吃 size，改尺寸后必须重新测量，否则右侧 / 底部的间距会算错
watch(
    () => props.size,
    async () => {
        await nextTick();
        await measureTrigger();
    }
);

watch(
    () => props.direction,
    () => {
        innerDirection.value = innerActive.value ? resolveDirection() : props.direction;
    }
);

watch(
    () => props.active,
    value => {
        if (value === innerActive.value) return;
        if (value) void activate();
        else innerActive.value = false;
    }
);

onMounted(async () => {
    await nextTick();
    await measureTrigger();
    applyPosition(props.position);
    void measureActions();
});

defineExpose<FabExpose>({ open, close, toggle });
</script>

<style scoped>
.snake-fab {
    position: fixed;
    box-sizing: border-box;
    /* 吸附与位置切换用 left/top 过渡；拖动过程中由 .is-dragging 关掉，避免跟手延迟。 */
    transition:
        left 0.28s cubic-bezier(0.3, 0, 0.2, 1),
        top 0.28s cubic-bezier(0.3, 0, 0.2, 1);
}
.snake-fab.is-dragging {
    transition: none;
}
.snake-fab__trigger {
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    border-radius: 9999px;
    color: var(--snake-color-white, #ffffff);
    box-shadow: 0 4px 12px var(--snake-color-shadow, rgba(0, 0, 0, 0.12));
    transition: opacity 0.15s ease;
}
.snake-fab__trigger--primary {
    background-color: var(--snake-color-primary, #06d290);
}
.snake-fab__trigger--success {
    background-color: var(--snake-color-success, #19be6b);
}
.snake-fab__trigger--warning {
    background-color: var(--snake-color-warning, #ff9900);
}
.snake-fab__trigger--error {
    background-color: var(--snake-color-error, #fa3534);
}
.snake-fab__trigger--info {
    background-color: var(--snake-color-info, #909399);
}
.snake-fab__trigger--hover {
    opacity: 0.86;
}
.snake-fab__trigger--disabled {
    opacity: 0.5;
}
/* 动作区常驻但隐藏：visibility 保证量得到尺寸（方向判断要用），又不会挡住页面点击。 */
.snake-fab__actions {
    position: absolute;
    display: flex;
    visibility: hidden;
    opacity: 0;
    pointer-events: none;
    transition:
        opacity 0.2s ease,
        transform 0.2s ease,
        visibility 0.2s;
    will-change: transform, opacity;
}
.snake-fab__actions--top {
    bottom: 100%;
    left: 0;
    flex-direction: column;
    align-items: center;
    width: 100%;
    padding-bottom: 8px;
    transform: scale(0.7);
    transform-origin: center bottom;
}
.snake-fab__actions--bottom {
    top: 100%;
    left: 0;
    flex-direction: column-reverse;
    align-items: center;
    width: 100%;
    padding-top: 8px;
    transform: scale(0.7);
    transform-origin: center top;
}
.snake-fab__actions--left {
    right: 100%;
    top: 0;
    flex-direction: row;
    align-items: center;
    height: 100%;
    padding-right: 8px;
    transform: scale(0.7);
    transform-origin: right center;
}
.snake-fab__actions--right {
    left: 100%;
    top: 0;
    flex-direction: row-reverse;
    align-items: center;
    height: 100%;
    padding-left: 8px;
    transform: scale(0.7);
    transform-origin: left center;
}
/* 宽动作项按停靠侧对齐：右侧停靠就右对齐向左溢出，左侧反之，避免被推出屏幕。 */
.snake-fab__actions--dock-right.snake-fab__actions--top,
.snake-fab__actions--dock-right.snake-fab__actions--bottom {
    align-items: flex-end;
}
.snake-fab__actions--dock-left.snake-fab__actions--top,
.snake-fab__actions--dock-left.snake-fab__actions--bottom {
    align-items: flex-start;
}
/* 必须排在方向规则之后：同为两段类选择器，靠顺序覆盖 scale。 */
.snake-fab__actions--open {
    visibility: visible;
    opacity: 1;
    pointer-events: auto;
    transform: scale(1);
}
</style>
