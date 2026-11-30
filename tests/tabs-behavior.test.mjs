import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../src/uni_modules/snake-ui/', import.meta.url);
const workspaceRoot = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const readWorkspace = path => readFile(new URL(path, workspaceRoot), 'utf8');

const source = () => read('components/snake-tabs/snake-tabs.vue');
const types = () => read('components/snake-tabs/types.ts');

test('snake-tabs exposes v-model:current and keeps the controlled index under the parent', async () => {
    const typeContract = await types();
    const component = await source();

    assert.match(typeContract, /'update:current': \[index: number \| string\];/);
    assert.match(component, /emit\('update:current', index\)/);

    // 受控检测：父级绑了 current 就把激活项交给父级，列表变化只做越界收敛，不再强制回 0
    assert.match(
        component,
        /const isControlled = computed\(\(\) => Boolean\(instance\?\.vnode\?\.props && 'current' in instance\.vnode\.props\)\)/
    );
    assert.match(component, /currentIndex\.value = isControlled\.value/);
    assert.match(component, /Math\.min\(Number\(currentIndex\.value\) \|\| 0, Math\.max\(nextList\.length - 1, 0\)\)/);
    // 非受控用法保持旧行为
    assert.match(component, /: 0;/);
});

test('snake-tabs can size the slider to the active tab', async () => {
    const typeContract = await types();
    const component = await source();

    assert.match(typeContract, /barMatchItem\?: boolean;/);
    assert.match(typeContract, /barInset\?: UnitValue;/);
    assert.match(component, /barMatchItem: false/);
    assert.match(component, /barInset: 0/);

    // 等宽模式用实测标签宽度减内缩；否则退回固定宽度
    assert.match(
        component,
        /const nextBarWidth = props\.barMatchItem \? Math\.max\(tabWidth - barInset \* 2, 0\) : unitToPx\(props\.barWidth\)/
    );
    assert.match(component, /scrollBarWidth\.value = nextBarWidth/);
    assert.match(component, /width: `\$\{scrollBarWidth\.value\}px`/);
    // 滑块几何随标签宽度、内缩量变化重算
    assert.match(component, /\(\) => \[props\.barMatchItem, props\.barWidth, props\.barInset, props\.barHeight\]/);
});

test('snake-tabs marks the active tab and remeasures on deep list edits', async () => {
    const component = await source();

    assert.match(component, /'snake-tabs__item--active': index === activeIndex/);
    // 激活索引在脚本侧统一成数值，模板不能直接 .value
    assert.match(component, /const activeIndex = computed\(\(\) => Number\(currentIndex\.value\)\)/);
    // 深层监听：原地改文案（切换语言）也要重新测量
    assert.match(component, /\{ deep: true \}/);
});

test('snake-tabs documents the new contract and demos it', async () => {
    const docs = await readWorkspace('docs/components/tabs.md');
    assert.match(docs, /^## 等宽滑块$/m);
    assert.match(docs, /\|\s*`barMatchItem`\s*\|/);
    assert.match(docs, /\|\s*`barInset`\s*\|/);
    assert.match(docs, /\|\s*`update:current`\s*\|/);
    assert.match(docs, /v-model:current/);

    const page = await readWorkspace('src/pages/componentsA/tabs/index.vue');
    assert.match(page, /v-model:current="current"/);
    assert.match(page, /:bar-match-item="Boolean\(state\.tabsMatchItem\)"/);
});
