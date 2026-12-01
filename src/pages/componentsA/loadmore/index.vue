<template>
    <DemoPage :title="title" :desc="text('列表底部反馈可加载、加载中、没有更多与加载失败四种状态，失败后可一键重试。')">
        <DemoSection variant="preview" :title="text('实时预览')">
            <view class="demo-stack demo-loadmore-showcase">
                <snake-loadmore
                    :status="state.loadStatus"
                    :icon-type="state.iconType"
                    :icon-size="Number(state.iconSize)"
                    :is-dot="Boolean(state.isDot)"
                    :line="lineVisible"
                    :line-length="lineLength"
                    :nomore-text="String(state.nomoreText)"
                    :error-text="String(state.errorText)"
                    :color="String(state.loadColor)"
                    :font-size="Number(state.loadFontSize)"
                    :bg-color="String(state.loadBgColor)"
                />
            </view>
        </DemoSection>

        <DemoSection variant="preview" :title="text('列表加载')">
            <view class="demo-stack">
                <text class="demo-variant-title">{{ text('点击底部文案或按钮加载下一页') }}</text>
                <view class="demo-loadmore-list">
                    <view v-for="row in listRows" :key="row" class="demo-loadmore-row">
                        <text class="demo-loadmore-row__index">{{ row }}</text>
                        <text class="demo-loadmore-row__text">{{ rowText(row) }}</text>
                    </view>
                    <snake-loadmore
                        :status="listStatus"
                        :icon-type="state.iconType"
                        :icon-size="Number(state.iconSize)"
                        :line="lineVisible"
                        :line-length="lineLength"
                        :nomore-text="String(state.nomoreText)"
                        :error-text="String(state.errorText)"
                        :bg-color="String(state.loadBgColor)"
                        @loadmore="loadNext"
                        @retry="loadNext"
                    />
                </view>
                <view class="demo-loadmore-actions">
                    <snake-button size="small" type="primary" :disabled="listSettled" @click="loadNext">
                        {{ text('加载下一页') }}
                    </snake-button>
                    <snake-button size="small" :plain="!failNext" @click="failNext = !failNext">
                        {{ text('模拟失败') }}
                    </snake-button>
                    <snake-button size="small" plain @click="restartList">{{ text('重新开始') }}</snake-button>
                </view>
                <text class="demo-variant-sub">{{
                    text('打开“模拟失败”后，下一次加载会进入失败态，再点底部文案即可重试')
                }}</text>
            </view>
        </DemoSection>

        <DemoSection variant="preview" :title="text('状态一览')">
            <view class="demo-stack">
                <text class="demo-variant-title">{{ text('四种状态') }}</text>
                <snake-loadmore status="loadmore" />
                <snake-loadmore status="loading" :icon-type="state.iconType" />
                <snake-loadmore status="error" />
                <snake-loadmore status="nomore" />
                <text class="demo-variant-title">{{ text('结束线变体') }}</text>
                <snake-loadmore status="nomore" is-dot />
                <snake-loadmore status="nomore" line-length="50%" />
                <snake-loadmore status="nomore" :line="false" />
                <text class="demo-variant-title">{{ text('自定义内容') }}</text>
                <snake-loadmore status="nomore">
                    <text class="demo-loadmore-custom">{{ text('已经到底啦，看看别的吧') }}</text>
                </snake-loadmore>
            </view>
        </DemoSection>

        <DemoSection variant="controls" :title="text('参数配置')">
            <DemoControlPanel :controls="localizedControls" :values="state" @change="updateValue" />
        </DemoSection>
    </DemoPage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import type { LoadmoreStatus } from '../../../uni_modules/snake-ui';
import { demoTitle, localizeDemoControls, useDemoLocale } from '../../../common/demo-i18n';
import type { DemoControl, DemoValue } from '../../../common/demo-types';
import { demoState, setDemoValue } from '../../../common/demo-state';
import DemoControlPanel from '../../../components/demo-control-panel/demo-control-panel.vue';
import DemoPage from '../../../components/demo-page/demo-page.vue';
import DemoSection from '../../../components/demo-section/demo-section.vue';

