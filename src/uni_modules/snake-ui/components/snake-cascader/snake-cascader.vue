<template>
    <view class="snake-cascader" :class="rootClass" :style="customStyle" :aria-disabled="isDisabled ? 'true' : 'false'">
        <snake-action-sheet
            v-model="popupValue"
            :title="titleValue"
            :show-close="checkStrictly"
            :show-cancel="false"
            :round="round"
            :z-index="Number(zIndex) || 0"
            :root-portal="rootPortal"
            :safe-area-inset-bottom="safeAreaInsetBottom"
            :close-on-click-overlay="closeOnClickOverlay"
            :custom-style="sheetStyle"
            @close="emit('close')"
            @after-enter="onOpened"
            @after-leave="handleAfterLeave"
        >
            <template v-if="checkStrictly" #close>
                <view
                    class="snake-cascader__confirm"
                    :class="{ 'snake-cascader__confirm--disabled': !canConfirm }"
                    role="button"
                    tabindex="0"
                    :aria-label="confirmTextValue"
                    :aria-disabled="canConfirm ? 'false' : 'true'"
                    hover-class="snake-cascader__confirm--hover"
                    :hover-stay-time="120"
                    @click="handleStrictConfirm"
                    @keydown.enter.prevent="handleStrictConfirm"
                >
                    {{ confirmTextValue }}
                </view>
            </template>
            <snake-tabs
                ref="tabsRef"
                v-model:current="activeTab"
                class="snake-cascader__nav"
                name="label"
                :list="tabItems"
                :height="40"
                :font-size="14"
                :gutter="8"
                :bar-height="2"
                :bar-inset="8"
                bar-match-item
                :bg-color="navBg"
                :active-color="activeColorValue"
                :inactive-color="navInactiveColor"
                :bold="true"
            />
            <view class="snake-cascader__body">
                <scroll-view :key="activeTab" class="snake-cascader__list" scroll-y role="listbox" :style="listStyle">
                    <view
                        v-for="(item, index) in currentOptions"
                        :key="`${activeTab}-${index}`"
                        class="snake-cascader__item"
                        :class="{
                            'snake-cascader__item--selected': isSelected(item),
                            'snake-cascader__item--disabled': item.disabled
                        }"
                        role="option"
                        :aria-selected="isSelected(item) ? 'true' : 'false'"
                        :aria-disabled="item.disabled ? 'true' : 'false'"
                        hover-class="snake-cascader__item--hover"
                        :hover-stay-time="80"
                        @tap="chooseItem(activeTab, index)"
                    >
                        <view class="snake-cascader__item-content">
                            <view class="snake-cascader__item-label">{{ item[textKey] }}</view>
                            <view v-if="item[tipKey]" class="snake-cascader__item-tip">{{ item[tipKey] }}</view>
                        </view>
                        <view v-if="isSelected(item)" class="snake-cascader__item-check">
                            <snake-icon name="checkmark" :size="16" :color="activeColorValue" />
                        </view>
                    </view>
                    <view v-if="!currentOptions.length && !isLoading" class="snake-cascader__empty">
                        {{ emptyTextValue }}
                    </view>
                </scroll-view>
                <view v-if="isLoading" class="snake-cascader__loading">
                    <snake-loading size="24" />
                </view>
            </view>
        </snake-action-sheet>
    </view>
</template>

<script setup lang="ts">
/**
 * @component Cascader
 * @description 级联选择器，底部弹层内按层级逐列展开，支持静态树、异步加载、任意级可选与确认前拦截。
 * @see /components/cascader
 */

import { computed, inject, ref, watch } from 'vue';
import { addUnit } from '../../libs/function/unit';
import { useLocale } from '../../libs/hooks/useLocale';
import { formItemKey } from '../snake-form-item/types';
import type { TabsExpose } from '../snake-tabs/types';
import {
    DEFAULT_CASCADER_LIST_HEIGHT,
    cascaderProps,
    type CascaderBeforeConfirm,
    type CascaderEmits,
    type CascaderExpose,
    type CascaderOption,
    type CascaderOptionValue,
    type CascaderTab,
    type CascaderValue
} from './types';

