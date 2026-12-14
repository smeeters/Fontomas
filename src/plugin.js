'use strict';

function getLang() { try { return penpot.localStorage.getItem('lang') || ''; } catch (e) { return ''; } }
function setLang(lang) { try { penpot.localStorage.setItem('lang', lang); } catch (e) { /* noop */ } }

penpot.ui.open('FontOmas', 'index.html', { width: 960, height: 640 });

const lib = () => penpot.library.local;

function state(result, applied) {
  const styles = lib().typographies.map((s) => ({
    id: s.id, name: s.name, path: s.path, family: s.fontFamily,
    fontId: s.fontId, variantId: s.fontVariantId,
    weight: s.fontWeight, style: s.fontStyle || 'normal',
    fontSize: s.fontSize, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing
  }));
  const fonts = penpot.fonts.all.map((f) => ({
    id: f.fontId, name: f.name,
    variants: f.variants.map((v) => ({ id: v.fontVariantId, name: v.name, weight: v.fontWeight, style: v.fontStyle }))
  }));
  penpot.ui.sendMessage({ type: 'state', styles, fonts, result: result || null, applied: applied || [], lang: getLang() });
}

function update(changes) {
  const applied = [];
  const failed = [];
  for (const c of changes) {
    const s = lib().typographies.find((t) => t.id === c.id);
    if (!s) continue;
    try {
      if (c.fontId !== undefined || c.variantId !== undefined) {
        const font = penpot.fonts.findById(c.fontId !== undefined ? c.fontId : s.fontId);
        const variant = font && font.variants.find((v) => v.fontVariantId === (c.variantId !== undefined ? c.variantId : s.fontVariantId));
        if (!variant) throw new Error('FONT_REQUIRED');
        s.setFont(font, variant);
      }
      for (const key of ['fontSize', 'lineHeight', 'letterSpacing', 'name']) {
        if (c[key] !== undefined && c[key] !== '') s[key] = c[key];
      }
      applied.push(c.id);
    } catch (e) {
      failed.push({ name: s.name, reason: e.message });
    }
  }
  setTimeout(() => state({ count: applied.length, failed }, applied), 200);
}

penpot.ui.onMessage((msg) => {
  if (msg.type === 'ready') state();
  if (msg.type === 'update') update(msg.changes);
  if (msg.type === 'lang') setLang(msg.lang);
});
