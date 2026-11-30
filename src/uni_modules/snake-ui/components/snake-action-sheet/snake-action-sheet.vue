<template>
    <snake-popup
        :model-value="modelValue"
        mode="bottom"
        :round="round"
        :z-index="zIndex || undefined"
        :close-on-click-overlay="closeOnClickOverlay"
        :safe-area-inset-bottom="safeAreaInsetBottom"
        :root-portal="rootPortal"
        :duration="duration"
        custom-class="snake-action-sheet"
        @update:model-value="onToggle"
        @close="emit('close')"
        @enter="emit('enter')"
        @leave="emit('leave')"
        @opened="onOpened"
        @closed="onClosed"
    >
        <view class="snake-action-sheet__panel" :style="customStyle" :class="customClass">
            <view
                v-if="title || description || showClose || $slots.title || $slots.description"
                class="snake-action-sheet__header"
            >
                <view v-if="title || $slots.title" class="snake-action-sheet__title">
                    <slot name="title">{{ title }}</slot>
                </view>
                <view v-if="description || $slots.description" class="snake-action-sheet__description">
                    <slot name="description">{{ description }}</slot>
                </view>
                <view v-if="showClose" class="snake-action-sheet__close">
                    <slot name="close">
                        <view
                            class="snake-action-sheet__close-btn"
                            role="button"
                            tabindex="0"
                            :aria-label="closeText"
                            hover-class="snake-action-sheet__close-btn--hover"
                            :hover-stay-time="120"
                            @click="onClose"
                            @keydown.enter.prevent="onClose"
                        >
                            <snake-icon
                                name="close"
                                :size="16"
                                color="var(--snake-action-sheet-close-color, var(--snake-color-text-muted, #909399))"
                            />
                        </view>
                    </slot>
                </view>
            </view>
            <slot>
                <slot name="action" :actions="actions">
                    <view v-if="actions.length" class="snake-action-sheet__group">
                        <view
                            v-for="(action, index) in actions"
                            :key="`${action.name}-${index}`"
                            class="snake-action-sheet__item"
                            :class="{
                                'snake-action-sheet__item--disabled': action.disabled,
                                'snake-action-sheet__item--loading': action.loading
                            }"
                            :style="action.color ? { color: action.color } : undefined"
                            :hover-class="
                                action.disabled || action.loading ? 'none' : 'snake-action-sheet__item--hover'
                            "
                            :hover-stay-time="80"
                            @click="onSelect(action, index)"
                        >
                            <slot name="action-item" :action="action" :index="index">
                                <view v-if="action.loading" class="snake-action-sheet__item-loading">
                                    <snake-loading :size="16" inherit-color />
                                </view>
                                <snake-icon
                                    v-else-if="action.icon"
                                    :name="action.icon"
                                    :size="16"
                                    :margin-left="0"
                                    :margin-right="6"
                                    custom-class="snake-action-sheet__item-icon"
                                />
                                <view class="snake-action-sheet__item-text">
                                    <view class="snake-action-sheet__item-name">{{ action.name }}</view>
                                    <view v-if="action.subname" class="snake-action-sheet__item-subname">{{
                                        action.subname
                                    }}</view>
                                </view>
                            </slot>
                        </view>
                    </view>
                </slot>
                <view v-if="panelRows.length" class="snake-action-sheet__panels">
                    <view v-for="(row, rowIndex) in panelRows" :key="rowIndex" class="snake-action-sheet__grid-row">
                        <view
                            v-for="(panel, columnIndex) in row"
                            :key="columnIndex"
                            class="snake-action-sheet__grid-item"
                            :class="{ 'snake-action-sheet__grid-item--disabled': panel.disabled }"
                            role="button"
                            :aria-label="panel.title"
                            :aria-disabled="panel.disabled ? 'true' : 'false'"
                            :hover-class="panel.disabled ? 'none' : 'snake-action-sheet__grid-item--hover'"
                            :hover-stay-time="80"
                            @click="onPanelSelect(panel, rowIndex, columnIndex)"
                        >
                            <snake-icon
                                v-if="panel.icon"
                                :name="panel.icon"
                                :size="24"
                                color="var(--snake-action-sheet-panel-icon-color, var(--snake-color-text, #303133))"
                            />
                            <view v-if="panel.title" class="snake-action-sheet__grid-title">{{ panel.title }}</view>
                        </view>
                    </view>
                </view>
            </slot>
            <view v-if="showCancel" class="snake-action-sheet__gap" />
            <view v-if="showCancel" class="snake-action-sheet__group">
                <view
                    class="snake-action-sheet__item snake-action-sheet__item--cancel"
                    hover-class="snake-action-sheet__item--hover"
                    :hover-stay-time="80"
                    @click="onCancel"
                >
                    {{ resolvedCancelText }}
                </view>
            </view>
        </view>
    </snake-popup>
