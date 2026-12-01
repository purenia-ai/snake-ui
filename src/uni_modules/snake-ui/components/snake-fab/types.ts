import type { UnitValue } from '../../libs/function/unit';
import type { StyleValue } from '../../types/global';

/** 悬浮按钮主题色，决定默认触发器的背景色。 */
export type FabType = 'primary' | 'success' | 'warning' | 'error' | 'info';

/** 悬浮按钮停靠位置：四角、左右居中与上下居中。 */
export type FabPosition =
    | 'left-top'
    | 'right-top'
    | 'left-bottom'
    | 'right-bottom'
    | 'left-center'
    | 'right-center'
    | 'top-center'
    | 'bottom-center';

/** 动作区相对触发器的展开方向。 */
export type FabDirection = 'top' | 'right' | 'bottom' | 'left';

/** 与视口四边的间距，单位 px；缺省的边取默认值 16。 */
export interface FabGap {
    /** 距视口顶部的间距。 */
    top?: number;
    /** 距视口右侧的间距。 */
    right?: number;
    /** 距视口底部的间距。 */
    bottom?: number;
    /** 距视口左侧的间距。 */
    left?: number;
}

/** Fab 组件的公开属性。 */
export interface FabProps {
    /** 触发器主题色。 */
    type?: FabType;
    /** 停靠位置，拖动过后以拖动落点为准。 */
    position?: FabPosition;
    /** 动作区展开方向，空间不足时自动翻转到对侧。 */
    direction?: FabDirection;
    /** 触发器与视口四边的间距，数字表示四边同值。 */
    gap?: number | FabGap;
    /** 触发器直径，数值按 px（375 稿）处理。 */
    size?: UnitValue;
    /** 按钮层级。 */
    zIndex?: number;
    /** 是否禁用，禁用时既不响应拖动也不响应点击。 */
    disabled?: boolean;
    /** 是否可拖动，拖动结束后自动吸附到较近的左右边缘。 */
    draggable?: boolean;
    /** 点击触发器是否展开动作区；为 false 时只派发 click，当作普通按钮用。 */
    expandable?: boolean;
    /** 动作区是否展开，支持 v-model:active。 */
    active?: boolean;
    /** 未展开时的默认触发器图标。 */
    inactiveIcon?: string;
    /** 展开时的默认触发器图标。 */
    activeIcon?: string;
    /** 默认触发器图标尺寸，数值按 px（375 稿）处理。 */
    iconSize?: UnitValue;
    /** 根节点自定义类名。 */
    customClass?: string;
    /** 根节点自定义样式。 */
    customStyle?: StyleValue;
}

/** Fab 组件的事件契约。 */
export type FabEmits = {
    /** 触发器被点击时触发，早于展开状态变化；可拖动模式下由轻点判定。 */
    click: [event: unknown];
    /** 动作区展开状态变化时触发。 */
    change: [active: boolean];
    /** v-model:active 的更新事件。 */
    'update:active': [active: boolean];
};

/** Fab 实例可供父组件调用的方法。 */
export interface FabExpose {
    /** 展开动作区，空间不足时先翻转方向再展开。 */
    open: () => void;
    /** 收起动作区。 */
    close: () => void;
    /** 在展开与收起之间切换。 */
    toggle: () => void;
}
