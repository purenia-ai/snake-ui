<template>
    <DemoPage :title="title" :desc="text('按层级逐列下钻，适合省市区与商品类目，支持异步加载与任意级可选。')">
        <DemoSection variant="preview" :title="text('演示效果')">
            <view class="demo-stack">
                <text class="demo-variant-title">{{ text('省市区三级联动') }}</text>
                <view class="demo-field" @click="regionRef?.open()">
                    <text class="demo-field__text" :class="{ 'demo-field__text--placeholder': !regionText }">
                        {{ regionText || text('请选择') }}
                    </text>
                </view>
                <text class="demo-variant-sub">{{ text('已选') }}：{{ regionText || '—' }}</text>
                <snake-cascader
                    ref="regionRef"
                    v-model="region"
                    v-model:visible="regionVisible"
                    :options="localizedRegions"
                    :title="String(state.cdTitle) || text('选择地区')"
                    :check-strictly="Boolean(state.cdCheckStrictly)"
                    :confirm-text="String(state.cdConfirmText) || undefined"
                    :list-height="Number(state.cdListHeight)"
                    :empty-text="String(state.cdEmptyText) || undefined"
                    :close-on-click-overlay="Boolean(state.cdMaskClose)"
                    :round="Boolean(state.cdRound)"
                    :root-portal="Boolean(state.cdRootPortal)"
                    :safe-area-inset-bottom="Boolean(state.cdSafeArea)"
                    @confirm="onRegionConfirm"
                    @change="onRegionChange"
                />
            </view>
        </DemoSection>
        <DemoSection variant="preview" :title="text('异步加载')">
            <view class="demo-stack">
                <text class="demo-variant-title">{{ text('每次展开新列才请求，返回空数组即叶子') }}</text>
                <snake-button type="primary" :custom-style="{ width: '160px' }" @click="openAsync">
                    {{ text('打开异步级联') }}
                </snake-button>
                <text class="demo-variant-sub">{{ text('已选') }}：{{ asyncText || '—' }}</text>
                <snake-cascader
                    ref="asyncRef"
                    v-model="asyncPath"
                    v-model:visible="asyncVisible"
                    :lazy-load="loadAsyncLevel"
                    :title="text('选择类目')"
                    @confirm="onAsyncConfirm"
                />
            </view>
        </DemoSection>
        <DemoSection variant="preview" :title="text('自定义字段')">
            <view class="demo-stack">
                <text class="demo-variant-title">{{ text('数据字段是 id / name / nodes 时用 xxx-key 改名') }}</text>
                <view class="demo-field" @click="customVisible = true">
                    <text class="demo-field__text demo-field__text--placeholder">{{ customText }}</text>
                </view>
                <snake-cascader
                    v-model="customValue"
                    v-model:visible="customVisible"
                    :options="customTree"
                    value-key="id"
                    text-key="name"
                    children-key="nodes"
                    :title="text('选择类目')"
                    @confirm="onCustomConfirm"
                />
            </view>
        </DemoSection>
        <DemoSection variant="controls" :title="text('参数配置')">
            <DemoControlPanel :controls="localizedControls" :values="state" @change="updateValue" />
        </DemoSection>
    </DemoPage>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { demoText, demoTitle, useDemoLocale } from '../../../common/demo-i18n';
import type { DemoControl, DemoValue } from '../../../common/demo-types';
import DemoControlPanel from '../../../components/demo-control-panel/demo-control-panel.vue';
import DemoPage from '../../../components/demo-page/demo-page.vue';
import DemoSection from '../../../components/demo-section/demo-section.vue';
import type {
    CascaderExpose,
    CascaderOption,
    CascaderValue
} from '../../../uni_modules/snake-ui/components/snake-cascader/types';

const { localeName, text } = useDemoLocale();
const isEnglish = computed(() => localeName.value === 'en-US');

const regionRef = ref<CascaderExpose | null>(null);
const asyncRef = ref<CascaderExpose | null>(null);
const region = ref<CascaderValue>('');
const regionVisible = ref(false);
const regionText = ref('');
const asyncPath = ref<CascaderValue>([]);
const asyncVisible = ref(false);
const asyncText = ref('');
const customValue = ref<CascaderValue>('');
const customVisible = ref(false);
const customText = ref('');

const regionTree: CascaderOption[] = [
    {
        value: 'zj',
        text: '浙江',
        children: [
            {
                value: 'hz',
                text: '杭州',
                children: [
                    { value: 'xh', text: '西湖区' },
                    { value: 'yh', text: '余杭区' }
                ]
            },
            { value: 'nb', text: '宁波', children: [{ value: 'hs', text: '海曙区' }] }
        ]
    },
    {
        value: 'sh',
        text: '上海',
        children: [
            { value: 'pd', text: '浦东新区' },
            { value: 'hp', text: '黄浦区' }
        ]
    },
    {
        value: 'gd',
        text: '广东',
        children: [{ value: 'gz', text: '广州', children: [{ value: 'th', text: '天河区' }] }]
    }
];

