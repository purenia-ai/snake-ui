import type { UnitValue } from '../../libs/function/unit';
import type { StyleValue } from '../../types/global';

/** LoadmoreStatus 类型定义。 */
export type LoadmoreStatus = 'loadmore' | 'loading' | 'nomore' | 'error';

/**
 * 加载中图标的视觉形态。
 *
 * `flower` 与 `spinner` 是同一个 12 瓣旋转点阵（历史别名），`dots` 为三点跳动，`wave` 为柱状起伏。
 */
export type LoadmoreIconType = 'circle' | 'flower' | 'spinner' | 'dots' | 'wave';

/** LoadmoreText 类型定义。 */
export interface LoadmoreText {
    /** loadmore 配置。 */
    loadmore?: string;
    /** 是否显示加载状态。 */
    loading?: string;
    /** nomore 配置。 */
    nomore?: string;
    /** 加载失败文案。 */
    error?: string;
    /** 重试文案。 */
    retry?: string;
}

/** Loadmore 组件的公开属性。 */
export interface LoadmoreProps {
    /** 当前状态。 */
    status?: LoadmoreStatus;
    /** load text 配置。 */
    loadText?: string | LoadmoreText;
    /** 加载状态下显示的文本。 */
    loadingText?: string;
    /** nomore text 配置。 */
    nomoreText?: string;
    /** 加载失败时显示的文本。 */
    errorText?: string;
    /** 加载失败时的重试文本；置空则只显示失败文案。 */
    retryText?: string;
    /** 背景颜色。 */
    bgColor?: string;
    /** 图标名称。 */
    icon?: boolean;
    /** icon type 配置。 */
    iconType?: LoadmoreIconType;
    /** 图标颜色。 */
    iconColor?: string;
    /** 加载图标尺寸，数值按 px（375 稿）处理。 */
    iconSize?: number | string;
    /** 重试文本颜色。 */
    retryColor?: string;
    /** is dot 配置。 */
    isDot?: boolean;
    /** 是否显示文案两侧的分隔线。 */
    line?: boolean;
    /** 分隔线长度，数值按 px（375 稿）处理；传百分比可铺满文字两侧。 */
    lineLength?: number | string;
    /** 内容颜色。 */
    color?: string;
    /** 文字尺寸，数值按 px（375 稿）处理。 */
    fontSize?: UnitValue;
    /** 组件顶部外边距。 */
    marginTop?: UnitValue;
    /** 组件底部外边距。 */
    marginBottom?: UnitValue;
    /** 组件高度；数值按 px（375 稿）处理，默认自适应内容。 */
    height?: UnitValue;
    /** 根节点自定义类名。 */
    customClass?: string;
    /** 根节点自定义样式。 */
    customStyle?: StyleValue;
}
/** Loadmore 组件的事件契约。 */
export type LoadmoreEmits = {
    /** loadmore 事件携带的参数。 */
    loadmore: [];
    /** error 状态下点击重试。 */
    retry: [];
    /** click 事件携带的参数。 */
    click: [status: LoadmoreStatus];
};
