import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { DICT } from '../src/i18n.js';

assert.deepStrictEqual(Object.keys(DICT.fr).sort(), Object.keys(DICT.en).sort());

const font = { fontId: 'a', name: 'A', variants: [{ fontVariantId: 'r', name: 'r', fontWeight: '400', fontStyle: 'normal' }] };
const style = { id: 's', name: 's', path: '', fontId: 'x', fontVariantId: 'r', fontSize: '12', setFont(f, v) { this.fontId = f.fontId; this.fontVariantId = v.fontVariantId; } };
let handler, last;
globalThis.penpot = {
  ui: { open() {}, sendMessage: (m) => { last = m; }, onMessage: (f) => { handler = f; } },
  localStorage: { getItem: () => null, setItem() {} },
  library: { local: { typographies: [style] } },
  fonts: { all: [font], findById: (id) => (id === 'a' ? font : null) }
};
(0, eval)(readFileSync(new URL('../src/plugin.js', import.meta.url), 'utf8'));
handler({ type: 'update', changes: [{ id: 's', fontId: 'a', fontSize: '14' }] });
setTimeout(() => {
  assert.strictEqual(style.fontId, 'a');
  assert.strictEqual(style.fontSize, '14');
  assert.strictEqual(last.result.count, 1);
  console.log('OK');
}, 300);

const { suggest, isBroken } = await import('../src/fonts.js');
const list = [{ id: 'new', name: 'Roboto', variants: [{ id: 'reg', weight: '400', style: 'normal' }] }];
const lost = { fontId: 'custom-old', variantId: 'x', family: 'Roboto', weight: '400', style: 'normal' };
assert.ok(isBroken(list, lost.fontId, lost.variantId));
assert.strictEqual(suggest(list, lost).variant.id, 'reg');
assert.strictEqual(suggest(list, { ...lost, weight: '900' }), null);
console.log('OK fonts');