const englishLabels: Record<string, string> = {
    浙江: 'Zhejiang',
    杭州: 'Hangzhou',
    西湖区: 'Xihu',
    余杭区: 'Yuhang',
    宁波: 'Ningbo',
    海曙区: 'Haishu',
    上海: 'Shanghai',
    浦东新区: 'Pudong',
    黄浦区: 'Huangpu',
    广东: 'Guangdong',
    广州: 'Guangzhou',
    天河区: 'Tianhe',
    数码: 'Digital',
    手机: 'Phone',
    电脑: 'Computer',
    家电: 'Appliance',
    冰箱: 'Fridge',
    女装: 'Women',
    连衣裙: 'Dress'
};

const customTree: CascaderOption[] = [{ id: 'w', name: '女装', nodes: [{ id: 'w1', name: '连衣裙' }] }];

const localizedRegions = computed(() => localizeTree(regionTree));

const controls: DemoControl[] = [
    { key: 'cdTitle', label: '标题文字', type: 'input', defaultValue: '', placeholder: '选择地区' },
    { key: 'cdConfirmText', label: '确认按钮文字', type: 'input', defaultValue: '', placeholder: '确认' },
    { key: 'cdCheckStrictly', label: '任意级可选', type: 'switch', defaultValue: false },
    {
        key: 'cdListHeight',
        label: '列表高度',
        type: 'slider',
        defaultValue: 336,
        min: 144,
        max: 480,
        step: 48,
        unit: 'px'
    },
    { key: 'cdEmptyText', label: '空数据文案', type: 'input', defaultValue: '', placeholder: '暂无数据' },
    { key: 'cdMaskClose', label: '点击遮罩关闭', type: 'switch', defaultValue: true },
    { key: 'cdSafeArea', label: '底部安全区适配', type: 'switch', defaultValue: true },
    { key: 'cdRootPortal', label: '传入根节点', type: 'switch', defaultValue: false },
    { key: 'cdRound', label: '面板圆角', type: 'switch', defaultValue: true }
];
const state = reactive<Record<string, DemoValue>>(
    Object.fromEntries(controls.map(control => [control.key, control.defaultValue]))
);
const localizedControls = computed(() => {
    const _locale = localeName.value;
    return controls.map(control => ({
        ...control,
        label: demoText(control.label),
        options: control.options?.map(option => ({ ...option, label: demoText(option.label) }))
    }));
});
const title = computed(() => {
    const _locale = localeName.value;
    return demoTitle('cascader', '级联选择器');
});

function localizeTree(nodes: CascaderOption[]): CascaderOption[] {
    return nodes.map(node => {
        const text = String(node.text ?? '');
        const next: CascaderOption = { ...node, text: isEnglish.value ? englishLabels[text] || text : text };
        if (Array.isArray(node.children) && node.children.length > 0) {
            next.children = localizeTree(node.children as CascaderOption[]);
        }
        return next;
    });
}
function updateValue(key: string, value: DemoValue) {
    state[key] = value;
}
function pathText(options: CascaderOption[]): string {
    return options.map(option => String(option.text ?? '')).join(' / ');
}
function onRegionConfirm(_value: CascaderValue, selectedOptions: CascaderOption[]) {
    regionText.value = pathText(selectedOptions);
}
function onRegionChange(_value: CascaderValue, selectedOptions: CascaderOption[]) {
    // 只更新已选文案，提交仍以 confirm 为准
    if (selectedOptions.length) regionText.value = pathText(selectedOptions);
}
function openAsync() {
    asyncText.value = '';
    asyncRef.value?.open();
}
/** 模拟异步接口：根节点返回两个一级类目，逐级下钻，叶子返回空数组。 */
function loadAsyncLevel(
    option: CascaderOption | null,
    _tabIndex: number,
    resolve: (children: CascaderOption[]) => void
) {
    const localize = (label: string) => (isEnglish.value ? englishLabels[label] || label : label);
    setTimeout(() => {
        const level = option ? String(option.value) : '';
        if (!option) {
            resolve([
                { value: 'digital', text: localize('数码') },
                { value: 'home', text: localize('家电') }
            ]);
            return;
        }
        if (level === 'digital') {
            resolve([
                { value: 'phone', text: localize('手机') },
                { value: 'pc', text: localize('电脑') }
            ]);
            return;
        }
        if (level === 'home') resolve([{ value: 'fridge', text: localize('冰箱') }]);
        else resolve([]);
    }, 500);
}
function onAsyncConfirm(_value: CascaderValue, selectedOptions: CascaderOption[]) {
    asyncText.value = pathText(selectedOptions);
}
function onCustomConfirm(_value: CascaderValue, selectedOptions: CascaderOption[]) {
    customText.value = selectedOptions.map(option => String(option.name ?? '')).join(' / ');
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
}
.demo-field {
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: center;
}
.demo-field__text {
    font-size: 14px;
    color: var(--snake-color-text);
}
.demo-field__text--placeholder {
    color: var(--snake-color-text-muted);
}
</style>
