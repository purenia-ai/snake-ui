import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');

test('loadmore exposes a retryable failure state', async () => {
    const [types, source] = await Promise.all([
        read('src/uni_modules/snake-ui/components/snake-loadmore/types.ts'),
        read('src/uni_modules/snake-ui/components/snake-loadmore/snake-loadmore.vue')
    ]);

    assert.match(types, /export type LoadmoreStatus = 'loadmore' \| 'loading' \| 'nomore' \| 'error';/);
    assert.match(types, /export type LoadmoreIconType = 'circle' \| 'flower' \| 'spinner' \| 'dots' \| 'wave';/);
    for (const name of ['errorText', 'retryText', 'iconSize', 'retryColor', 'line', 'lineLength']) {
        assert.match(types, new RegExp(`${name}\\?`), `${name}: declared`);
    }
    assert.match(types, /retry\?: string;/, 'loadText.retry: declared');
    assert.match(types, /retry: \[\];/, 'retry event: declared');

    // 点击分派：待加载派发 loadmore，失败派发 retry，click 始终带当前状态。
    assert.match(source, /emit\('click', props\.status\)/);
    assert.match(source, /if \(props\.status === 'loadmore'\) emit\('loadmore'\);/);
    assert.match(source, /else if \(props\.status === 'error'\) emit\('retry'\);/);

    // 只有待加载与失败可点，其余状态不给可交互暗示。
    assert.match(
        source,
        /const clickable = computed\(\(\) => props\.status === 'loadmore' \|\| props\.status === 'error'\)/
    );
    assert.match(source, /:hover-class="clickable \? 'snake-loadmore--hover' : 'none'"/);
});

test('loadmore maps every icon type to a real loading animation', async () => {
    const source = await read('src/uni_modules/snake-ui/components/snake-loadmore/snake-loadmore.vue');

    assert.match(source, /if \(props\.iconType === 'circle'\) return 'circular';/);
    assert.match(source, /if \(props\.iconType === 'dots'\) return 'dots';/);
    assert.match(source, /if \(props\.iconType === 'wave'\) return 'wave';/);
    // flower 与 spinner 共用 12 瓣点阵，作为兜底分支保留。
    assert.match(source, /return 'spinner';/);
});

test('loadmore keeps dividers optional and slots overridable', async () => {
    const source = await read('src/uni_modules/snake-ui/components/snake-loadmore/snake-loadmore.vue');

    assert.equal((source.match(/<SnakeLine v-if="line"/g) || []).length, 2, 'dividers follow the line prop');
    // 两侧线是短横：长度由 lineLength 决定，不能被 flex 拉满整行。
    assert.equal(
        (source.match(/:length="addUnit\(lineLength\)"/g) || []).length,
        2,
        'dividers follow the lineLength prop'
    );
    assert.match(source, /lineLength: 24/);
    assert.match(source, /flex: 0 1 auto;/);
    for (const slot of ['name="loading"', 'name="error"']) {
        assert.ok(source.includes(slot), `${slot}: declared`);
    }
    assert.match(source, /<slot v-else>/, 'default slot: declared');
});

test('loadmore failure copy comes from the shared locale', async () => {
    const [zh, en, source] = await Promise.all([
        read('src/uni_modules/snake-ui/locale/lang/zh-CN.ts'),
        read('src/uni_modules/snake-ui/locale/lang/en-US.ts'),
        read('src/uni_modules/snake-ui/components/snake-loadmore/snake-loadmore.vue')
    ]);

    assert.match(zh, /loadmore: \{ loadFailed: '加载失败' \}/);
    assert.match(en, /loadmore: \{ loadFailed: 'Load failed' \}/);
    assert.match(source, /translate\('loadmore\.loadFailed'\)/);
});

test('loadmore docs and demo cover the retry path', async () => {
    const [docs, demo] = await Promise.all([
        read('docs/components/loadmore.md'),
        read('src/pages/componentsA/loadmore/index.vue')
    ]);

    for (const marker of ['`error`（加载失败）', '`retry`', '### Slots', '`errorText`', '`retryText`', '`iconSize`']) {
        assert.ok(docs.includes(marker), `docs: ${marker}`);
    }
    assert.match(docs, /@retry="fetchPage"/, 'docs: retry wiring example');

    assert.match(demo, /demo-loadmore-showcase/, 'demo: showcase wrapper');
    assert.match(demo, /@loadmore="loadNext"/, 'demo: loadmore wiring');
    assert.match(demo, /@retry="loadNext"/, 'demo: retry wiring');
    assert.match(demo, /const TOTAL_PAGES = 3;/, 'demo: paginated simulation');
    assert.match(demo, /status="error"/, 'demo: failure state shown');
});
