/* Dictionnaire FR/EN. Anglais par défaut, français si le navigateur est en français ; le choix est mémorisé. */
const DICT = {
  en: {
    all: 'Select all', count: '{n} selected', bulkFont: 'Font for selection', size: 'Size', apply: 'Apply',
    search: 'Search a style or a font', 'col.name': 'Name', 'col.font': 'Font', 'col.weight': 'Weight', 'col.fontSize': 'Size',
    'col.lineHeight': 'Line height', 'col.letterSpacing': 'Letter spacing', cancel: 'Discard changes', update: 'Update styles',
    select: 'Select', missing: 'Missing font', choose: 'Choose', nogroup: 'No group', keep: 'Keep weight',
    pickFont: 'Pick a font from the list.', pending: 'Pending changes: click “Update styles”.',
    done: '{n} style(s) updated.', 'stat.styles': 'Styles', 'stat.fonts': 'Fonts', 'stat.missing': 'Missing', 'stat.changed': 'Changed', 'stat.styles.help': 'All the text styles in the library', 'stat.fonts.help': 'Different fonts used by the styles', 'stat.missing.help': 'Styles whose font or weight is lost', 'stat.changed.help': 'Changes waiting for an update', preview: 'Preview', replace: 'Replace with', unselect: 'Clear selection', empty: 'No matching style.', failed: 'Not changed:', fontRequired: 'choose a font or weight',
    modeStyles: 'Styles', modeTokens: 'Tokens', mode: 'Mode', searchTokens: 'Search a token or a font', updateTokens: 'Update tokens', doneTokens: '{n} token(s) updated.',
    'col.token': 'Token', 'col.set': 'Set', 'col.family': 'Font family', 'stat.tokens': 'Tokens', 'stat.tokens.help': 'Font family tokens of the file', 'stat.tfonts': 'Fonts', 'stat.tfonts.help': 'Different fonts declared by the tokens', 'stat.tmissing': 'Missing', 'stat.tmissing.help': 'Tokens whose font is not available', 'stat.tchanged': 'Changed', 'stat.tchanged.help': 'Changes waiting for an update',
    pendingTokens: 'Pending changes: click “Update tokens”.', emptyTokens: 'No font family token.', ref: 'Reference: edit the base token', missingFamily: 'Font not available'
  },
  fr: {
    all: 'Tout sélectionner', count: '{n} sélectionné(s)', bulkFont: 'Police pour la sélection', size: 'Taille', apply: 'Appliquer',
    search: 'Rechercher un style ou une police', 'col.name': 'Nom', 'col.font': 'Police', 'col.weight': 'Graisse', 'col.fontSize': 'Taille',
    'col.lineHeight': 'Interligne', 'col.letterSpacing': 'Interlettrage', cancel: 'Annuler les modifications', update: 'Mettre à jour les styles',
    select: 'Sélectionner', missing: 'Police introuvable', choose: 'Choisir', nogroup: 'Sans groupe', keep: 'Garder la graisse',
    pickFont: 'Choisissez une police dans la liste.', pending: 'Modifications en attente : cliquez sur « Mettre à jour les styles ».',
    done: '{n} style(s) mis à jour.', 'stat.styles': 'Styles', 'stat.fonts': 'Polices', 'stat.missing': 'Introuvables', 'stat.changed': 'Modifiés', 'stat.styles.help': 'Tous les styles de texte de la bibliothèque', 'stat.fonts.help': 'Polices différentes utilisées par les styles', 'stat.missing.help': 'Styles dont la police ou la graisse est perdue', 'stat.changed.help': 'Changements en attente de mise à jour', preview: 'Aperçu', replace: 'Remplacer par', unselect: 'Désélectionner', empty: 'Aucun style ne correspond.', failed: 'Non modifiés :', fontRequired: 'police ou graisse à choisir',
    modeStyles: 'Styles', modeTokens: 'Tokens', mode: 'Mode', searchTokens: 'Rechercher un token ou une police', updateTokens: 'Mettre à jour les tokens', doneTokens: '{n} token(s) mis à jour.',
    'col.token': 'Token', 'col.set': 'Set', 'col.family': 'Famille de police', 'stat.tokens': 'Tokens', 'stat.tokens.help': 'Tokens de famille de police du fichier', 'stat.tfonts': 'Polices', 'stat.tfonts.help': 'Polices différentes déclarées par les tokens', 'stat.tmissing': 'Introuvables', 'stat.tmissing.help': 'Tokens dont la police n’est pas disponible', 'stat.tchanged': 'Modifiés', 'stat.tchanged.help': 'Changements en attente de mise à jour',
    pendingTokens: 'Modifications en attente : cliquez sur « Mettre à jour les tokens ».', emptyTokens: 'Aucun token de famille de police.', ref: 'Référence : modifiez le token de base', missingFamily: 'Police indisponible'
  }
};

let lang = 'en';
export const getLang = () => lang;
export const setLang = (next) => { if (DICT[next]) lang = next; };
export const detectLang = (nav) => String(nav || '').toLowerCase().startsWith('fr') ? 'fr' : 'en';
export const t = (key, vars = {}) => (DICT[lang][key] || key).replace(/\{(\w+)\}/g, (_, k) => vars[k]);
export { DICT };
