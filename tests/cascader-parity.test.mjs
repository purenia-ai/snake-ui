import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../src/uni_modules/snake-ui/', import.meta.url);
const workspaceRoot = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const readWorkspace = path => readFile(new URL(path, workspaceRoot), 'utf8');

const source = () => read('components/snake-cascader/snake-cascader.vue');
const types = () => read('components/snake-cascader/types.ts');

test('snake-cascader owns a runtime props contract covering keys, lazy load and strict mode', async () => {
    const typeContract = await types();
    const component = await source();

    assert.match(typeContract, /export const cascaderProps =/);
    assert.match(typeContract, /export type CascaderProps = ExtractPropTypes<typeof cascaderProps>/);
    assert.match(typeContract, /export type CascaderValue = CascaderOptionValue \| CascaderOptionValue\[\]/);
    assert.match(typeContract, /export type CascaderLazyLoad =/);
    assert.match(typeContract, /export interface CascaderExpose/);
    assert.match(component, /defineProps\(cascaderProps\)/);
    assert.doesNotMatch(component, /withDefaults\(defineProps/);

    // 开合走 v-model:visible，选中值走 v-model
    assert.match(typeContract, /visible: \{ type: Boolean, default: false \}/);
    assert.match(component, /get: \(\) => props\.visible/);
    assert.match(component, /emit\('update:visible', val\)/);

    // 字段名可配置，避免业务侧先转换数据
    for (const key of ['valueKey', 'textKey', 'childrenKey', 'tipKey', 'isLeafKey']) {
        assert.match(typeContract, new RegExp(`${key}: \\{ type: String, default: '[a-zA-Z]+' \\}`));
    }
    assert.match(typeContract, /checkStrictly: \{ type: Boolean, default: false \}/);
    assert.match(typeContract, /lazyLoad: \{ type: Function as PropType<CascaderLazyLoad>/);
});

test('snake-cascader keeps the static and lazy commit shapes apart', async () => {
    const component = await source();

    // 静态模式发叶子值，异步模式发整条路径
    assert.match(component, /props\.lazyLoad[\s\S]{0,60}\?\s*selectedValues\.value\.slice\(\)/);
    assert.match(component, /emit\('update:modelValue', value\)/);

    // 异步缓存：命中直接展开，未命中才请求，返回空数组当叶子
    assert.match(component, /const cached = getCachedChildren\(optionValue\(item\)\)/);
    assert.match(component, /attachChildrenToTree\(optionValue\(item\), children\)/);
    assert.match(component, /if \(!children\.length\) \{/);

    // 任意级可选：再点已选项取消选中，且必须走确认按钮
    assert.match(component, /props\.checkStrictly\s*&&\s*currentTab\.selectedOption/);
    assert.match(component, /function handleStrictConfirm\(\) \{/);

    // 拦截器只有显式放行才提交，并触发 FormItem 校验
    assert.match(
        component,
        /allowed = \(await hook\(draftValue\.value, selectedOptions\.value\.slice\(\)\)\) === true/
    );
    assert.match(component, /if \(!allowed\) return;/);
    assert.match(component, /void formItem\?\.notify\('change'\)/);
});

test('snake-cascader renders in snake-action-sheet with a snake-tabs column header', async () => {
    const component = await source();

    // 弹层复用 action-sheet：标题栏、#close 与生命周期都由它提供，级联不再自带 header
    assert.match(component, /<snake-action-sheet/);
    assert.doesNotMatch(component, /<snake-popup/);
    assert.match(component, /:show-close="checkStrictly"/);
    assert.match(component, /:show-cancel="false"/);
    assert.match(component, /#close/);
    assert.match(component, /@after-enter="onOpened"/);
    assert.match(component, /@after-leave="handleAfterLeave"/);
    assert.match(component, /:root-portal="rootPortal"/);
    assert.match(component, /:custom-style="sheetStyle"/);
    // 列头复用 snake-tabs：v-model:current 双向、等宽滑块贴住当前列文案
    assert.match(component, /<snake-tabs/);
    assert.match(component, /v-model:current="activeTab"/);
    assert.match(component, /:list="tabItems"/);
    assert.match(component, /bar-match-item/);
    assert.match(component, /const tabItems = computed\(\(\) => tabs\.value\.map/);
    assert.match(component, /scroll-y/);
    assert.match(component, /role="option"/);
    assert.match(component, /:aria-selected="isSelected\(item\) \? 'true' : 'false'"/);
    assert.match(component, /@see \/components\/cascader/);

    // 尺寸一律走 375 稿 px，不写 rpx 字面量；样式里不用小程序不支持的伪类选择器
    // （只查 style 块：模板里的 :active-color 这类属性绑定不算）
    assert.doesNotMatch(component, /\d+rpx/);
    const styles = [...component.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(match => match[1]).join('\n');
    assert.doesNotMatch(styles, /:active|:last-child|:first-child|:not\(/);
});

test('snake-cascader ships locale copy, registry entries and documentation', async () => {
    const zh = await read('locale/lang/zh-CN.ts');
    const en = await read('locale/lang/en-US.ts');
    for (const messages of [zh, en]) {
        assert.match(messages, /cascader: \{/);
        assert.match(messages, /confirmText: /);
        assert.match(messages, /select: /);
        assert.match(messages, /emptyText: /);
    }

    const packageEntry = await read('index.ts');
    assert.match(packageEntry, /export \* from '\.\/components\/snake-cascader\/types'/);

    const declarationEntry = await read('types/components.d.ts');
    assert.match(declarationEntry, /export \* from '\.\.\/components\/snake-cascader\/types'/);
    assert.match(declarationEntry, /export const SnakeCascader: Component<CascaderProps, CascaderEmits>/);

    const docs = await readWorkspace('docs/components/cascader.md');
    assert.match(docs, /^# Cascader 级联选择器$/m);
    assert.match(docs, /^preview: \/pages\/componentsA\/cascader\/index$/m);
    assert.match(docs, /^## 平台兼容性$/m);
    assert.match(docs, /^\| H5\s*\| App\s*\| 微信小程序\s*\| 支付宝小程序\s*\|$/m);
    assert.match(docs, /^## 基础用法$/m);
    assert.match(docs, /^## API$/m);
    assert.match(docs, /^### Props$/m);
    assert.match(docs, /^### Events$/m);
    assert.match(docs, /^## 主题变量$/m);
    assert.match(docs, /\|\s*参数\s*\|\s*说明\s*\|\s*类型\s*\|\s*默认值\s*\|/);
    assert.doesNotMatch(docs, /源码：/);

    const registry = await readWorkspace('docs/.vitepress/component-groups.ts');
    assert.match(registry, /link: '\/components\/cascader'/);
    const llms = await readWorkspace('llms.txt');
    assert.match(llms, /docs\/components\/cascader\.md/);
});

test('snake-cascader demo page is registered and previewable', async () => {
    const page = await readWorkspace('src/pages/componentsA/cascader/index.vue');
    assert.match(page, /<DemoPage/);
    assert.match(page, /<DemoSection variant="preview"/);
    assert.match(page, /<DemoSection variant="controls"/);
    assert.match(page, /<DemoControlPanel/);
    assert.match(page, /<snake-cascader/);
    assert.doesNotMatch(page, /DemoRenderer/);

    const pages = await readWorkspace('src/pages.json');
    assert.match(pages, /"path":\s*"cascader\/index"/);

    const config = await readWorkspace('src/pages/example/components.config.ts');
    assert.match(config, /item\(\s*'\/pages\/componentsA\/cascader\/index'/);

    const docs = await readWorkspace('docs/components/cascader.md');
    const preview = docs.match(/^preview:\s*\/?([^\r\n]+)/m)?.[1];
    assert.equal(preview, 'pages/componentsA/cascader/index');
    await access(new URL('src/pages/componentsA/cascader/index.vue', workspaceRoot));
});
