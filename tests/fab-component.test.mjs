import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const component = 'src/uni_modules/snake-ui/components/snake-fab';

const positions = [
    'left-top',
    'right-top',
    'left-bottom',
    'right-bottom',
    'left-center',
    'right-center',
    'top-center',
    'bottom-center'
];

test('fab declares the full position and direction contract', async () => {
    const types = await read(`${component}/types.ts`);

    assert.match(types, /export type FabDirection = 'top' \| 'right' \| 'bottom' \| 'left';/);
    for (const position of positions) {
        assert.ok(types.includes(`'${position}'`), `position: ${position}`);
    }
    for (const name of ['type', 'position', 'direction', 'gap', 'size', 'zIndex', 'draggable', 'expandable']) {
        assert.match(types, new RegExp(`${name}\\?:`), `${name}: declared`);
    }
    assert.match(types, /'update:active': \[active: boolean\];/, 'update:active event: declared');
    assert.match(types, /export interface FabExpose/, 'FabExpose: declared');
});

test('fab positions every anchor from the live viewport instead of CSS offsets', async () => {
    const source = await read(`${component}/snake-fab.vue`);

    // 八个停靠位置由两张映射表覆盖，缺一个键 type-check 就会报错。
    assert.match(source, /const lefts: Record<FabPosition, number> = \{/);
    assert.match(source, /const tops: Record<FabPosition, number> = \{/);
    for (const position of positions) {
        assert.ok(source.split(`'${position}':`).length > 1, `anchor: ${position}`);
    }

    // 位置只在布局键变化时重排：拖动后父组件重渲染不会把按钮拽回原位。
    assert.match(source, /const layoutKey = computed/);
    assert.match(
        source,
        /watch\(layoutKey, \(\) => \{[\s\S]*?applyPosition\(props\.position\);[\s\S]*?if \(innerActive\.value\) innerDirection\.value = resolveDirection\(\);/
    );
    assert.match(source, /function setPosition[\s\S]*?clamp\(left, limit\.minLeft, limit\.maxLeft\)/);
    // size 变化后重新测量，否则右侧 / 底部的间距会按旧尺寸计算。
    assert.match(source, /watch\(\s*\(\) => props\.size,[\s\S]*?await measureTrigger\(\);/);
    assert.match(source, /const size = unitToPx\(props\.size\);[\s\S]*?box\.width = size;/);
});

test('fab drags with a threshold and snaps to the near edge', async () => {
    const source = await read(`${component}/snake-fab.vue`);

    assert.match(source, /const DRAG_THRESHOLD = 6;/);
    assert.match(
        source,
        /if \(!touchMoved && Math\.abs\(deltaX\) < DRAG_THRESHOLD && Math\.abs\(deltaY\) < DRAG_THRESHOLD\) return;/
    );
    // 吸附方向按按钮中心与视口中线的位置判断。
    assert.match(source, /const towardLeft = pos\.left \+ box\.width \/ 2 < viewport\.width \/ 2;/);
    assert.match(source, /\.snake-fab\.is-dragging\s*{[^}]*transition:\s*none/s);
    assert.match(source, /:class="\[customClass, \{ 'is-dragging': dragging/, 'dragging class: bound');
});

test('fab resolves taps in touchend and keeps the click path for mouse input', async () => {
    const source = await read(`${component}/snake-fab.vue`);

    // 可拖动时 touchmove 的 preventDefault 会吃掉合成点击，轻点统一在 touchend 判定。
    assert.match(source, /function handleTouchEnd\(\)[\s\S]*?handleTap\(\);/);
    assert.match(source, /if \(Date\.now\(\) - lastTouchAt < TAP_WINDOW\) return;/, 'synthetic click: ignored');
    assert.match(source, /const TAP_WINDOW = 400;/);
    // 手指在触发器上起手滚动页面时也会收到 touchend，位移过大不当作点击。
    assert.match(source, /if \(!moved\) \{[\s\S]*?handleTap\(\);/);
    assert.match(source, /@touchcancel="resetTouch"/);
    assert.match(source, /@touchmove\.stop\.prevent="handleTouchMove"/);
});

test('fab flips the menu direction only when the measured space is short', async () => {
    const source = await read(`${component}/snake-fab.vue`);

    assert.match(source, /uni\.createSelectorQuery\(\)/);
    assert.match(source, /function resolveDirection\(\): FabDirection \{/);
    // 量不到尺寸时保持配置方向，不至于因为测量失败把菜单甩到对侧。
    assert.match(source, /if \(!metrics\) return base;/);
    assert.match(source, /if \(space\[base\] >= need\[base\] \+ FLIP_TOLERANCE\) return base;/);
    assert.match(source, /return space\[opposite\[base\]\] > space\[base\] \? opposite\[base\] : base;/);
});

test('fab exposes controlled state, slots and instance methods', async () => {
    const [source, types] = await Promise.all([read(`${component}/snake-fab.vue`), read(`${component}/types.ts`)]);

    assert.match(source, /emit\('update:active', active\)/);
    assert.match(source, /defineExpose<FabExpose>\(\{ open, close, toggle \}\)/);
    assert.match(types, /'update:active': \[active: boolean\];/);
    assert.match(source, /<slot name="trigger" :active="innerActive" :disabled="disabled"/);
    assert.match(source, /<slot :active="innerActive" :disabled="disabled"/);
    assert.match(source, /watch\(\s*\(\) => props\.active/);
    // 必须排在四个方向规则之后，否则 scale(1) 会被方向的 scale(0.7) 覆盖。
    assert.ok(
        source.indexOf('.snake-fab__actions--open') > source.lastIndexOf('.snake-fab__actions--right'),
        'open rule must come after the direction rules'
    );
});

test('fab is registered in the package entry, catalog, routes and docs', async () => {
    const [entry, declarations, zIndexConfig, pages, catalog, docs, demo] = await Promise.all([
        read('src/uni_modules/snake-ui/index.ts'),
        read('src/uni_modules/snake-ui/types/components.d.ts'),
        read('src/uni_modules/snake-ui/libs/config/zIndex.ts'),
        read('src/pages.json'),
        read('src/pages/example/components.config.ts'),
        read('docs/components/fab.md'),
        read('src/pages/componentsA/fab/index.vue')
    ]);

    assert.match(entry, /export \* from '\.\/components\/snake-fab\/types';/);
    assert.match(declarations, /export \* from '\.\.\/components\/snake-fab\/types';/);
    assert.match(declarations, /SnakeFab: Component<FabProps, FabEmits>;/);
    assert.match(zIndexConfig, /fab: 999/);
    assert.match(pages, /"path": "fab\/index"/);
    assert.match(catalog, /'\/pages\/componentsA\/fab\/index'/);

    for (const marker of [
        '## 平台兼容性',
        '## 基础用法',
        '## API',
        '### Props',
        '### Events',
        '### Methods',
        '### Slots'
    ]) {
        assert.ok(docs.includes(marker), `docs: ${marker}`);
    }
    for (const marker of ['`position`', '`direction`', '`draggable`', '`expandable`', '`v-model:active`', '`open()`']) {
        assert.ok(docs.includes(marker), `docs: ${marker}`);
    }

    assert.match(demo, /<DemoControlPanel/);
    assert.match(demo, /:draggable="state\.fabDraggable"/);
    assert.match(demo, /:expandable="state\.fabExpandable"/);
    assert.match(demo, /fabRef\.value\?\.open\(\)/);
    assert.match(demo, /@click="handleFabClick"/);
});
