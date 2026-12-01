import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
const root = new URL('../src/uni_modules/snake-ui/', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');

// 旧运行时标识模式（拼串书写，避免源码出现第三方库名）。
const legacyRuntimePattern = new RegExp(`uni\\.\\$u|${['u', 'view'].join('')}-pro|<u-`);

test('feedback components expose complete states and interactions', async () => {
    const [empty, loadmore, loadmoreSource, notice] = await Promise.all([
        read('components/snake-empty/types.ts'),
        read('components/snake-loadmore/types.ts'),
        read('components/snake-loadmore/snake-loadmore.vue'),
        read('components/snake-notice-bar/types.ts')
    ]);
    for (const name of ['mode', 'iconSize', 'fontSize', 'marginTop']) assert.match(empty, new RegExp(`${name}\\?`));
    for (const name of ['iconType', 'isDot', 'height', 'loadmore']) assert.match(loadmore, new RegExp(name));
    assert.equal((loadmoreSource.match(/<SnakeLine/g) || []).length, 2);
    assert.match(loadmoreSource, /<Loading[\s\S]*:size="iconSize"/);
    assert.match(loadmoreSource, /iconSize: 17/);
    assert.match(loadmoreSource, /height: props\.height === 'auto' \? 'auto' : addUnit\(props\.height\)/);
    for (const name of ['autoplay', 'moreIcon', 'closeIcon', 'playState', 'isCircular'])
        assert.match(notice, new RegExp(`${name}\\?`));
});

test('notice bar keeps legacy playback semantics with Snake visibility controls', async () => {
    const [types, source] = await Promise.all([
        read('components/snake-notice-bar/types.ts'),
        read('components/snake-notice-bar/snake-notice-bar.vue')
    ]);
    for (const marker of ['modelValue', "'update:modelValue'", "'update:show'", 'end', 'reset']) {
        assert.match(types, new RegExp(marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    }
    assert.match(source, /uni\.createSelectorQuery\(\)\.in\(instance\?\.proxy as any\)/);
    assert.match(source, /onPageHide/);
    assert.match(source, /onPageShow/);
    assert.match(source, /@animationend="marqueeEnd"/);
    assert.match(source, /name="volume"/);
    assert.match(source, /snake-notice-bar__marquee-primary">\{\{ marqueeText \}\}<\/view>/);
    assert.match(
        source,
        /const canScroll = computed\(\(\) => marqueeWidth\.value > 0 && contentWidth\.value > marqueeWidth\.value\)/
    );
    assert.match(
        source,
        /const hasMarqueeDimensions = computed\(\(\) => marqueeWidth\.value > 0 && contentWidth\.value > 0\)/
    );
    assert.match(source, /query\.select\('\.snake-notice-bar__marquee-measure'\)\.boundingClientRect\(\)/);
    assert.match(source, /contentWidth\.value = Number\(measureText\?\.width\) \|\| Number\(content\?\.width\) \|\| 0/);
    assert.match(source, /volumeSize: 17/);
    assert.match(
        source,
        /paddingLeft: !props\.isCircular && canScroll\.value \? `\$\{marqueeWidth\.value\}px` : undefined/
    );
    assert.match(source, /'is-playing': playing && \(isCircular \? hasMarqueeDimensions : canScroll\)/);
    assert.match(source, /transform: translateX\(var\(--snake-notice-marquee-width\)\)/);
    assert.match(source, /transform: translateX\(calc\(-1 \* var\(--snake-notice-content-width\)\)\)/);
    assert.doesNotMatch(source, /snake-notice-bar__marquee-copy/);
    assert.match(source, /defineExpose\(\{ reset \}\)/);
});

test('tabs and swiper expose navigation and indicator contracts', async () => {
    const [tabs, tabsSource, swiper] = await Promise.all([
        read('components/snake-tabs/types.ts'),
        read('components/snake-tabs/snake-tabs.vue'),
        read('components/snake-swiper/types.ts')
    ]);
    for (const name of ['barWidth', 'barHeight', 'gutter', 'isDot', 'showBar', 'itemWidth'])
        assert.match(tabs, new RegExp(`${name}\\?`));
    assert.match(tabs, /hidden\?/);
    // disabled 只存在于 TabItem 字段与事件，不是组件级 prop
    assert.match(tabs, /disabled\?: boolean/);
    assert.match(tabsSource, /height:\s*40,[\s\S]*fontSize:\s*15/);
    assert.match(tabsSource, /barWidth:\s*20,[\s\S]*barHeight:\s*3,[\s\S]*gutter:\s*15/);
    assert.match(tabsSource, /createSelectorQuery\(\)\.in\(instance\?\.proxy/);
    assert.match(tabsSource, /const scrollLeft = ref\(0\)/);
    assert.match(tabsSource, /offsetLeft - \(componentWidth\.value - tabWidth\) \/ 2/);
    // 滑块定位：默认按标签中心摆固定宽度，barMatchItem 时改为贴合标签宽度
    assert.match(tabsSource, /\(tabWidth - nextBarWidth\) \/ 2/);
    assert.match(
        tabsSource,
        /props\.barMatchItem \? Math\.max\(tabWidth - barInset \* 2, 0\) : unitToPx\(props\.barWidth\)/
    );
    // 滑块位置每次切换现场测量（宽度累加、与滚动偏移解耦），不再缓存一次性 rect
    assert.doesNotMatch(tabsSource, /tabQueryInfo/);
    // scroll-left 同值不触发滚动，需扰动让回切标签回中
    assert.match(tabsSource, /Math\.random\(\) \/ 10000/);
    // 禁用项拦截与 click 事件
    assert.match(tabsSource, /props\.list\[index\]\?\.disabled/);
    assert.match(tabs, /click: \[index: number\]/);
    assert.match(tabs, /disabled: \[index: number\]/);
    assert.match(tabsSource, /defineExpose\(\{ init, clickTab, scrollByIndex \}\)/);
    assert.doesNotMatch(tabsSource, /scroll-into-view/);
    assert.match(tabsSource, /'snake-tabs__scroll-flex': !isScroll/);
    assert.equal((tabsSource.match(/class="snake-tabs__bar"/g) || []).length, 1);
    const listSwitching = await read('components/snake-list-switching/snake-list-switching.vue');
    assert.match(listSwitching, /changeTabs\(index\)\s*{\s*this\.active1 = index/);
    for (const name of ['indicatorPos', 'effect3d', 'animationfinish', 'titleStyle'])
        assert.match(swiper, new RegExp(name));
});

test('countdown clears timers on unmount and exposes explicit destroy', async () => {
    const [source, types] = await Promise.all([
        read('components/snake-count-down/snake-count-down.vue'),
        read('components/snake-count-down/types.ts')
    ]);
    assert.match(source, /onBeforeUnmount\(clearTimer\)/);
    assert.match(source, /function destroy\(\)[\s\S]*?clearTimer\(\)/);
    assert.match(source, /defineExpose<CountDownExpose>\(\{[\s\S]*?destroy/);
    assert.match(types, /destroy:\s*\(\) => void/);
});

test('countdown counts against wall clock and supports pause, resume and reset', async () => {
    const [source, types] = await Promise.all([
        read('components/snake-count-down/snake-count-down.vue'),
        read('components/snake-count-down/types.ts')
    ]);
    // 记结束时刻再用当前时间反推剩余量：定时器被节流后下一轮自动追平，不会越走越慢
    assert.match(source, /endAt = Date\.now\(\) \+ remaining/);
    assert.match(source, /const remaining = endAt - Date\.now\(\)/);
    assert.doesNotMatch(source, /seconds\.value--/);
    // timestamp 变化不替 autoplay=false 的调用方起表
    assert.match(source, /if \(wasRunning \|\| props\.autoplay\) start\(\)/);
    // 隐藏的单位折算给下一级，只留分秒也不会丢掉小时数
    assert.match(source, /const dayNum = props\.showDays \? Math\.floor\(rest \/ 86400\) : 0/);
    assert.match(source, /const hourNum = props\.showHours \? Math\.floor\(rest \/ 3600\) : 0/);
    assert.match(source, /const minuteNum = props\.showMinutes \? Math\.floor\(rest \/ 60\) : 0/);
    // 数字块用 min-width：时分进位到三位时能撑开；等宽数字避免每秒抖动
    assert.match(source, /style\.minWidth = uni\.\$snake\.addUnit\(props\.height\)/);
    assert.doesNotMatch(source, /style\.width = /);
    assert.match(source, /font-variant-numeric: tabular-nums/);
    // 起表前先清一遍：重复 setInterval 只会有句柄被清掉，等于漏一个定时器
    assert.match(source, /if \(running\) return;[\s\S]{0,160}?clearTimer\(\);/);
    // 句柄用 !== null 判断，运行时返回 0 也不会漏清
    assert.match(source, /if \(timer !== null\)/);
    // 暂停保留剩余时间，重设按 autoplay 决定是否重新起表
    assert.match(source, /function pause\(\)[\s\S]*?remainMs = Math\.max\(0, endAt - Date\.now\(\)\)/);
    assert.match(source, /function reset\(\)[\s\S]*?if \(props\.autoplay\) start\(\)/);
    assert.match(source, /defineExpose<CountDownExpose>\(\{[\s\S]*?pause[\s\S]*?reset[\s\S]*?destroy/);
    assert.match(types, /pause:\s*\(\) => void/);
    assert.match(types, /reset:\s*\(\) => void/);
});

test('link renders its text prop directly on Toutiao mini program', async () => {
    const source = await read('components/snake-link/snake-link.vue');
    assert.match(source, /#ifdef MP-TOUTIAO[\s\S]*?\{\{ text \}\}[\s\S]*?#endif/);
    assert.match(source, /#ifndef MP-TOUTIAO[\s\S]*?<slot>\{\{ text \}\}<\/slot>[\s\S]*?#endif/);
});

test('swiper follows legacy list reset, indicator and 3D interaction rules', async () => {
    const swiper = await read('components/snake-swiper/snake-swiper.vue');
    assert.match(swiper, /\(length, previousLength\) => \{[\s\S]*if \(length !== previousLength\) active\.value = 0/);
    assert.match(swiper, /:current="currentIndex"/);
    assert.match(swiper, /:key="index"/);
    assert.match(swiper, /scaleY\(0\.9\)/);
    assert.match(swiper, /@click\.stop\.prevent="emit\('click', index\)"/);
});

test('tabs follow legacy interaction scope while subsection keeps keyboard navigation', async () => {
    const [tabs, subsection] = await Promise.all([
        read('components/snake-tabs/snake-tabs.vue'),
        read('components/snake-subsection/snake-subsection.vue')
    ]);
    for (const marker of ['role="tablist"', 'role="tab"', 'aria-selected', '@keydown.left', '@keydown.right'])
        assert.doesNotMatch(tabs, new RegExp(marker.replace('.', '\\.')));
    // 分段控件是"从互斥集合里选一个"，按 radiogroup 播报，不是页签
    for (const marker of [/role="radiogroup"/, /role="radio"\s/, /aria-checked/, /@keydown\.left/, /@keydown\.right/])
        assert.match(subsection, marker);
});

test('tabs keep labels on one line', async () => {
    const tabs = await read('components/snake-tabs/snake-tabs.vue');
    assert.match(tabs, /\.snake-tabs__item \{[\s\S]*white-space: nowrap;/);
    assert.match(tabs, /\.snake-tabs__scroll-box \{[^}]*white-space: nowrap;/);
});

test('drop menu performs real measurement and both index list modes handle touch navigation', async () => {
    const [menu, item, list, panel] = await Promise.all([
        read('components/snake-drop-menu/snake-drop-menu.vue'),
        read('components/snake-drop-menu-item/types.ts'),
        read('components/snake-index-list/snake-index-list.vue'),
        read('components/snake-index-list-panel/snake-index-list-panel.vue')
    ]);
    assert.match(menu, /createSelectorQuery/);
    assert.match(menu, /boundingClientRect/);
    // 层级只下发给遮罩：根节点若带 z-index 会自成层叠上下文，遮罩被封顶在同一档，
    // 同屏堆叠时被 DOM 更靠后的兄弟菜单栏压住，看上去「盖不住」
    assert.match(menu, /:z-index="props\.zIndex"/);
    assert.doesNotMatch(menu, /zIndex: props\.zIndex/);
    for (const name of ['modelValue', 'options', 'disabled']) assert.match(item, new RegExp(`${name}\\?`));
    for (const source of [list, panel]) {
        assert.match(source, /@touchstart\.stop\.prevent="touchSelect"/);
        assert.match(source, /scrollTo/);
        assert.match(source, /emit\('select'/);
    }
    assert.match(list, /uni\.pageScrollTo/);
    assert.doesNotMatch(list, /<scroll-view/);
    assert.match(panel, /<scroll-view/);
    assert.doesNotMatch(panel, /uni\.pageScrollTo/);
});

test('second parity batch remains independent from the legacy runtime', async () => {
    const names = [
        'empty',
        'loadmore',
        'notice-bar',
        'tabs',
        'swiper',
        'drop-menu',
        'drop-menu-item',
        'index-list',
        'index-list-panel',
        'index-anchor'
    ];
    const source = (await Promise.all(names.map(name => read(`components/snake-${name}/snake-${name}.vue`)))).join(
        '\n'
    );
    assert.doesNotMatch(source, legacyRuntimePattern);
});

test('commerce actions expose keyboard semantics and clean transient timers', async () => {
    const [activities, filters, goods] = await Promise.all([
        read('components/snake-activity-list/snake-activity-list.vue'),
        read('components/snake-filter-sorts/snake-filter-sorts.vue'),
        read('components/snake-goods-list/snake-goods-list.vue')
    ]);
    assert.match(activities, /role="tablist"/);
    assert.match(activities, /@keydown\.left/);
    assert.match(activities, /beforeUnmount\(\)/);
    assert.match(activities, /clearTimeout\(this\.clickTimer\)/);
    for (const source of [filters, goods]) {
        assert.match(source, /tabindex/);
        assert.match(source, /@keydown\.enter/);
        assert.match(source, /@keydown\.space/);
    }
    assert.match(goods, /<snake-image\s+:src="imageFilter\(item\)"/);
    assert.match(goods, /mode="aspectFill"/);
    assert.match(goods, /height="100%"/);
    assert.match(goods, /\slazy-load\s/);
    assert.doesNotMatch(goods, /\slazy\s/);
});

test('commerce price sort uses legacy triangles while filter uses bundled directional icons', async () => {
    const [sort, dropMenu] = await Promise.all([
        read('components/snake-button-sort/snake-button-sort.vue'),
        read('components/snake-drop-menu/snake-drop-menu.vue')
    ]);
    assert.match(sort, /class="snake-sort__arrow-up"/);
    assert.match(sort, /class="snake-sort__arrow-down"/);
    assert.match(sort, /border-bottom-color: var\(--snake-color-text-muted, #888891\)/);
    assert.match(sort, /border-top-color: var\(--snake-color-text-muted, #888891\)/);
    assert.doesNotMatch(sort, /<snake-icon/);
    // 标题栏由 DropMenu 渲染：箭头用图标库 arrow-down，展开时旋转 180°
    assert.match(dropMenu, /menuIcon: 'arrow-down'/);
    assert.match(dropMenu, /snake-drop-menu__arrow--open/);
    assert.match(dropMenu, /transform: rotate\(180deg\)/);
});

test('auction actions and active activity retain the legacy blue accent', async () => {
    const [activities, goods] = await Promise.all([
        read('components/snake-activity-list/snake-activity-list.vue'),
        read('components/snake-goods-list/snake-goods-list.vue')
    ]);
    assert.match(goods, /style\.backgroundColor = '#2d57e7'/);
    assert.match(goods, /\.auction__btn[\s\S]*color: #2d57e7;[\s\S]*border: 1px solid #2d57e7;/);
    assert.match(activities, /activity-list__item--active[\s\S]*border: 2px solid #2d57e7;/);
});

test('commerce filter panel gives percentage-height content a definite containing height', async () => {
    const [filters, filterPage, filterTypes, cms] = await Promise.all([
        read('components/snake-filter-sorts/snake-filter-sorts.vue'),
        read('components/snake-filter-sorts/filter-page.vue'),
        read('components/snake-filter-sorts/types.ts'),
        read('components/snake-cms/snake-cms.vue')
    ]);
    assert.match(filters, /<snake-drop-menu-item[\s\S]*custom-style="height: 70vh"/);
    assert.match(filterPage, /<snake-index-list-panel/);
    assert.match(filterPage, /class="filter-page__brand-panel"/);
    assert.match(filterPage, /:customStyle="\{ flex: 1, minHeight: 0, height: 'auto' \}"/);
    assert.match(filterPage, /\.list-box \{[\s\S]*height: 100%;[\s\S]*min-height: 0;/);
    assert.match(filterPage, /\.filter-page__brand-panel \{[\s\S]*height: 100%;[\s\S]*min-height: 0;/);
    assert.match(filterPage, /uIndexListRef\?\.update\?\.\(\)/);
    assert.doesNotMatch(filterPage, /:scrollTop="scrollTop"/);
    assert.doesNotMatch(filters, /scrollTop:\s*0/);
    assert.doesNotMatch(filterTypes, /scrollTop\?: number/);
    assert.doesNotMatch(cms, /<snake-filter-sorts[^>]*:scroll-top=/);
    assert.match(filterPage, /:index="indexList\[index\]"/);
});

test('CMS sticky keeps legacy enable semantics and explicit navigation offset', async () => {
    const [cms, sticky] = await Promise.all([
        read('components/snake-cms/snake-cms.vue'),
        read('components/snake-sticky/snake-sticky.vue')
    ]);
    assert.match(cms, /:disabled="resolveStickyDisabled\(item\.setStyle\.stickyDisabled\)"/);
    assert.match(cms, /function resolveStickyDisabled/);
    assert.match(cms, /:custom-nav-height="stickyCustomNavHeight"/);
    assert.match(sticky, /offsetTopPx[\s\S]*?return number;/);
    assert.match(sticky, /unitNumber\(props\.customNavHeight\)/);
    // 观察根顶边取「吸顶线 + 自身高度」：可见比例在吸顶线处归零，阈值 0 与判定配套，
    // 吸顶与解除同点触发；根顶边只取吸顶线时，高吸顶块比例永远到不了 1。
    assert.match(sticky, /const offset = fixedTop\.value \+ height\.value;/);
    assert.match(sticky, /thresholds: \[0\]/);
    assert.match(sticky, /relativeToViewport\(\{ top: -offset \}\)/);
    // 判定线分两套坐标：观察回调是原生视口坐标（H5 含内置导航栏），getRect 是内容坐标
    // （uni-app H5 已扣掉 --window-top）。混用会让 H5 吸顶整体偏 44px：页面停在顶部就被判成吸顶。
    assert.match(
        sticky,
        /const contentTop = computed\(\(\) => offsetTopPx\(props\.offsetTop\) \+ unitNumber\(props\.customNavHeight\)\)/
    );
    assert.match(
        sticky,
        /const fixedTop = computed\(\(\) => contentTop\.value \+ \(hasCustomNavHeight\.value \? 0 : navCompensation\.value\)\)/
    );
    assert.match(sticky, /setFixed\(Number\(rect\.top\) < fixedTop\.value\)/);
    assert.match(sticky, /setFixed\(Number\(rect\.top\) < contentTop\.value\)/);
    // 严格小于：正好压在吸顶线上不算吸顶，页面静止时不进入 fixed。
    assert.doesNotMatch(sticky, /Number\(rect\.top\) <=/);
    // 测量必须两份几何都有效才采纳，且直接覆盖：用「测不到就保留旧值」会把首帧坏几何钉死。
    assert.match(sticky, /if \(nextHeight <= 0 \|\| nextWidth <= 0\) return false;/);
    assert.doesNotMatch(sticky, /\) \|\| width\.value/);
    assert.doesNotMatch(sticky, /\) \|\| height\.value/);
    // 视口尺寸变化会让 fixed 快照的 left/width 过期，必须有重测入口。
    assert.match(sticky, /uni\.onWindowResize\(handleViewportResize\)/);
    assert.match(sticky, /uni\.offWindowResize\(handleViewportResize\)/);
    // 组件里注册页面滚动钩子不会被 uni-app 调用，吸顶不能依赖 onPageScroll。
    assert.doesNotMatch(sticky, /onPageScroll/);
});

test('lazy goods images accept host-provided loading and error artwork through request states', async () => {
    const [image, goods] = await Promise.all([
        read('components/snake-image/snake-image.vue'),
        read('components/snake-goods-list/snake-goods-list.vue')
    ]);
    assert.match(image, /:src="loadingImg"/);
    assert.match(image, /:src="errorImg"/);
    assert.match(goods, /:loading-img="assets\.goodsLoading \|\| ''"/);
    assert.match(goods, /:error-img="assets\.goodsError \|\| ''"/);
    assert.match(goods, /<snake-image[\s\S]*\slazy/);
});
