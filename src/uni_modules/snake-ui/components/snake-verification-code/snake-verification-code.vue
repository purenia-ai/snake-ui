<template>
    <!-- 无 UI 状态组件：只维护倒计时与文案，界面由宿主通过 @change 渲染。 -->
    <view class="snake-verification-code" />
</template>

<script setup lang="ts">
/**
 * @component VerificationCode
 * @description 验证码倒计时状态机。不渲染界面，通过 change 事件输出当前文案，start / reset 由宿主调用。
 * @see /components/verification-code
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useLocale } from '../../libs/hooks/useLocale';
import type { VerificationCodeEmits, VerificationCodeExpose, VerificationCodeProps } from './types';

defineOptions({ name: 'SnakeVerificationCode', options: { virtualHost: true, styleIsolation: 'shared' } });
const props = withDefaults(defineProps<VerificationCodeProps>(), {
    seconds: 60,
    startText: '',
    changeText: '',
    endText: '',
    keepRunning: false,
    uniqueKey: ''
});
const emit = defineEmits<VerificationCodeEmits>();
const { t } = useLocale('verificationCode');

const startText = computed(() => props.startText || t('startText'));
const changeText = computed(() => props.changeText || t('changeText'));
const endText = computed(() => props.endText || t('endText'));

/** 配置的倒计时整秒；非数字或非正值回落到 60，避免 0 秒与 NaN 卡死状态机。 */
function resolveSeconds(value: number | string): number {
    const seconds = Math.floor(Number(value));
    return Number.isFinite(seconds) && seconds > 0 ? seconds : 60;
}

const canGetCode = ref(true);
/** 剩余整秒，供宿主直接展示；运行中逐秒递减，结束后归零，reset 后回到配置值。 */
const remaining = ref(resolveSeconds(props.seconds));
/** 当前该输出哪一段文案：未开始用 startText，倒计时中用 changeText，结束或 reset 后用 endText。 */
const textPhase = ref<'start' | 'change' | 'end'>('start');
/** 本轮倒计时的总秒数；运行中的剩余量由截止时刻反推，不从它递减。 */
let remain = resolveSeconds(props.seconds);
/** 本轮倒计时的绝对截止时刻（毫秒）：挂起或节流后回来能一次追平。 */
let deadline = 0;
let timer: ReturnType<typeof setInterval> | null = null;

watch(
    () => props.seconds,
    value => {
        // 运行中修改 seconds 不打断当前这一轮，下次 start 才生效
        if (timer) return;
        remain = resolveSeconds(value);
        remaining.value = remain;
    }
);

const storageKey = computed(() => `snake-ui-verification-code${props.uniqueKey ? `:${props.uniqueKey}` : ''}`);

// 语言切换或 start/change/endText 被改写时，宿主手里的文案要立刻跟着变，
// 不能等下一秒的 tick 或下一次 start。运行中按当前剩余秒数重发。
watch([startText, changeText, endText], () => {
    if (timer) {
        emit('change', withSeconds(Math.max(1, remaining.value)));
        return;
    }
    emit('change', textPhase.value === 'end' ? endText.value : startText.value);
});

function readDeadline(): number {
    try {
        return Number(uni.getStorageSync(storageKey.value)) || 0;
    } catch {
        return 0;
    }
}

function writeDeadline(): void {
    try {
        uni.setStorageSync(storageKey.value, Math.floor(deadline / 1000));
    } catch {
        /* 存储不可用时静默降级为不续跑 */
    }
}

function clearDeadline(): void {
    try {
        uni.removeStorageSync(storageKey.value);
    } catch {
        /* 存储不可用时忽略 */
    }
}

function stopTimer(): void {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
}

function restartSeconds(): void {
    remain = resolveSeconds(props.seconds);
}

/** 开始倒计时；进行中重复调用无效 */
function start(): void {
    if (!canGetCode.value) return;
    stopTimer();
    canGetCode.value = false;
    textPhase.value = 'change';
    deadline = Date.now() + remain * 1000;
    remaining.value = remain;
    emit('start');
    emit('change', withSeconds(remain));
    writeDeadline();
    timer = setInterval(tick, 1000);
}

/**
 * 定时器每一轮：按截止时刻反推剩余整秒。
 * 浏览器切后台、小程序挂起或 JS 被长任务阻塞时，setInterval 会丢拍，
 * 用绝对时间计算可以一次追平，不会比真实时间走得慢。
 */
function tick(): void {
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (left <= 0) {
        finish();
        return;
    }
    remaining.value = left;
    emit('change', withSeconds(left));
}

/** 倒计时自然结束：恢复可获取状态并派发 end。 */
function finish(): void {
    stopTimer();
    clearDeadline();
    canGetCode.value = true;
    remaining.value = 0;
    textPhase.value = 'end';
    emit('change', endText.value);
    emit('end');
    restartSeconds();
}

/** 把剩余秒数写进倒计时文案；沿用只替换第一个 x / X 的约定。 */
function withSeconds(seconds: number): string {
    return changeText.value.replace(/x|X/, String(seconds));
}

/** 重置倒计时并恢复可获取状态 */
function reset(): void {
    stopTimer();
    clearDeadline();
    canGetCode.value = true;
    textPhase.value = 'end';
    restartSeconds();
    remaining.value = remain;
    emit('change', endText.value);
}

onMounted(() => {
    if (props.keepRunning) {
        const left = readDeadline() - Math.floor(Date.now() / 1000);
        if (left > 0) {
            remain = left;
            start();
            return;
        }
        clearDeadline();
    }
    emit('change', startText.value);
});

onBeforeUnmount(() => {
    if (timer && !props.keepRunning) clearDeadline();
    stopTimer();
});

defineExpose<VerificationCodeExpose>({ start, reset, canGetCode, remaining });
</script>

<style scoped>
.snake-verification-code {
    width: 0;
    height: 0;
}
</style>