defineOptions({ name: 'SnakeCascader', options: { virtualHost: true, styleIsolation: 'shared' } });
const props = defineProps(cascaderProps);
const emit = defineEmits<CascaderEmits>();
const { t } = useLocale('cascader');
// 与 FormItem 配对：跟随表单级禁用，确认后触发 change 校验
const formItem = inject(formItemKey, null);

/** 各列的运行时状态，索引即层级。 */
const tabs = ref<CascaderTab[]>([]);
/** 列头 tabs 实例：弹层打开后补一次测量，让激活层居中。 */
const tabsRef = ref<TabsExpose | null>(null);
/** 当前停留在第几列。 */
const activeTab = ref(0);
/** 正在异步加载的列下标集合。 */
const loadingTabs = ref<number[]>([]);
/** 内部维护的选项树：静态数据或异步结果都写回这里，作为回显与缓存的唯一来源。 */
const innerOptions = ref<CascaderOption[]>(props.options);
/** 是否正在执行异步模式的逐级回显。 */
const isRestoring = ref(false);
/** 确认拦截器是否在等待中。 */
const confirming = ref(false);
/** 确认请求令牌：拦截器返回时若令牌已变（关闭/重新确认），丢弃本次结果。 */
let confirmToken = 0;

/** 面板内边距：action-sheet 底部默认留 6px 动作组间隙，级联是整块列表，压掉这条灰带。 */
const sheetStyle = { paddingBottom: '0px' };
/** 禁用态：自身 disabled，或 FormItem/Form 下发的 disabled。 */
const isDisabled = computed(() => props.disabled || formItem?.disabled.value || false);
const rootClass = computed(() => [props.customClass, { 'is-disabled': isDisabled.value }]);

const popupValue = computed({
    get: () => props.visible,
    set: (val: boolean) => emit('update:visible', val)
});

const titleValue = computed(() => props.title || t('title'));
const confirmTextValue = computed(() => props.confirmText || t('confirmText'));
const emptyTextValue = computed(() => props.emptyText || t('emptyText'));
/** 选中色：缺省交给主题主色，逐层兜底到内置色值。 */
const activeColorValue = computed(
    () =>
        props.activeColor ||
        'var(--snake-cascader-item-active-color, var(--snake-cascader-nav-item-active-color, var(--snake-color-primary, #06d290)))'
);
/** 列头未选中层文字颜色。 */
const navInactiveColor = computed(
    () => 'var(--snake-cascader-nav-item-color, var(--snake-color-text-secondary, #606266))'
);
/** 列头背景：跟随面板表面色，暗色主题下不留白块。 */
const navBg = computed(() => 'var(--snake-cascader-nav-bg, var(--snake-color-surface, #fff))');

/** 列表区高度做兜底，避免非法值算出 0 高度的列表。 */
const listHeightValue = computed(() => {
    const value = Number(props.listHeight);
    return Number.isFinite(value) && value > 0 ? value : DEFAULT_CASCADER_LIST_HEIGHT;
});
const listStyle = computed(() => ({ height: addUnit(listHeightValue.value) }));

/** 当前列的选项。 */
const currentOptions = computed(() => tabs.value[activeTab.value]?.options ?? []);
/** 当前列是否在异步加载。 */
const isLoading = computed(() => loadingTabs.value.includes(activeTab.value));
/** 任意级可选模式下能否提交：回显与拦截器等待期间不可提交。 */
const canConfirm = computed(() => !isRestoring.value && !confirming.value);

/** 已选中的选项，按层级顺序。 */
const selectedOptions = computed(() => tabs.value.map(tab => tab.selectedOption).filter(Boolean) as CascaderOption[]);
/** 已选中的值，按层级顺序。 */
const selectedValues = computed(() => selectedOptions.value.map(option => optionValue(option)));
/** 当前草稿：静态模式取最后一层的值，异步模式取整条路径。 */
const draftValue = computed<CascaderValue>(() =>
    props.lazyLoad ? selectedValues.value.slice() : (selectedValues.value[selectedValues.value.length - 1] ?? '')
);

/** 取选项的值，字段名由 valueKey 决定。 */
function optionValue(option: CascaderOption): CascaderOptionValue {
    return option[props.valueKey] as CascaderOptionValue;
}

/** 取选项的子节点，字段名由 childrenKey 决定；非数组按空处理。 */
function optionChildren(option: CascaderOption): CascaderOption[] {
    const children = option[props.childrenKey];
    return Array.isArray(children) ? (children as CascaderOption[]) : [];
}