</template>

<script setup lang="ts">
/**
 * @component ActionSheet
 * @description 底部动作面板：以列表形式承载客服、分享、更多操作等低频动作，支持图标、说明、禁用与取消按钮。
 * @see /components/action-sheet
 */
import { computed } from 'vue';
import Popup from '../snake-popup/snake-popup.vue';
import Icon from '../snake-icon/snake-icon.vue';
import { translate } from '../../locale';
import {
    actionSheetProps,
    type ActionSheetAction,
    type ActionSheetEmits,
    type ActionSheetExpose,
    type ActionSheetPanel
} from './types';

defineOptions({
    name: 'SnakeActionSheet',
    options: { addGlobalClass: true, virtualHost: true, styleIsolation: 'shared' }
});

const props = defineProps(actionSheetProps);
const emit = defineEmits<ActionSheetEmits>();

/** 取消按钮文案：优先用属性，其次读语言包 common.cancel。 */
const resolvedCancelText = computed(() => props.cancelText || translate('common.cancel') || '取消');
/** 关闭图标的无障碍文案。 */
const closeText = computed(() => translate('common.close') || '关闭');

/**
 * 宫格行数据：一维数组渲染单行，二维数组按行渲染。
 * 用首项类型判断，避免把「一行里的多个面板」误当成多行。
 */
const panelRows = computed<ActionSheetPanel[][]>(() => {
    const panels = props.panels as ActionSheetPanel[] | ActionSheetPanel[][];
    if (!panels.length) return [];
    return Array.isArray(panels[0]) ? (panels as ActionSheetPanel[][]) : [panels as ActionSheetPanel[]];
});

function onToggle(value: boolean) {
    emit('update:modelValue', value);
}

function onSelect(action: ActionSheetAction, index: number) {
    if (action.disabled || action.loading) return;
    if (props.closeOnClickAction) emit('update:modelValue', false);
    emit('select', action, index);
}

/** 宫格面板点击：禁用项不派发，其余按 closeOnClickAction 决定是否收起。 */
function onPanelSelect(panel: ActionSheetPanel, rowIndex: number, columnIndex: number) {
    if (panel.disabled) return;
    if (props.closeOnClickAction) emit('update:modelValue', false);
    emit('panel-select', panel, rowIndex, columnIndex);
}

function onCancel() {
    emit('update:modelValue', false);
    emit('cancel');
}

/** 点关闭图标：只改显隐，close 事件由 popup 关闭时统一派发。 */
function onClose() {
    emit('update:modelValue', false);
}

/** 打开动画结束：派发 opened 与 after-enter，两者语义相同、保留两个名字便于对齐其他库。 */
function onOpened() {
    emit('opened');
    emit('after-enter');
}

/** 关闭动画结束：派发 after-leave。 */
function onClosed() {
    emit('after-leave');
}

const exposed: ActionSheetExpose = {
    open: () => emit('update:modelValue', true),
    close: () => emit('update:modelValue', false)
};

defineExpose(exposed);
</script>

