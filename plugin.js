penpot.ui.open('Styles de texte', 'index.html', { width: 720, height: 600 });

const lib = () => penpot.library.local;

function state(message) {
  const styles = lib().typographies.map((s) => {
    const font = penpot.fonts.findById(s.fontId);
    const ok = !!font && font.variants.some((v) => v.fontVariantId === s.fontVariantId);
    return {
      id: s.id, name: s.name, path: s.path, family: s.fontFamily,
      weight: s.fontWeight, style: s.fontStyle || 'normal',
      size: s.fontSize, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, ok
    };
  });
  const fonts = penpot.fonts.all.map((f) => ({
    id: f.fontId, name: f.name,
    variants: f.variants.map((v) => ({ id: v.fontVariantId, name: v.name, weight: v.fontWeight, style: v.fontStyle }))
  }));
  penpot.ui.sendMessage({ type: 'state', styles, fonts, message: message || '' });
}

function apply({ ids, fontId, variantId, values }) {
  const font = fontId ? penpot.fonts.findById(fontId) : null;
  let done = 0;
  const failed = [];
  for (const s of lib().typographies.filter((t) => ids.includes(t.id))) {
    try {
      if (font) {
        const style = s.fontStyle || 'normal';
        const variant = variantId
          ? font.variants.find((v) => v.fontVariantId === variantId)
          : font.variants.find((v) => v.fontWeight === s.fontWeight && v.fontStyle === style);
        if (!variant) { failed.push(s.name + ' (graisse ' + s.fontWeight + ' absente)'); continue; }
        s.setFont(font, variant);
      }
      for (const key of ['fontSize', 'lineHeight', 'letterSpacing']) {
        if (values[key] !== '') s[key] = values[key];
      }
      done++;
    } catch (e) {
      failed.push(s.name + ' (' + e.message + ')');
    }
  }
  const text = done + ' style(s) modifié(s)' + (failed.length ? '. Non modifiés : ' + failed.join(', ') : '');
  setTimeout(() => state(text), 200);
}

penpot.ui.onMessage((msg) => {
  if (msg.type === 'ready') state();
  if (msg.type === 'apply') apply(msg);
  if (msg.type === 'rename') {
    const s = lib().typographies.find((t) => t.id === msg.id);
    if (s && msg.name.trim()) s.name = msg.name.trim();
    setTimeout(() => state('Style renommé'), 200);
  }
});
