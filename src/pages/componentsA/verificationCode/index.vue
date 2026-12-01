<template>
    <DemoPage :title="title" :desc="text('无 UI 的验证码倒计时状态机，文案与按钮由宿主自由组合。')">
        <DemoSection variant="preview" :title="text('基础用法')">
            <view class="demo-vc-stack">
                <view class="demo-vc-row">
                    <snake-input
                        v-model="phone"
                        type="number"
                        :maxlength="11"
                        border="surround"
                        :placeholder="text('请输入手机号')"
                        custom-class="demo-vc-input"
                    />
                    <snake-button size="small" type="primary" :disabled="!canRequest" @click="requestCode">
                        {{ codeText || effectiveTexts.start }}
                    </snake-button>
                </view>
                <view class="demo-vc-row">
                    <snake-button size="small" plain @click="fillPhone">{{ text('填入示例号码') }}</snake-button>
                    <snake-button size="small" plain @click="resetCode">{{ text('重置倒计时') }}</snake-button>
                    <!-- #ifdef H5 -->
                    <snake-button size="small" plain :disabled="!state.vcKeepRunning" @click="reloadPage">
                        {{ text('刷新页面验证续跑') }}
                    </snake-button>
                    <!-- #endif -->
                </view>
                <text class="demo-variant-sub">
                    {{
                        text(
                            '点击获取验证码会先模拟一次发送请求，成功后再 start()；倒计时期间按钮禁用，重复点击只会提示'
                        )
                    }}
                </text>
            </view>
            <snake-verification-code
                ref="codeRef"
                :seconds="Number(state.vcSeconds)"
                :keep-running="Boolean(state.vcKeepRunning)"
                :unique-key="String(state.vcUniqueKey)"
                :start-text="String(state.vcStartText)"
                :change-text="String(state.vcChangeText)"
                :end-text="String(state.vcEndText)"
                @change="onCodeChange"
                @start="onStart"
                @end="onEnd"
            />
        </DemoSection>

        <DemoSection variant="preview" :title="text('状态与事件')">
            <view class="demo-vc-status">
                <view class="demo-vc-status__cell">
                    <text class="demo-vc-status__label">{{ text('状态') }}</text>
                    <text class="demo-vc-status__value">{{ phaseLabel }}</text>
                </view>
                <view class="demo-vc-status__cell">
                    <text class="demo-vc-status__label">{{ text('剩余') }}</text>
                    <text class="demo-vc-status__value">{{ remaining }}s</text>
                </view>
                <view class="demo-vc-status__cell">
                    <text class="demo-vc-status__label">{{ text('最近事件') }}</text>
                    <text class="demo-vc-status__value">{{ lastEventLabel }}</text>
                </view>
            </view>
            <view class="demo-vc-texts">
                <view v-for="row in textRows" :key="row.key" class="demo-vc-text-row">
                    <text class="demo-vc-text-row__label">{{ row.label }}</text>
                    <text class="demo-vc-text-row__value">{{ row.value }}</text>
                </view>
            </view>
            <text class="demo-variant-sub">
                {{ text('三段文案留空时使用组件语言包的默认值，右侧参数改动会实时生效') }}
            </text>
        </DemoSection>

        <DemoSection variant="preview" :title="text('跨页面续跑')">
            <view class="demo-vc-stack">
                <text class="demo-variant-sub">
                    {{
                        text(
                            '打开「跨页面续跑」并开始倒计时后，页面返回或 H5 刷新会按本地存储的截止时间恢复剩余秒数；多个倒计时用「存储键后缀」区分，开关变化在下次进入页面时生效'
                        )
                    }}
                </text>
                <view class="demo-vc-row">
                    <text class="demo-vc-hint">{{ text('当前存储键') }}</text>
                    <text class="demo-vc-code">{{ storageKeyPreview }}</text>
                </view>
            </view>
        </DemoSection>

        <DemoSection variant="controls" :title="text('参数配置')">
            <DemoControlPanel :controls="localizedControls" :values="state" @change="updateValue" />
        </DemoSection>
    </DemoPage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { demoState, setDemoValue } from '../../../common/demo-state';
import { demoTitle, localizeDemoControls, useDemoLocale } from '../../../common/demo-i18n';
import type { DemoControl, DemoValue } from '../../../common/demo-types';
import DemoControlPanel from '../../../components/demo-control-panel/demo-control-panel.vue';
import DemoPage from '../../../components/demo-page/demo-page.vue';
import DemoSection from '../../../components/demo-section/demo-section.vue';
import type { VerificationCodeExpose } from '../../../uni_modules/snake-ui/components/snake-verification-code/types';

const { text } = useDemoLocale();
const codeRef = ref<VerificationCodeExpose>();
const phone = ref('');
const codeText = ref('');
const phase = ref<'idle' | 'running' | 'done'>('idle');
const eventKey = ref<'none' | 'start' | 'end' | 'reset'>('none');
const requesting = ref(false);

