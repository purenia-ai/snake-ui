<template>
    <view
        class="snake-loadmore"
        :class="[customClass, `snake-loadmore--${status}`, { 'snake-loadmore--clickable': clickable }]"
        :style="rootStyle"
        :hover-class="clickable ? 'snake-loadmore--hover' : 'none'"
        :hover-stay-time="120"
        @click="handleClick"
    >
        <SnakeLine v-if="line" class="snake-loadmore__line" :length="addUnit(lineLength)" />
        <view class="snake-loadmore__content">
            <slot v-if="status === 'loading'" name="loading">
                <Loading v-if="icon" :type="loadingType" :color="iconColor" :size="iconSize" />
                <text class="snake-loadmore__text">{{ label }}</text>
            </slot>
            <slot v-else-if="status === 'error'" name="error">
                <text class="snake-loadmore__text">{{ label }}</text>
                <text v-if="retryLabel" class="snake-loadmore__retry" :style="{ color: retryColor }">
                    {{ retryLabel }}
                </text>
            </slot>
            <slot v-else>
                <text class="snake-loadmore__text">{{ label }}</text>
            </slot>
        </view>
        <SnakeLine v-if="line" class="snake-loadmore__line" :length="addUnit(lineLength)" />
    </view>
</template>

<script setup lang="ts">
/**
 * @component Loadmore
 * @description 用于列表底部反馈分页状态，含加载失败后的重试入口。组件不直接请求数据：点击待加载状态派发 `loadmore`，点击失败状态派发 `retry`，由业务更新 `status`。
 * @see /components/loadmore
 */

import { computed } from 'vue';
import { addUnit } from '../../libs/function/unit';
import { translate } from '../../locale';
import Loading from '../snake-loading/snake-loading.vue';
import type { LoadingType } from '../snake-loading/types';
import SnakeLine from '../snake-line/snake-line.vue';
import type { LoadmoreEmits, LoadmoreProps } from './types';

defineOptions({ name: 'Loadmore', options: { virtualHost: true, styleIsolation: 'shared' } });
const props = withDefaults(defineProps<LoadmoreProps>(), {
    status: 'loadmore',
    loadText: '',
    loadingText: '',
    nomoreText: '',
    errorText: '',
    retryText: '',
    bgColor: 'transparent',
    icon: true,
    iconType: 'circle',
    iconColor: 'var(--snake-color-text-light, #c0c4cc)',
    iconSize: 17,
    retryColor: 'var(--snake-color-primary, #06D290)',
    isDot: false,
    line: true,
    lineLength: 24,
    color: 'var(--snake-color-text-secondary, #606266)',
    fontSize: 14,
    marginTop: 0,
    marginBottom: 0,
    height: 'auto',
    customClass: '',
    customStyle: ''
});
const emit = defineEmits<LoadmoreEmits>();
const labels = computed(() => (typeof props.loadText === 'object' ? props.loadText : {}));
/** 可点击状态：待加载时点击加载，失败时点击重试。 */
const clickable = computed(() => props.status === 'loadmore' || props.status === 'error');
const label = computed(() => {
    if (props.status === 'loading') return props.loadingText || labels.value.loading || translate('common.loading');
    if (props.status === 'error') return props.errorText || labels.value.error || translate('loadmore.loadFailed');
    if (props.status === 'nomore')
        return props.isDot ? '●' : props.nomoreText || labels.value.nomore || translate('common.noMore');
    return (
        (typeof props.loadText === 'string' ? props.loadText : labels.value.loadmore) || translate('common.loadMore')
    );
});
const retryLabel = computed(() => {
    if (props.status !== 'error') return '';
    return props.retryText || labels.value.retry || translate('common.retry');
});
/** 把历史别名映射到 snake-loading 的真实形态：flower 与 spinner 同为 12 瓣点阵。 */
const loadingType = computed<LoadingType>(() => {
    if (props.iconType === 'circle') return 'circular';
    if (props.iconType === 'dots') return 'dots';
    if (props.iconType === 'wave') return 'wave';
    return 'spinner';
});
const rootStyle = computed(() => [
    {
        backgroundColor: props.bgColor,
        color: props.color,
        fontSize: addUnit(props.fontSize),
        marginTop: addUnit(props.marginTop),
        marginBottom: addUnit(props.marginBottom),
        height: props.height === 'auto' ? 'auto' : addUnit(props.height)
    },
    props.customStyle
]);
function handleClick() {
    emit('click', props.status);
    if (props.status === 'loadmore') emit('loadmore');
    else if (props.status === 'error') emit('retry');
}
</script>

<style scoped>
.snake-loadmore {
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-height: 40px;
    gap: 6px;
    padding: 6px 12px;
    line-height: 1.5;
    transition: background-color 0.2s ease;
}
/* 只有待加载与失败两种状态可点，其余状态不给出可交互暗示。 */
.snake-loadmore--clickable {
    cursor: pointer;
}
/* 内联 bgColor 会覆盖 hover 背景，这里必须提升优先级才能看见按压反馈。 */
.snake-loadmore--hover {
    background-color: rgba(0, 0, 0, 0.04) !important;
}
/* 短横由 lineLength 决定长度，不再被 flex 拉满；传百分比时靠 shrink 收回文字两侧。 */
.snake-loadmore__line {
    min-width: 0;
    flex: 0 1 auto;
}
.snake-loadmore__content {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 0 6px;
}
.snake-loadmore__text {
    color: inherit;
    font-size: inherit;
}
.snake-loadmore__retry {
    font-size: inherit;
}
</style>