const { localeName, text } = useDemoLocale();
const isEnglish = computed(() => localeName.value === 'en-US');
const controls = [
    {
        key: 'loadStatus',
        label: '加载状态',
        type: 'select',
        defaultValue: 'loadmore',
        options: [
            { label: '加载更多', value: 'loadmore' },
            { label: '加载中', value: 'loading' },
            { label: '没有更多', value: 'nomore' },
            { label: '加载失败', value: 'error' }
        ]
    },
    {
        key: 'iconType',
        label: '加载动画',
        type: 'select',
        defaultValue: 'circle',
        options: [
            { label: '圆环', value: 'circle' },
            { label: '花朵', value: 'flower' },
            { label: '点阵', value: 'dots' },
            { label: '波浪', value: 'wave' }
        ]
    },
    { key: 'iconSize', label: '图标尺寸', type: 'slider', defaultValue: 17, min: 12, max: 28, step: 1, unit: 'px' },
    { key: 'isDot', label: '点状结束线', type: 'switch', defaultValue: false },
    {
        key: 'lineLength',
        label: '分隔线长度',
        type: 'select',
        defaultValue: 24,
        options: [
            { label: '隐藏', value: 0 },
            { label: '短', value: 24 },
            { label: '中', value: 40 },
            { label: '整条', value: '50%' }
        ]
    },
    {
        key: 'loadColor',
        label: '文字颜色',
        type: 'select',
        defaultValue: '#606266',
        options: [
            { label: '常规灰', value: '#606266' },
            { label: '品牌绿', value: '#06D290' },
            { label: '橙色', value: '#FF6A0C' }
        ]
    },
    {
        key: 'loadFontSize',
        label: '文字尺寸',
        type: 'slider',
        defaultValue: 14,
        min: 10,
        max: 16,
        step: 1,
        unit: 'px'
    },
    {
        key: 'loadBgColor',
        label: '背景颜色',
        type: 'select',
        defaultValue: 'transparent',
        options: [
            { label: '透明', value: 'transparent' },
            { label: '白色', value: '#ffffff' },
            { label: '薄荷', value: '#06D2901A' }
        ]
    },
    { key: 'nomoreText', label: '没有更多文案', type: 'input', defaultValue: '', placeholder: '没有更多了' },
    { key: 'errorText', label: '失败文案', type: 'input', defaultValue: '', placeholder: '加载失败' }
] as const satisfies readonly DemoControl[];
const state = demoState(controls);
const lineVisible = computed(() => state.lineLength !== 0);
const lineLength = computed(() => (state.lineLength === 0 ? 24 : state.lineLength));
const localizedControls = computed(() => localizeDemoControls(controls));
const title = computed(() => {
    const _locale = localeName.value;
    return demoTitle('loadmore', '加载更多');
});

/* 列表加载：4 条一页、共 3 页，模拟 600ms 请求；失败只作用于下一次加载。 */
const PAGE_SIZE = 4;
const TOTAL_PAGES = 3;
const listPage = ref(1);
const listStatus = ref<LoadmoreStatus>('loadmore');
const failNext = ref(false);
const listRows = computed(() => Array.from({ length: listPage.value * PAGE_SIZE }, (_, index) => index + 1));
const listSettled = computed(() => listStatus.value === 'loading' || listStatus.value === 'nomore');
let listTimer: ReturnType<typeof setTimeout> | undefined;

function rowText(row: number) {
    return isEnglish.value ? `Row ${row}` : `第 ${row} 条数据`;
}

function clearListTimer() {
    if (listTimer) clearTimeout(listTimer);
    listTimer = undefined;
}

function loadNext() {
    if (listSettled.value) return;
    listStatus.value = 'loading';
    clearListTimer();
    listTimer = setTimeout(() => {
        listTimer = undefined;
        if (failNext.value) {
            failNext.value = false;
            listStatus.value = 'error';
            return;
        }
        listPage.value = Math.min(TOTAL_PAGES, listPage.value + 1);
        listStatus.value = listPage.value >= TOTAL_PAGES ? 'nomore' : 'loadmore';
    }, 600);
}

function restartList() {
    clearListTimer();
    listPage.value = 1;
    listStatus.value = 'loadmore';
    failNext.value = false;
}

onBeforeUnmount(clearListTimer);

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
.demo-loadmore-list {
    overflow: hidden;
    border-radius: 8px;
    background: var(--snake-color-surface-muted);
}
.demo-loadmore-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--snake-color-divider);
}
.demo-loadmore-row__index {
    width: 20px;
    color: var(--snake-color-text-muted);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
}
.demo-loadmore-row__text {
    color: var(--snake-color-text);
    font-size: 13px;
}
.demo-loadmore-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}
.demo-loadmore-custom {
    color: var(--snake-color-text-muted);
    font-size: 12px;
}
</style>