const controls = [
    {
        key: 'vcSeconds',
        label: '倒计时秒数',
        type: 'slider',
        defaultValue: 60,
        min: 10,
        max: 120,
        step: 5,
        unit: 's'
    },
    { key: 'vcKeepRunning', label: '跨页面续跑', type: 'switch', defaultValue: true },
    { key: 'vcUniqueKey', label: '存储键后缀', type: 'input', defaultValue: '', placeholder: 'demo' },
    { key: 'vcStartText', label: '开始文案', type: 'input', defaultValue: '', placeholder: '获取验证码' },
    { key: 'vcChangeText', label: '倒计时文案', type: 'input', defaultValue: '', placeholder: 'Xs后重新获取' },
    { key: 'vcEndText', label: '结束文案', type: 'input', defaultValue: '', placeholder: '重新获取' }
] as const satisfies readonly DemoControl[];
const state = demoState(controls);
const localizedControls = computed(() => localizeDemoControls(controls));
const title = computed(() => demoTitle('verification-code', '验证码倒计时'));

/** 演示用的号码校验：与 `11 位手机号` 的说明一致，不绑定具体运营商号段。 */
const phoneValid = computed(() => /^\d{11}$/.test(phone.value));
const canGet = computed(() => Boolean(codeRef.value?.canGetCode));
const canRequest = computed(() => phoneValid.value && canGet.value && !requesting.value);
const remaining = computed(() => Number(codeRef.value?.remaining ?? 0));
const effectiveTexts = computed(() => ({
    start: String(state.vcStartText) || text('获取验证码'),
    change: String(state.vcChangeText) || text('Xs后重新获取'),
    end: String(state.vcEndText) || text('重新获取')
}));
const textRows = computed(() => [
    { key: 'start', label: text('开始前'), value: effectiveTexts.value.start },
    {
        key: 'change',
        label: text('倒计时中'),
        value: effectiveTexts.value.change.replace(/x|X/, String(state.vcSeconds))
    },
    { key: 'end', label: text('结束后'), value: effectiveTexts.value.end }
]);
const storageKeyPreview = computed(
    () => `snake-ui-verification-code${state.vcUniqueKey ? `:${state.vcUniqueKey}` : ''}`
);
const phaseLabel = computed(() => {
    if (phase.value === 'running') return text('倒计时中');
    if (phase.value === 'done') return text('可重新获取');
    return text('待获取');
});
const lastEventLabel = computed(() => {
    if (eventKey.value === 'start') return text('开始倒计时');
    if (eventKey.value === 'end') return text('倒计时结束');
    if (eventKey.value === 'reset') return text('已重置');
    return text('等待开始倒计时');
});

function updateValue(key: string, value: DemoValue) {
    setDemoValue(state, key, value);
}

function fillPhone() {
    phone.value = '13800138000';
}

function onCodeChange(textValue: string) {
    codeText.value = textValue;
}

function onStart() {
    phase.value = 'running';
    eventKey.value = 'start';
}

function onEnd() {
    phase.value = 'done';
    eventKey.value = 'end';
}

/** 演示完整的发送链路：先走一次模拟请求，成功后再启动倒计时。 */
function requestCode() {
    if (requesting.value) return;
    if (!canGet.value) {
        uni.showToast({ title: text('倒计时结束后再发送'), icon: 'none' });
        return;
    }
    if (!phoneValid.value) {
        uni.showToast({ title: text('请输入正确的手机号'), icon: 'none' });
        return;
    }
    requesting.value = true;
    uni.showLoading({ title: text('正在发送') });
    setTimeout(() => {
        uni.hideLoading();
        requesting.value = false;
        uni.showToast({ title: text('验证码已发送'), icon: 'none' });
        codeRef.value?.start();
    }, 600);
}

function resetCode() {
    codeRef.value?.reset();
    phase.value = 'idle';
    eventKey.value = 'reset';
}

/** 仅 H5 有「刷新页面」的概念，小程序端这段会被条件编译裁掉。 */
function reloadPage() {
    // #ifdef H5
    window.location.reload();
    // #endif
}
</script>

<style scoped>
.demo-vc-stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
}
.demo-vc-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
}
.demo-vc-row :deep(.demo-vc-input) {
    flex: 1;
    min-width: 160px;
}
.demo-vc-status {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: 12px;
}
.demo-vc-status__cell {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 10px 12px;
    border: 1px solid var(--snake-color-divider);
    border-radius: 8px;
    background: var(--snake-color-surface);
}
.demo-vc-status__label {
    color: var(--snake-color-text-secondary);
    font-size: 12px;
}
.demo-vc-status__value {
    color: var(--snake-color-text);
    font-size: 14px;
    font-weight: 600;
}
.demo-vc-texts {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
    padding: 10px 12px;
    border: 1px solid var(--snake-color-divider);
    border-radius: 8px;
    background: var(--snake-color-surface);
}
.demo-vc-text-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
}
.demo-vc-text-row__label {
    flex: none;
    color: var(--snake-color-text-secondary);
    font-size: 12px;
}
.demo-vc-text-row__value {
    color: var(--snake-color-text);
    font-size: 12px;
    font-weight: 500;
    text-align: right;
    word-break: break-all;
}
.demo-vc-hint {
    flex: none;
    color: var(--snake-color-text-secondary);
    font-size: 12px;
}
.demo-vc-code {
    color: var(--snake-color-text-secondary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    word-break: break-all;
}
</style>
