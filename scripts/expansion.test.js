import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';

// Exercise the real event handlers with a minimal Logseq host.
const bundle = buildSync({
    entryPoints: ['src/logic/replacer.ts'],
    bundle: true,
    write: false,
    format: 'cjs',
    external: ['@logseq/libs'],
}).outputFiles[0].text;
const plugin = {};
new Function('module', 'require', bundle)(plugin, () => ({}));

async function run(replacement, { suffix = '', after = '', newBlock = false, fail = false } = {}) {
    const handlers = {};
    const siblings = [];
    let focus;
    const doc = {
        addEventListener(key, fn) {
            handlers[key] = fn;
        },
        removeEventListener() {},
        querySelectorAll() {
            return [];
        },
        execCommand() {
            return false;
        },
    };
    globalThis.top = {
        document: doc,
        navigator: { clipboard: { readText: async () => '{{block}}' } },
    };
    globalThis.InputEvent = class {};
    globalThis.logseq = {
        settings: {
            snippets: 'ag ;; ' + replacement,
            enterBehavior: newBlock ? 'Expand and create a new block' : 'Expand only',
            showNotifications: 'never',
        },
        Editor: {
            checkEditing: async () => '0',
            async insertBlock(id, text, opts) {
                if (fail && siblings.length) return null;
                siblings.push({ id, text, opts });
                return { uuid: String(siblings.length) };
            },
            async removeBlock() {
                siblings.pop();
            },
            async editBlock(id, { pos }) {
                focus = [id, pos];
            },
        },
    };
    const before = 'pre ag' + suffix;
    const ta = (doc.activeElement = {
        ownerDocument: doc,
        tagName: 'TEXTAREA',
        value: before + after,
        selectionStart: before.length,
        selectionEnd: before.length,
        focus() {},
        dispatchEvent() {},
        setSelectionRange(start, end) {
            this.selectionStart = start;
            this.selectionEnd = end;
        },
        setRangeText(text, start, end) {
            this.value = this.value.slice(0, start) + text + this.value.slice(end);
        },
    });
    plugin.exports.registerReplacer();
    const event = { target: ta, preventDefault() {}, stopPropagation() {} };
    if (suffix) handlers.input({ ...event, data: suffix, inputType: 'insertText' });
    else handlers.keydown({ ...event, key: 'Enter' });
    await new Promise(resolve => setImmediate(resolve));
    siblings.forEach(({ id, opts }, i) => {
        assert.equal(id, String(i));
        assert.deepEqual(opts, { sibling: true, focus: false });
    });
    return [[ta.value, ...siblings.map(b => b.text)], focus ?? ['0', ta.selectionStart]];
}

test('empty middle sibling receives cursor', async () => {
    assert.deepEqual(await run('Notes{{block}}{cursor}{{block}}Meetings'), [
        ['pre Notes', '', 'Meetings'],
        ['1', 0],
    ]);
});
test('newlines, punctuation, surrounding text and clipboard remain literal', async () => {
    assert.deepEqual(await run('A\\nB{{block}}{clipboard}', { suffix: '.', after: ' tail' }), [
        ['pre A\nB', '{{block}}. tail'],
        ['1', 10],
    ]);
});
test('Enter can append another block', async () => {
    assert.deepEqual(await run('{cursor}A{{block}}B', { newBlock: true }), [
        ['pre A', 'B', ''],
        ['2', 0],
    ]);
});
test('single block stays in place', async () => {
    assert.deepEqual(await run('A\\n{cursor}B'), [['pre A\nB'], ['0', 6]]);
});
test('insertion failure rolls back partial expansion', async t => {
    const log = t.mock.method(console, 'error', () => {});
    assert.deepEqual(await run('A{{block}}B{{block}}C', { fail: true }), [['pre ag'], ['0', 6]]);
    assert.equal(log.mock.callCount(), 1);
});
