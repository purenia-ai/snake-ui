import type { App } from 'vue';
import { configureRuntime, installUIFoundation, runtimeOptionsKey, snake, type RuntimeOptions } from './libs';
import type { SnakeGlobalAPI } from './types/uni-app';

/**
 * 全局属性类型声明放在入口源码里（源码即声明）：宿主只要 `import ... from '@puresnake/snake-ui'`，
 * uni.$snake 与模板 $snake / $themeStyle 的类型即在宿主程序中生效，无需额外接线。
 */
declare global {
    interface Uni {
        $snake: SnakeGlobalAPI;
    }
}

declare module '@vue/runtime-core' {
    interface ComponentCustomProperties {
        $snake: SnakeGlobalAPI;
        $themeStyle: Readonly<Record<string, string>>;
    }
}

const SnakeUI = {
    install(app: App, options: RuntimeOptions = {}): void {
        installUIFoundation(app, options);
        const configured = configureRuntime(options);
        app.provide(runtimeOptionsKey, configured);
        (app.config.globalProperties as Record<string, unknown>).$snake = snake;
        if (typeof uni !== 'undefined') {
            (uni as unknown as Record<string, unknown>).$snake = snake;
        }
    }
};

export default SnakeUI;

export type { ImageMode, StyleValue } from './types/global';
export * from './components/snake-activity-list/types';
export * from './components/snake-auxiliary-segmentation/types';
export * from './components/snake-button/types';
export * from './components/snake-loading/types';
export * from './components/snake-skeleton/types';
export * from './components/snake-skeleton-item/types';
export * from './components/snake-transition/types';
export * from './components/snake-root-portal/types';
export * from './components/snake-empty/types';
export * from './components/snake-icon/types';
export * from './components/snake-badge/types';
export * from './components/snake-avatar/types';
export * from './components/snake-avatar-group/types';
export * from './components/snake-image/types';
export * from './components/snake-image-cropper/types';
export * from './components/snake-qr-code/types';
export * from './components/snake-loadmore/types';
export * from './components/snake-notice-bar/types';
export * from './components/snake-navbar/types';
export * from './components/snake-overlay/types';
export * from './components/snake-tooltip/types';
export * from './components/snake-popup/types';
export * from './components/snake-sticky/types';
export * from './components/snake-backtop/types';
export * from './components/snake-fab/types';
export * from './components/snake-swiper/types';
export * from './components/snake-tabs/types';
export * from './components/snake-tabbar/types';
export * from './components/snake-upload/types';
export * from './components/snake-subsection/types';
export * from './components/snake-button-sort/types';
export * from './components/snake-drop-menu/types';
export * from './components/snake-drop-menu-item/types';
export * from './components/snake-cell-group/types';
export * from './components/snake-cell-item/types';
export * from './components/snake-line/types';
export * from './components/snake-line-progress/types';
export * from './components/snake-circle-progress/types';
export * from './components/snake-search/types';
export * from './components/snake-picker/types';
export * from './components/snake-select-picker/types';
export * from './components/snake-cascader/types';
export * from './components/snake-keyboard/types';
export * from './components/snake-read-more/types';
export * from './components/snake-no-network/types';
export * from './components/snake-link/types';
export * from './components/snake-text/types';
export * from './components/snake-calendar/types';
export * from './components/snake-index-list/types';
export * from './components/snake-index-list-panel/types';
export * from './components/snake-index-anchor/types';
export * from './components/snake-form/types';
export * from './components/snake-form-item/types';
export * from './components/snake-input/types';
export * from './components/snake-textarea/types';
export * from './components/snake-checkbox/types';
export * from './components/snake-checkbox-group/types';
export * from './components/snake-count-down/types';
export * from './components/snake-verification-code/types';
export * from './components/snake-radio/types';
export * from './components/snake-radio-group/types';
export * from './components/snake-switch/types';
export * from './components/snake-slider/types';
export * from './components/snake-cms/types';
export * from './components/snake-config-provider/types';
export * from './components/snake-commodity-search/types';
export * from './components/snake-coupon/types';
export * from './components/snake-custom-module/types';
export * from './components/snake-filter-sorts/types';
export * from './components/snake-follow/types';
export * from './components/snake-goods-list/types';
export * from './components/snake-graphic-navigation/types';
export * from './components/snake-images/types';
export * from './components/snake-jump-applet/types';
export * from './components/snake-list-switching/types';
export * from './components/snake-magic-cube/types';
export * from './components/snake-modal/types';
export * from './components/snake-toast/types';
export * from './components/snake-notice/types';
export * from './components/snake-page-popup/types';
export * from './components/snake-picture-ads/types';
export * from './components/snake-cms-rich-text/types';
export * from './components/snake-rich-text/types';
export * from './components/snake-floating-bubble/types';
export * from './components/snake-videos/types';
export * from './components/snake-tag/types';
export * from './components/snake-action-sheet/types';
export * from './components/snake-steps/types';
export * from './components/snake-step/types';
export * from './components/snake-collapse/types';
export * from './components/snake-collapse-item/types';
export * from './components/snake-grid/types';
export * from './components/snake-grid-item/types';
export * from './components/snake-swipe-action/types';
export * from './libs';
export * from './locale';