<style scoped>
.snake-action-sheet__panel {
    padding-bottom: 6px;
    background-color: var(--snake-action-sheet-panel-bg, var(--snake-color-background, #f6f6f6));
}

.snake-action-sheet__header {
    position: relative;
    padding: 14px 16px 12px;
    background-color: var(--snake-action-sheet-bg, var(--snake-color-surface, #ffffff));
    text-align: center;
}

.snake-action-sheet__title {
    color: var(--snake-color-text, #303133);
    font-size: var(--snake-action-sheet-title-size, 15px);
    font-weight: 600;
    line-height: 1.4;
}

.snake-action-sheet__description {
    margin-top: 4px;
    color: var(--snake-color-text-muted, #909399);
    font-size: 12px;
    line-height: 1.5;
}

/* 标题右侧关闭按钮：绝对定位，标题保持居中，不被按钮宽度挤偏 */
.snake-action-sheet__close {
    position: absolute;
    top: 50%;
    right: var(--snake-action-sheet-close-inset, 8px);
    transform: translateY(-50%);
}

.snake-action-sheet__close-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--snake-action-sheet-close-size, 32px);
    height: var(--snake-action-sheet-close-size, 32px);
}

.snake-action-sheet__close-btn--hover {
    opacity: 0.6;
}

/* 宫格面板：整块白底，行与行之间不留灰缝，靠行自身的内边距分隔；
   多行宫格如果再加一条灰带，看起来像嵌了两个卡片，反而脏 */
.snake-action-sheet__panels {
    background-color: var(--snake-action-sheet-bg, var(--snake-color-surface, #ffffff));
}

.snake-action-sheet__grid-row {
    display: flex;
    align-items: stretch;
    padding: var(--snake-action-sheet-grid-row-padding-y, 14px) 0;
    background-color: var(--snake-action-sheet-bg, var(--snake-color-surface, #ffffff));
}

.snake-action-sheet__grid-item {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    min-width: 0;
    padding: 0 4px;
}

/* 宫格是图标块，铺灰底会变成一整条横带，很脏；这里只用透明度做按下反馈。
   动作行是文字行，仍然用灰底（见 .snake-action-sheet__item--hover） */
.snake-action-sheet__grid-item--hover {
    opacity: 0.6;
}

.snake-action-sheet__grid-item--disabled {
    opacity: 0.4;
}

.snake-action-sheet__grid-title {
    max-width: 100%;
    margin-top: 6px;
    overflow: hidden;
    font-size: var(--snake-action-sheet-panel-font-size, 12px);
    line-height: 1.4;
    color: var(--snake-color-text-secondary, #606266);
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.snake-action-sheet__group {
    background-color: var(--snake-action-sheet-bg, var(--snake-color-surface, #ffffff));
}

.snake-action-sheet__item {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-height: var(--snake-action-sheet-item-height, 52px);
    padding: 10px 16px;
    background-color: var(--snake-action-sheet-bg, var(--snake-color-surface, #ffffff));
    color: var(--snake-color-text, #303133);
    font-size: var(--snake-action-sheet-font-size, 16px);
    line-height: 1.4;
    text-align: center;
}

.snake-action-sheet__item::after {
    content: '';
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 1px;
    background-color: var(--snake-color-divider, #e4e7ed);
    transform: scaleY(0.5);
    transform-origin: 0 100%;
}

.snake-action-sheet__item:last-child::after {
    display: none;
}

.snake-action-sheet__item--cancel {
    color: var(--snake-color-text-secondary, #606266);
}

/* 按下态：动作行与取消行统一用一层浅灰底，和 snake-select-picker 的手感保持一致 */
.snake-action-sheet__item--hover {
    background-color: var(--snake-action-sheet-item-hover-bg, var(--snake-color-surface-muted, #f1f1f1));
}

.snake-action-sheet__item--disabled {
    opacity: 0.4;
}

/* 加载态保留文字与完整不透明度：spinner 本身已表达「等待中」，再置灰会让人以为是禁用 */
.snake-action-sheet__item-loading {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 6px;
    color: inherit;
}

.snake-action-sheet__item-text {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.snake-action-sheet__item-name {
    font-size: inherit;
    line-height: 1.4;
}

.snake-action-sheet__item-subname {
    margin-top: 2px;
    color: var(--snake-color-text-muted, #909399);
    font-size: 12px;
    line-height: 1.4;
}

.snake-action-sheet__item-icon {
    color: inherit;
}

.snake-action-sheet__gap {
    height: var(--snake-action-sheet-cancel-gap, 8px);
}
</style>
