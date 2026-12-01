import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const component = 'src/uni_modules/snake-ui/components/snake-verification-code';

test('verification code exposes the countdown state and remaining seconds', async () => {
    const [types, source] = await Promise.all([
        read(`${component}/types.ts`),
        read(`${component}/snake-verification-code.vue`)
    ]);

    assert.match(types, /export interface VerificationCodeExpose/);
    assert.match(types, /start: \(\) => void;/);
    assert.match(types, /reset: \(\) => void;/);
    assert.match(types, /canGetCode: Ref<boolean>;/);
    assert.match(types, /remaining: Ref<number>;/);
    assert.match(source, /defineExpose<VerificationCodeExpose>\(\{ start, reset, canGetCode, remaining \}\)/);
    // 剩余秒数初值取配置值，非法秒数回落到 60
    assert.match(source, /const remaining = ref\(resolveSeconds\(props\.seconds\)\)/);
    assert.match(source, /return Number\.isFinite\(seconds\) && seconds > 0 \? seconds : 60;/);
});

test('verification code ticks from an absolute deadline so throttling cannot slow it down', async () => {
    const source = await read(`${component}/snake-verification-code.vue`);

    assert.match(source, /let deadline = 0;/);
    assert.match(source, /deadline = Date\.now\(\) \+ remain \* 1000;/);
    assert.match(source, /Math\.max\(0, Math\.ceil\(\(deadline - Date\.now\(\)\) \/ 1000\)\)/);
    assert.match(source, /timer = setInterval\(tick, 1000\);/);
    // 旧的逐秒递减写法必须消失，否则后台回来会少算时间
    assert.doesNotMatch(source, /remain -= 1/);
});

test('verification code keeps the storage deadline across pages and resumes with start', async () => {
    const source = await read(`${component}/snake-verification-code.vue`);

    assert.match(source, /snake-ui-verification-code/);
    assert.match(source, /props\.uniqueKey/);
    assert.match(source, /uni\.getStorageSync\(storageKey\.value\)/);
    assert.match(source, /uni\.setStorageSync\(storageKey\.value, Math\.floor\(deadline \/ 1000\)\)/);
    assert.match(source, /uni\.removeStorageSync\(storageKey\.value\)/);
    // 挂载时优先续跑：读到未到期截止时间就用剩余秒数重开，并补发 start
    assert.match(source, /if \(left > 0\) \{[\s\S]*?remain = left;[\s\S]*?start\(\);[\s\S]*?return;/);
    assert.match(source, /if \(props\.keepRunning\) \{/);
});

test('verification code emits start / change / end in the documented order', async () => {
    const source = await read(`${component}/snake-verification-code.vue`);

    assert.match(
        source,
        /function start\(\): void \{[\s\S]*?canGetCode\.value = false;[\s\S]*?emit\('start'\);[\s\S]*?emit\('change', withSeconds\(remain\)\);/
    );
    assert.match(
        source,
        /function finish\(\): void \{[\s\S]*?canGetCode\.value = true;[\s\S]*?emit\('change', endText\.value\);[\s\S]*?emit\('end'\);/
    );
    // reset 回到可获取状态并输出 endText，剩余秒数回到配置值
    assert.match(
        source,
        /function reset\(\): void \{[\s\S]*?canGetCode\.value = true;[\s\S]*?remaining\.value = remain;[\s\S]*?emit\('change', endText\.value\);/
    );
    // 运行中改 seconds 不打断本轮
    assert.match(source, /\/\/ 运行中修改 seconds 不打断当前这一轮，下次 start 才生效\s*\n\s*if \(timer\) return;/);
    assert.match(source, /function withSeconds\(seconds: number\)[\s\S]*?replace\(\/x\|X\//);
    // 语言切换或文案改写时立即重发当前阶段文案，不用等下一秒
    assert.match(
        source,
        /watch\(\[startText, changeText, endText\], \(\) => \{[\s\S]*?if \(timer\) \{[\s\S]*?emit\('change', withSeconds\(Math\.max\(1, remaining\.value\)\)\);[\s\S]*?textPhase\.value === 'end' \? endText\.value : startText\.value/
    );
    assert.match(source, /const textPhase = ref<'start' \| 'change' \| 'end'>\('start'\);/);
});

test('verification code docs describe the timestamp ticking, resume and remaining state', async () => {
    const docs = await read('docs/components/verification-code.md');

    for (const marker of [
        '## 平台兼容性',
        '## 基础用法',
        '## 计时精度',
        '## 跨页面续跑',
        '## API',
        '### Props',
        '### Events',
        '### Methods',
        '## 主题变量'
    ]) {
        assert.ok(docs.includes(marker), `docs: ${marker}`);
    }
    assert.match(docs, /`remaining`/);
    assert.match(docs, /绝对截止时刻/);
    assert.match(docs, /补发一次 `start`/);
});

test('verification code demo exercises the real send flow and the exposed state', async () => {
    const [demo, i18n] = await Promise.all([
        read('src/pages/componentsA/verificationCode/index.vue'),
        read('src/common/demo-i18n.ts')
    ]);

    assert.match(demo, /<DemoControlPanel/);
    assert.match(demo, /demoState\(controls\)/);
    assert.match(demo, /localizeDemoControls\(controls\)/);
    assert.match(demo, /:keep-running="Boolean\(state\.vcKeepRunning\)"/);
    assert.match(demo, /:unique-key="String\(state\.vcUniqueKey\)"/);
    assert.match(demo, /codeRef\.value\?\.remaining/);
    assert.match(demo, /codeRef\.value\?\.canGetCode/);
    assert.match(demo, /codeRef\.value\?\.start\(\)/);
    assert.match(demo, /codeRef\.value\?\.reset\(\)/);
    assert.match(demo, /phoneValid/);
    assert.match(demo, /@change="onCodeChange"/);
    // 演示页文案必须走 text()，不能再内联中英文三元
    assert.doesNotMatch(demo, /isEnglish/);

    for (const message of [
        "Xs后重新获取: 'Resend in Xs'",
        "倒计时中: 'Counting down'",
        "存储键后缀: 'Storage key suffix'",
        "刷新页面验证续跑: 'Reload to verify resume'"
    ]) {
        assert.ok(i18n.includes(message), `i18n: ${message}`);
    }
});
