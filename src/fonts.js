/* Recherche d'une police de remplacement et chargement des aperçus. */
const flat = (name) => String(name || '').toLowerCase().replace(/\b(local|regular|bold|medium)\b/g, '').replace(/[^a-z0-9]/g, '');

export const matchVariant = (font, weight, style) => font && font.variants.find((v) => v.weight === weight && v.style === style);

export const isBroken = (fonts, fontId, variantId) => {
  const font = fonts.find((f) => f.id === fontId);
  return !font || !font.variants.some((v) => v.id === variantId);
};

/* Propose la même police (ou une police de même nom) avec la même graisse ; rien sinon. */
export function suggest(fonts, style) {
  const same = fonts.find((f) => f.id === style.fontId);
  const named = fonts.filter((f) => flat(f.name) === flat(style.family));
  for (const font of [same, ...named]) {
    const variant = matchVariant(font, style.weight, style.style);
    if (variant) return { font, variant };
  }
  return null;
}

/* Aperçu : police installée sur le poste, sinon Google Fonts (seul le nom de la police est envoyé). */
const loaded = new Set();
export function loadPreview(fontId, family, weight) {
  const key = family + ':' + weight;
  if (!String(fontId).startsWith('gfont-') || loaded.has(key)) return;
  loaded.add(key);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(family) + ':wght@' + encodeURIComponent(weight) + '&text=Ag&display=swap';
  document.head.append(link);
}

const norm = (value) => String(value).toLowerCase().replace(/[^a-z0-9]/g, '');
export const findFamily = (fonts, name) => fonts.find((f) => f.name.toLowerCase() === String(name).toLowerCase()) || null;
// Une famille déclarée dans un token mais absente : on propose la police au nom le plus proche (même nom normalisé, ou l'un contient l'autre).
export function suggestFamily(fonts, name) {
  const n = norm(name);
  if (!n) return null;
  const exact = fonts.find((f) => norm(f.name) === n);
  if (exact) return exact;
  const close = fonts.filter((f) => { const m = norm(f.name); return m.length > 2 && (m.startsWith(n) || n.startsWith(m)); });
  return close.sort((a, b) => a.name.length - b.name.length)[0] || null;
}
