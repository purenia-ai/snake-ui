import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../src/uni_modules/snake-ui/', import.meta.url);
const workspaceRoot = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const readWorkspace = path => readFile(new URL(path, workspaceRoot), 'utf8');

const source = () => read('components/snake-action-sheet/snake-action-sheet.vue');
const types = () => read('components/snake-action-sheet/types.ts');

test('snake-action-sheet exposes grid panels without touching the action contract', async () => {
    const typeContract = await types();
    const component = await source();

    assert.match(typeContract, /export interface ActionSheetPanel/);
    assert.match(typeContract, /panels: \{/);
    assert.match(typeContract, /type: Array as PropType<ActionSheetPanel\[\] \| ActionSheetPanel\[\]\[\]>/);
    // 宫格用独立事件，select 的 (action, index) 签名保持不变
    assert.match(typeContract, /'panel-select': \[panel: ActionSheetPanel, rowIndex: number, columnIndex: number\]/);
    assert.match(typeContract, /select: \[action: ActionSheetAction, index: number\]/);

    assert.match(component, /const panelRows = computed<ActionSheetPanel\[\]\[\]>/);
    assert.match(component, /Array\.isArray\(panels\[0\]\)/);
    assert.match(component, /emit\('panel-select', panel, rowIndex, columnIndex\)/);
    assert.match(component, /if \(panel\.disabled\) return;/);
    assert.match(component, /v-for="\(row, rowIndex\) in panelRows"/);
});

test('snake-action-sheet adds a header close action with slots and portal passthrough', async () => {
    const typeContract = await types();
    const component = await source();

    assert.match(typeContract, /showClose: \{ type: Boolean, default: false \}/);
    assert.match(typeContract, /rootPortal: \{ type: Boolean, default: false \}/);
    assert.match(typeContract, /duration: \{ type: Number, default: undefined \}/);

    assert.match(component, /:root-portal="rootPortal"/);
    assert.match(component, /:duration="duration"/);
    assert.match(component, /<slot name="close">/);
    assert.match(component, /name="close"/);
    assert.match(component, /:aria-label="closeText"/);
    // 标题与说明也能被插槽替换
    assert.match(component, /<slot name="title">\{\{ title \}\}<\/slot>/);
    assert.match(component, /<slot name="description">\{\{ description \}\}<\/slot>/);
});

test('snake-action-sheet exposes a default slot so it can be used as a titled sheet', async () => {
    const component = await source();

    // 默认插槽包住 actions 与 panels：传了默认内容就整体替换动作区，级联靠这条把整块内容塞进来
    assert.match(component, /<slot>\s*<slot name="action"/);
    assert.match(component, /<\/slot>\s*<view v-if="showCancel" class="snake-action-sheet__gap" \/>/);
});

test('snake-action-sheet forwards popup lifecycle events as wot-compatible names', async () => {
    const typeContract = await types();
    const component = await source();

    for (const event of ['enter', 'after-enter', 'leave', 'after-leave']) {
        assert.match(typeContract, new RegExp(`'?${event}'?: \\[\\];`), `${event}: missing emit type`);
    }
    assert.match(component, /@enter="emit\('enter'\)"/);
    assert.match(component, /@leave="emit\('leave'\)"/);
    assert.match(component, /@opened="onOpened"/);
    assert.match(component, /emit\('after-enter'\)/);
    assert.match(component, /emit\('after-leave'\)/);
    // 原有 opened / close 语义保留
    assert.match(component, /emit\('opened'\)/);
    assert.match(component, /@close="emit\('close'\)"/);
});

test('snake-action-sheet gives pressable rows a pressed background', async () => {
    const component = await source();

    // 动作行、取消行、宫格格子都绑 hover-class，禁用/加载中的行不绑
    assert.match(
        component,
        /:hover-class="\s*action\.disabled \|\| action\.loading \? 'none' : 'snake-action-sheet__item--hover'/
    );
    assert.match(component, /hover-class="snake-action-sheet__item--hover"/);
    assert.match(component, /panel\.disabled \? 'none' : 'snake-action-sheet__grid-item--hover'/);
    // 按下态：动作行是浅灰底；宫格是图标块，铺灰底会变成横带，只用透明度
    assert.match(
        component,
        /\.snake-action-sheet__item--hover \{\s*background-color: var\(--snake-action-sheet-item-hover-bg/
    );
    assert.match(component, /\.snake-action-sheet__grid-item--hover \{\s*opacity: 0?\.\d+/);
    assert.doesNotMatch(component, /\.snake-action-sheet__grid-item--hover \{[^}]*background-color/);
});

test('snake-action-sheet documents and demos the new capabilities', async () => {
    const docs = await readWorkspace('docs/components/action-sheet.md');
    assert.match(docs, /^## 宫格面板$/m);
    assert.match(docs, /^## 标题右侧动作$/m);
    assert.match(docs, /\|\s*`panels`\s*\|/);
    assert.match(docs, /\|\s*`showClose`\s*\|/);
    assert.match(docs, /\|\s*`rootPortal`\s*\|/);
    assert.match(docs, /\|\s*`panel-select`\s*\|/);
    assert.match(docs, /\|\s*`close`\s*\|\s*替换标题右侧的关闭按钮/);

    const page = await readWorkspace('src/pages/componentsA/actionSheet/index.vue');
    assert.match(page, /:panels="sharePanels"/);
    assert.match(page, /@panel-select="onPanelSelect"/);
    assert.match(page, /show-close/);
});