/** 当前列的某一项是否已选中。 */
function isSelected(item: CascaderOption): boolean {
    const current = tabs.value[activeTab.value]?.selectedOption;
    return Boolean(current) && optionValue(current as CascaderOption) === optionValue(item);
}

/** 列头的文案：已选则显示选中项文案，未选显示「请选择」。 */
function navLabel(tab: CascaderTab): string {
    const selected = tab.selectedOption;
    if (!selected) return t('select');
    const text = selected[props.textKey];
    return text === undefined || text === null || text === '' ? t('select') : String(text);
}

/** 列头数据：把每层映射成 snake-tabs 的 list，未选层用「请选择」占位。 */
const tabItems = computed(() => tabs.value.map((tab, index) => ({ name: index, label: navLabel(tab) })));

/** 取 modelValue 对应的叶子值（单值场景取值本身，数组取最后一项）。 */
function getLeafValue(): CascaderOptionValue | '' {
    const { modelValue } = props;
    if (Array.isArray(modelValue)) return modelValue.length > 0 ? modelValue[modelValue.length - 1] : '';
    return modelValue === undefined || modelValue === null ? '' : (modelValue as CascaderOptionValue);
}

/** 取 modelValue 作为路径数组。 */
function getPathValues(): CascaderOptionValue[] {
    const { modelValue } = props;
    if (Array.isArray(modelValue)) return modelValue.slice();
    return modelValue === undefined || modelValue === null || modelValue === '' ? [] : [modelValue];
}

/** 深度优先查找某个值对应的完整节点路径。 */
function findPathByValue(options: CascaderOption[], target: CascaderOptionValue): CascaderOption[] | null {
    for (const option of options) {
        if (optionValue(option) === target) return [option];
        const children = optionChildren(option);
        if (children.length > 0) {
            const path = findPathByValue(children, target);
            if (path) return [option, ...path];
        }
    }
    return null;
}

/** DFS 查找某父节点已缓存的子节点，未缓存返回 null（与「空数组即叶子」区分）。 */
function getCachedChildren(parentValue: CascaderOptionValue): CascaderOption[] | null {
    function dfs(options: CascaderOption[]): CascaderOption[] | null {
        for (const option of options) {
            if (optionValue(option) === parentValue) {
                const children = option[props.childrenKey];
                return Array.isArray(children) ? (children as CascaderOption[]) : null;
            }
            const children = optionChildren(option);
            if (children.length > 0) {
                const found = dfs(children);
                if (found) return found;
            }
        }
        return null;
    }
    return innerOptions.value.length > 0 ? dfs(innerOptions.value) : null;
}

/** 把异步加载到的子节点挂回缓存树，供下次打开直接命中。 */
function attachChildrenToTree(parentValue: CascaderOptionValue, children: CascaderOption[]) {
    function dfs(options: CascaderOption[]): boolean {
        for (const option of options) {
            if (optionValue(option) === parentValue) {
                option[props.childrenKey] = children;
                return true;
            }
            const nested = optionChildren(option);
            if (nested.length > 0 && dfs(nested)) return true;
        }
        return false;
    }
    dfs(innerOptions.value);
}

/** 按当前缓存树重建各列（静态与异步共用的收尾动作）。 */
function buildTabsFromTree() {
    if (!innerOptions.value.length) {
        tabs.value = [];
        activeTab.value = 0;
        return;
    }

    const leafValue = getLeafValue();
    const path = leafValue !== '' ? findPathByValue(innerOptions.value, leafValue) || [] : [];
    const nextTabs: CascaderTab[] = [];

    for (let options: CascaderOption[] = innerOptions.value, level = 0; options.length > 0; level += 1) {
        const selectedOption = path[level] || null;
        nextTabs.push({ options, selectedOption });
        if (!selectedOption) break;
        options = optionChildren(selectedOption);
    }

    tabs.value = nextTabs;
    activeTab.value = Math.max(nextTabs.length - 1, 0);
}

