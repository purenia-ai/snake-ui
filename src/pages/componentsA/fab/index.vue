<template>
    <DemoPage
        :title="title"
        :desc="text('悬浮在内容之上的主操作入口：八种停靠位置、四向动作菜单、拖动吸边，空间不足时自动翻转方向。')"
    >
        <DemoSection variant="preview" :title="text('演示效果')">
            <view class="demo-stack">
                <text class="demo-variant-title">{{ text('点击悬浮按钮展开动作菜单') }}</text>
                <view class="demo-fab-rows">
                    <view v-for="row in 4" :key="row" class="demo-fab-row">{{ text('页面内容') }} {{ row }}</view>
                </view>
                <view class="demo-fab-buttons">
                    <snake-button size="small" type="primary" @click="openFab">{{ text('展开菜单') }}</snake-button>
                    <snake-button size="small" @click="closeFab">{{ text('收起菜单') }}</snake-button>
                </view>
                <text class="demo-variant-sub">
                    {{ text('动作项完全由默认插槽决定；打开“可拖动”后按住按钮拖动，松手自动吸附到较近的一侧。') }}
                </text>
                <text v-if="!state.fabExpandable" class="demo-variant-sub">
                    {{ text('单动作模式下点击触发器只派发 click，不展开菜单。') }}
                </text>
            </view>
            <snake-fab
                ref="fabRef"
                :type="state.fabType"
                :position="state.fabPosition"
                :direction="state.fabDirection"
                :gap="state.fabGap"
                :size="state.fabSize"
                :draggable="state.fabDraggable"
                :disabled="state.fabDisabled"
                :expandable="state.fabExpandable"
                @click="handleFabClick"
            >
                <view
                    v-for="action in actions"
                    :key="action.key"
                    class="demo-fab-action"
                    :class="[`demo-fab-action--${action.key}`, { 'demo-fab-action--labelled': labelled }]"
                    @click="handleAction(action)"
                >
                    <snake-icon :name="action.icon" size="20" color="#ffffff" />
                    <text v-if="labelled" class="demo-fab-action__text">{{ action.label }}</text>
                </view>
            </snake-fab>
        </DemoSection>

        <DemoSection variant="controls" :title="text('参数配置')">
            <DemoControlPanel :controls="localizedControls" :values="state" @change="updateValue" />
        </DemoSection>
    </DemoPage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { FabExpose } from '../../../uni_modules/snake-ui';
import { demoTitle, localizeDemoControls, useDemoLocale } from '../../../common/demo-i18n';
import type { DemoControl, DemoValue } from '../../../common/demo-types';
import { demoState, setDemoValue } from '../../../common/demo-state';
import DemoControlPanel from '../../../components/demo-control-panel/demo-control-panel.vue';
import DemoPage from '../../../components/demo-page/demo-page.vue';
import DemoSection from '../../../components/demo-section/demo-section.vue';

const { localeName, text } = useDemoLocale();
const fabRef = ref<FabExpose | null>(null);
const controls = [
    {
        key: 'fabType',
        label: '主题色',
        type: 'select',
        defaultValue: 'primary',
        options: [
            { label: '品牌绿', value: 'primary' },
            { label: '成功', value: 'success' },
            { label: '警告', value: 'warning' },
            { label: '错误', value: 'error' },
            { label: '信息', value: 'info' }
        ]
    },
    {
        key: 'fabPosition',
        label: '停靠位置',
        type: 'select',
        defaultValue: 'right-bottom',
        options: [
            { label: '右下', value: 'right-bottom' },
            { label: '右上', value: 'right-top' },
            { label: '左下', value: 'left-bottom' },
            { label: '左上', value: 'left-top' },
            { label: '左中', value: 'left-center' },
            { label: '右中', value: 'right-center' },
            { label: '顶部居中', value: 'top-center' },
            { label: '底部居中', value: 'bottom-center' }
        ]
    },
    {
        key: 'fabDirection',
        label: '展开方向',
        type: 'select',
        defaultValue: 'top',
        options: [
            { label: '上', value: 'top' },
            { label: '下', value: 'bottom' },
            { label: '左', value: 'left' },
            { label: '右', value: 'right' }
        ]
    },
    { key: 'fabGap', label: '边距', type: 'slider', defaultValue: 16, min: 8, max: 40, step: 4, unit: 'px' },
    { key: 'fabSize', label: '按钮尺寸', type: 'slider', defaultValue: 48, min: 40, max: 64, step: 4, unit: 'px' },
    {
        key: 'fabActionStyle',
        label: '动作项样式',
        type: 'select',
        defaultValue: 'icon',
        options: [
            { label: '图标', value: 'icon' },
            { label: '图标+文字', value: 'label' }
        ]
    },
    { key: 'fabDraggable', label: '可拖动', type: 'switch', defaultValue: false },
    { key: 'fabExpandable', label: '展开动作菜单', type: 'switch', defaultValue: true },
    { key: 'fabDisabled', label: '禁用', type: 'switch', defaultValue: false }
] as const satisfies readonly DemoControl[];
const state = demoState(controls);
const labelled = computed(() => state.fabActionStyle === 'label');
const actions = computed(() => [
    { key: 'share', icon: 'share', label: text('分享') },
    { key: 'star', icon: 'star', label: text('收藏') },
    { key: 'chat', icon: 'chat', label: text('客服') },
    { key: 'top', icon: 'arrow-up', label: text('回到顶部') }
]);
const localizedControls = computed(() => localizeDemoControls(controls));
const title = computed(() => {
    const _locale = localeName.value;
    return demoTitle('fab', '悬浮按钮');
});

function openFab() {
    void fabRef.value?.open();
}

function closeFab() {
    fabRef.value?.close();
}

function handleAction(action: { key: string; label: string }) {
    fabRef.value?.close();
    if (action.key === 'top') uni.pageScrollTo({ scrollTop: 0, duration: 200 });
    uni.showToast({ title: `${text('已点击')}${action.label}`, icon: 'none' });
}

function handleFabClick() {
    if (state.fabExpandable) return;
    uni.showToast({ title: text('已点击悬浮按钮'), icon: 'none' });
}

function updateValue(key: string, value: DemoValue) {
    setDemoValue(state, key, value);
}
</script>

<style scoped>
.demo-stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
}
.demo-variant-sub {
    color: var(--snake-color-text-muted);
    font-size: 12px;
    line-height: 1.6;
}
.demo-fab-rows {
    display: flex;
    flex-direction: column;
    gap: 8px;
}
.demo-fab-row {
    padding: 14px 12px;
    border: 1px solid var(--snake-color-divider);
    border-radius: 8px;
    background: var(--snake-color-surface);
    color: var(--snake-color-text);
    font-size: 13px;
}
.demo-fab-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}
/* 动作项是演示页自己的内容，颜色与尺寸都由这里决定，组件不参与样式。 */
.demo-fab-action {
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: 40px;
    height: 40px;
    margin: 4px;
    border-radius: 9999px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
}
.demo-fab-action--labelled {
    width: auto;
    height: 34px;
    padding: 0 14px;
    border-radius: 17px;
}
.demo-fab-action__text {
    margin-left: 6px;
    color: #ffffff;
    font-size: 12px;
    line-height: 1;
    white-space: nowrap;
}
.demo-fab-action--share {
    background-color: var(--snake-color-primary, #06d290);
}
.demo-fab-action--star {
    background-color: var(--snake-color-warning, #ff9900);
}
.demo-fab-action--chat {
    background-color: var(--snake-color-success, #19be6b);
}
.demo-fab-action--top {
    background-color: var(--snake-color-info, #909399);
}
</style>
