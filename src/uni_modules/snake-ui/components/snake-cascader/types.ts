import type { ExtractPropTypes, PropType } from 'vue';
import type { StyleValue } from '../../types/global';

/**
 * 级联选项：一棵由 children 串起来的树。
 * 各字段名可由 valueKey / textKey / childrenKey / tipKey / isLeafKey 改写。
 */
export type CascaderOption = {
    /** 选项值，与 v-model 比对的对象，字段名由 valueKey 决定。 */
    value?: string | number;
    /** 选项文案，字段名由 textKey 决定。 */
    text?: string;
    /** 子节点，字段名由 childrenKey 决定；有子节点时点击继续下钻。 */
    children?: CascaderOption[];
    /** 是否禁用该项，禁用项不可点击。 */
    disabled?: boolean;
    /** 选项下方的次要说明，字段名由 tipKey 决定。 */
    tip?: string;
    /** 是否为叶子节点，为 true 时点击直接提交，不再读取子节点或调用 lazyLoad。 */
    isLeaf?: boolean;
    /** 允许业务携带其他字段，组件不读取。 */
    [key: string]: unknown;
};

/** 选项值类型。 */
export type CascaderOptionValue = string | number;

/** 选中值：静态模式为叶子节点的值；异步（lazyLoad）模式为整条路径的数组。 */
export type CascaderValue = CascaderOptionValue | CascaderOptionValue[];

/** 一列面板的运行时状态：当前层的选项与已选中项。 */
export interface CascaderTab {
    /** 当前层的选项列表。 */
    options: CascaderOption[];
    /** 当前层已选中的选项，未选为 null。 */
    selectedOption: CascaderOption | null;
}

/**
 * 确认前拦截器：显式返回 `true` 或 resolve `true` 才会提交并关闭；
 * 返回 `false`、不返回值或抛错都会保持弹层打开。
 */
export type CascaderBeforeConfirm = (
    value: CascaderValue,
    selectedOptions: CascaderOption[]
) => boolean | Promise<boolean>;

/**
 * 异步加载子节点的回调：`option` 为 null 表示加载根节点，
 * `resolve([])` 表示该节点是叶子节点（按点击即提交处理）。
 */
export type CascaderLazyLoad = (
    option: CascaderOption | null,
    tabIndex: number,
    resolve: (children: CascaderOption[]) => void
) => void;

/** 列表区默认高度，单位 px（375 设计稿），约 7 行。 */
export const DEFAULT_CASCADER_LIST_HEIGHT = 336;

/** cascaderProps 运行时属性及默认值。 */
export const cascaderProps = {
    /** 根节点自定义样式。 */
    customStyle: { type: [String, Object, Array] as PropType<StyleValue>, default: '' },
    /** 根节点自定义类名。 */
    customClass: { type: String, default: '' },
    /** 选中值：静态模式为叶子节点的值，异步模式为整条路径（v-model）。 */
    modelValue: {
        type: [String, Number, Array] as PropType<CascaderValue>,
        default: undefined
    },
    /** 弹层开合，配合 v-model:visible 使用。 */
    visible: { type: Boolean, default: false },
    /** 层级选项数据，children 字段名由 childrenKey 决定。 */
    options: { type: Array as PropType<CascaderOption[]>, default: () => [] },
    /** 弹层标题，缺省取语言包。 */
    title: { type: String, default: '' },
    /** 是否开启任意级可选：选中后不自动提交，需要点右上角确认按钮。 */
    checkStrictly: { type: Boolean, default: false },
    /** checkStrictly 模式下确认按钮文案，缺省取语言包。 */
    confirmText: { type: String, default: '' },
    /** 选项对象中的值字段名。 */
    valueKey: { type: String, default: 'value' },
    /** 选项对象中的文案字段名。 */
    textKey: { type: String, default: 'text' },
    /** 选项对象中的子节点字段名。 */
    childrenKey: { type: String, default: 'children' },
    /** 选项对象中的提示文案字段名。 */
    tipKey: { type: String, default: 'tip' },
    /** 选项对象中的叶子标记字段名，值为 true 时点击直接提交。 */
    isLeafKey: { type: String, default: 'isLeaf' },
    /** 异步加载子节点的回调，传入即启用异步模式，此时 v-model 为整条路径。 */
    lazyLoad: { type: Function as PropType<CascaderLazyLoad>, default: undefined },
    /** 确认前拦截器，用于接异步校验。 */
    beforeConfirm: { type: Function as PropType<CascaderBeforeConfirm>, default: undefined },
    /** 是否允许点击遮罩关闭。 */
    closeOnClickOverlay: { type: Boolean, default: true },
    /** 是否开启底部安全区适配。 */
    safeAreaInsetBottom: { type: Boolean, default: true },
    /** 是否将弹层传送到页面根节点渲染，避免被祖先的 transform、overflow 裁剪。 */
    rootPortal: { type: Boolean, default: false },
    /** 面板圆角：`true` 取 `--snake-radius-large`，数字/字符串按 CSS 尺寸，`false` 为直角。 */
    round: { type: [Boolean, Number, String] as PropType<boolean | number | string>, default: true },
    /** 列表区高度，单位 px（375 设计稿），约 7 行。 */
    listHeight: { type: Number, default: DEFAULT_CASCADER_LIST_HEIGHT },
    /** 选中项的主色，缺省取主题主色。 */
    activeColor: { type: String, default: '' },
    /** 空数据文案，缺省取语言包。 */
    emptyText: { type: String, default: '' },
    /** 是否禁用整组件，禁用后无法打开。 */
    disabled: { type: Boolean, default: false },
    /** 弹出时的层级，0 表示使用弹层默认层级。 */
    zIndex: { type: [Number, String] as PropType<number | string>, default: 0 }
} as const;

/** Cascader 组件的公开属性。 */
export type CascaderProps = ExtractPropTypes<typeof cascaderProps>;

/** Cascader 组件的事件契约。 */
export type CascaderEmits = {
    /** 确认提交时派发的选中值。 */
    'update:modelValue': [value: CascaderValue];
    /** 打开或关闭弹层时派发。 */
    'update:visible': [visible: boolean];
    /** 打开动画完成后触发。 */
    open: [];
    /** 草稿变化时触发：每选中一层（含回退到上层、取消任意级选中）。 */
    change: [value: CascaderValue, selectedOptions: CascaderOption[]];
    /** 确认提交时触发。 */
    confirm: [value: CascaderValue, selectedOptions: CascaderOption[]];
    /** 弹层关闭后触发（含确认关闭、遮罩关闭与 close()）。 */
    close: [];
};

/** Cascader 组件通过模板 ref 暴露的接口。 */
export interface CascaderExpose {
    /** 打开弹层，需要绑定 visible 才能生效。 */
    open(): void;
    /** 关闭弹层并丢弃未确认的草稿。 */
    close(): void;
}