/** 异步模式下按路径数组逐级调用 lazyLoad 回显。 */
function autoRestoreFromPath(pathValues: CascaderOptionValue[]) {
    const load = props.lazyLoad;
    if (!load || pathValues.length === 0) return;

    isRestoring.value = true;
    const nextTabs: CascaderTab[] = [];

    function restoreLevel(level: number, parentOption: CascaderOption | null) {
        const currentLoad = props.lazyLoad;
        if (!currentLoad) {
            isRestoring.value = false;
            return;
        }
        const targetValue = pathValues[level];
        const isLastLevel = level === pathValues.length - 1;

        let cachedOptions: CascaderOption[] | null = null;
        if (level === 0) cachedOptions = innerOptions.value.length > 0 ? innerOptions.value : null;
        else if (parentOption) cachedOptions = getCachedChildren(optionValue(parentOption));

        if (cachedOptions) {
            const matched = cachedOptions.find(option => optionValue(option) === targetValue) || null;
            nextTabs.push({ options: cachedOptions, selectedOption: matched });
            tabs.value = [...nextTabs];
            activeTab.value = nextTabs.length - 1;
            if (!matched || isLastLevel) {
                isRestoring.value = false;
                return;
            }
            restoreLevel(level + 1, matched);
            return;
        }

        const tabIndex = level;
        nextTabs.push({ options: [], selectedOption: null });
        tabs.value = [...nextTabs];
        activeTab.value = tabIndex;
        setLoading(tabIndex, true);

        currentLoad(parentOption, tabIndex, children => {
            setLoading(tabIndex, false);
            if (level === 0) innerOptions.value = children;
            else if (parentOption) attachChildrenToTree(optionValue(parentOption), children);

            if (!children.length) {
                truncate(level);
                isRestoring.value = false;
                return;
            }

            const matched = children.find(option => optionValue(option) === targetValue) || null;
            nextTabs[tabIndex] = { options: children, selectedOption: matched };
            tabs.value = [...nextTabs];
            activeTab.value = nextTabs.length - 1;
            if (!matched || isLastLevel) {
                isRestoring.value = false;
                return;
            }
            restoreLevel(level + 1, matched);
        });
    }

    restoreLevel(0, null);
}

/** 根据 currentValue 或缓存树建立各列。 */
function buildTabs() {
    if (props.lazyLoad) {
        const leafValue = getLeafValue();
        if (leafValue !== '' && innerOptions.value.length > 0) {
            // 缓存树里已有这条路径，直接重建，避免重复请求
            if (findPathByValue(innerOptions.value, leafValue)) {
                buildTabsFromTree();
                return;
            }
        }
        const pathValues = getPathValues();
        if (pathValues.length > 0) autoRestoreFromPath(pathValues);
        return;
    }
    buildTabsFromTree();
}

/** 截断到指定层数，并把当前列收回到范围内。 */
function truncate(length: number) {
    tabs.value = tabs.value.slice(0, length);
    if (activeTab.value >= tabs.value.length) activeTab.value = Math.max(tabs.value.length - 1, 0);
}

/** 标记某列是否在加载。 */
function setLoading(tabIndex: number, loading: boolean) {
    if (loading) {
        if (!loadingTabs.value.includes(tabIndex)) loadingTabs.value = [...loadingTabs.value, tabIndex];
        return;
    }
    loadingTabs.value = loadingTabs.value.filter(index => index !== tabIndex);
}

/** 派发草稿变化。 */
function emitChange() {
    emit('change', draftValue.value, selectedOptions.value.slice());
}

/** 选中某一列的某一项。 */
function chooseItem(tabIndex: number, index: number) {
    if (confirming.value) return;
    const currentTab = tabs.value[tabIndex];
    const item = currentTab?.options?.[index];
    if (!currentTab || !item || item.disabled || loadingTabs.value.includes(tabIndex)) return;

    // 任意级可选：再次点击已选项即取消选中，并清掉更深的列
    if (
        props.checkStrictly &&
        currentTab.selectedOption &&
        optionValue(currentTab.selectedOption) === optionValue(item)
    ) {
        currentTab.selectedOption = null;
        truncate(tabIndex + 1);
        emitChange();
        return;
    }

    currentTab.selectedOption = item;

    // 显式叶子节点：直接提交
    if (item[props.isLeafKey] === true) {
        truncate(tabIndex + 1);
        emitChange();
        void finish();
        return;
    }

    if (props.lazyLoad) {
        loadChildren(tabIndex, item);
        return;
    }

    const children = optionChildren(item);
    if (children.length > 0) {
        const nextTabs = tabs.value.slice(0, tabIndex + 1);
        nextTabs.push({ options: children, selectedOption: null });
        tabs.value = nextTabs;
        activeTab.value = tabIndex + 1;
        emitChange();
        return;
    }

    // 没有子节点：当作最后一级，选中即提交
    truncate(tabIndex + 1);
    emitChange();
    void finish();
}

/** 异步模式：优先命中缓存，否则请求下一列。 */
function loadChildren(tabIndex: number, item: CascaderOption) {
    const nextTabIndex = tabIndex + 1;
    const cached = getCachedChildren(optionValue(item));
    if (cached !== null) {
        if (!cached.length) {
            truncate(tabIndex + 1);
            emitChange();
            void finish();
            return;
        }
        const nextTabs = tabs.value.slice(0, tabIndex + 1);
        nextTabs.push({ options: cached, selectedOption: null });
        tabs.value = nextTabs;
        activeTab.value = nextTabIndex;
        emitChange();
        return;
    }

    const load = props.lazyLoad;
    if (!load) return;
    const nextTabs = tabs.value.slice(0, tabIndex + 1);
    nextTabs.push({ options: [], selectedOption: null });
    tabs.value = nextTabs;
    activeTab.value = nextTabIndex;
    setLoading(nextTabIndex, true);
    emitChange();

    load(item, nextTabIndex, children => {
        setLoading(nextTabIndex, false);
        attachChildrenToTree(optionValue(item), children);
        if (!children.length) {
            // 返回空数组视为叶子节点
            truncate(tabIndex + 1);
            emitChange();
            void finish();
            return;
        }
        const target = tabs.value[nextTabIndex];
        if (target) target.options = children;
    });
}

/** 完成提交：先过拦截器，再写回 v-model。 */
async function finish() {
    if (confirming.value) return;
    const hook: CascaderBeforeConfirm | undefined = props.beforeConfirm;
    if (!hook) {
        commit();
        return;
    }
    const token = (confirmToken += 1);
    confirming.value = true;
    let allowed = false;
    try {
        // 必须明确放行：同步返回 true、异步 resolve(true)；抛错按不通过处理，保持弹层打开
        allowed = (await hook(draftValue.value, selectedOptions.value.slice())) === true;
    } catch {
        allowed = false;
    }
    if (token !== confirmToken) return;
    confirming.value = false;
    if (!allowed) return;
    commit();
}

/** 提交并关闭弹层。 */
function commit() {
    const value = draftValue.value;
    const options = selectedOptions.value.slice();
    emit('update:modelValue', value);
    emit('confirm', value, options);
    emit('update:visible', false);
    void formItem?.notify('change');
}

/** 任意级可选模式的确认按钮。 */
function handleStrictConfirm() {
    if (!canConfirm.value) return;
    void finish();
}

/** 作废进行中的确认。 */
function invalidateConfirm() {
    confirmToken += 1;
    confirming.value = false;
}

/** 打开前的数据准备：异步模式无缓存时先拉根节点。 */
function prepare() {
    innerOptions.value = props.options;
    if (props.lazyLoad && innerOptions.value.length === 0) {
        const load = props.lazyLoad;
        tabs.value = [{ options: [], selectedOption: null }];
        activeTab.value = 0;
        setLoading(0, true);
        load(null, 0, children => {
            setLoading(0, false);
            innerOptions.value = children;
            tabs.value = [{ options: children, selectedOption: null }];
            activeTab.value = 0;
        });
        return;
    }
    buildTabs();
}

/** 打开动画完成后派发 open，并让列头按当前层重新居中（弹层内容此时才挂载完成）。 */
function onOpened() {
    emit('open');
    tabsRef.value?.scrollByIndex();
}

/** 关闭后把草稿还原成已确认的值；`close` 事件由 action-sheet 在开始关闭时派发。 */
function handleAfterLeave() {
    buildTabs();
}

watch(
    () => props.visible,
    visible => {
        if (!visible) {
            invalidateConfirm();
            return;
        }
        if (isDisabled.value) {
            // 禁用态不允许被外部打开
            emit('update:visible', false);
            return;
        }
        prepare();
    },
    { immediate: true }
);

// 表单在提交瞬间把整组字段置灰时，已经打开的弹层要跟着收起，避免停在不可操作的状态
watch(isDisabled, disabled => {
    if (disabled && props.visible) close();
});

watch(
    () => props.options,
    options => {
        innerOptions.value = options;
        if (!props.lazyLoad) buildTabs();
    },
    { deep: true }
);

watch(
    () => props.modelValue,
    () => {
        if (!props.lazyLoad || getPathValues().length > 0) buildTabs();
    }
);

/** 打开弹层，需要绑定 visible 才能生效。 */
function open() {
    if (isDisabled.value || props.visible) return;
    emit('update:visible', true);
}

/** 关闭弹层并丢弃未确认的草稿。 */
function close() {
    invalidateConfirm();
    emit('update:visible', false);
}

defineExpose<CascaderExpose>({ open, close });
</script>

<style scoped>
/* 确认按钮塞在 action-sheet 头部的 close 插槽里：外层已绝对定位在右侧，这里只管字号与颜色 */
.snake-cascader__confirm {
    padding: 0 4px;
    font-size: var(--snake-cascader-confirm-font-size, 15px);
    line-height: 1.4;
    color: var(--snake-cascader-confirm-color, var(--snake-color-primary, #06d290));
    white-space: nowrap;
}
.snake-cascader__confirm--disabled {
    opacity: 0.4;
}
.snake-cascader__confirm--hover {
    opacity: 0.6;
}
/* 列头交给 snake-tabs：背景与选中色由组件属性传入，这里只兜一层底色与左侧留白，
  让首列文案与列表行的 16px 内边距对齐（tabs 自身 gutter 是 8） */
.snake-cascader__nav {
    position: relative;
    width: 100%;
    padding-left: var(--snake-cascader-nav-padding-x, 8px);
    background-color: var(--snake-cascader-nav-bg, var(--snake-color-surface, #fff));
}
/* action-sheet 的标题栏没有 hairline，级联的标题与列头之间补一条分界 */
.snake-cascader__nav::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    border-top: 1px solid var(--snake-cascader-divider-color, var(--snake-color-divider, #e4e7ed));
    transform: scaleY(0.5);
    transform-origin: 0 0;
}
.snake-cascader__body {
    position: relative;
    overflow: hidden;
    width: 100%;
    background-color: var(--snake-cascader-list-bg, var(--snake-color-surface, #fff));
}
.snake-cascader__list {
    box-sizing: border-box;
    width: 100%;
}
.snake-cascader__item {
    display: flex;
    align-items: center;
    box-sizing: border-box;
    min-height: var(--snake-cascader-item-height, 48px);
    padding: var(--snake-cascader-item-padding-y, 10px) var(--snake-cascader-header-padding-x, 16px);
}
.snake-cascader__item--hover {
    background-color: var(--snake-cascader-item-hover-bg, var(--snake-color-surface-muted, #f1f1f1));
}
.snake-cascader__item--selected .snake-cascader__item-label {
    font-weight: var(--snake-cascader-item-active-font-weight, 600);
    color: var(--snake-cascader-item-active-color, var(--snake-color-primary, #06d290));
}
.snake-cascader__item--disabled {
    opacity: var(--snake-cascader-item-disabled-opacity, 0.4);
}
.snake-cascader__item-content {
    flex: 1;
    min-width: 0;
}
.snake-cascader__item-label {
    font-size: var(--snake-cascader-item-font-size, 15px);
    line-height: 1.4;
    color: var(--snake-cascader-item-color, var(--snake-color-text, #303133));
}
.snake-cascader__item-tip {
    margin-top: 2px;
    font-size: var(--snake-cascader-tip-font-size, 12px);
    line-height: 1.4;
    color: var(--snake-cascader-tip-color, var(--snake-color-text-muted, #909399));
}
.snake-cascader__item-check {
    flex: 0 0 auto;
    margin-left: 8px;
    line-height: 1;
}
.snake-cascader__empty {
    padding: 32px 16px;
    font-size: var(--snake-cascader-empty-font-size, 14px);
    color: var(--snake-cascader-empty-color, var(--snake-color-text-muted, #909399));
    text-align: center;
}
.snake-cascader__loading {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--snake-cascader-loading-mask, rgba(255, 255, 255, 0.72));
}
</style>
