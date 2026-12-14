import './ui.css';
import truck from '../public/icon.svg?raw';
import { t, getLang, setLang, detectLang } from './i18n.js';
import { icon } from './icons.js';
import { matchVariant, isBroken, suggest, loadPreview } from './fonts.js';

let styles = [], fonts = [], lastResult = null, notice = '', filter = 'all', animate = true;
const selected = new Set();
const closed = new Set();
const pending = {};
const $ = (id) => document.getElementById(id);
const send = (m) => parent.postMessage(m, '*');
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fontByName = (name) => fonts.find((f) => f.name === name);
const fontById = (id) => fonts.find((f) => f.id === id);
const byId = (id) => styles.find((s) => s.id === id);
const current = (s, key) => pending[s.id] && pending[s.id][key] !== undefined ? pending[s.id][key] : s[key];
const changed = (s, key) => !!pending[s.id] && pending[s.id][key] !== undefined;
const broken = (s) => isBroken(fonts, current(s, 'fontId'), current(s, 'variantId'));
const clean = (key, value) => key === 'name' ? value.trim() : value.trim().replace(',', '.');

function set(s, key, value) {
  const p = pending[s.id] || (pending[s.id] = {});
  if (value === s[key] || value === '') delete p[key]; else p[key] = value;
  if (!Object.keys(p).length) delete pending[s.id];
}

function setFamily(s, font) {
  const variant = matchVariant(font, s.weight, s.style);
  set(s, 'fontId', font.id);
  const p = pending[s.id] || (pending[s.id] = {});
  p.variantId = variant ? variant.id : null;
  if (p.variantId === s.variantId && font.id === s.fontId) delete p.variantId;
  if (!Object.keys(p).length) delete pending[s.id];
}

function visible() {
  const q = $('search').value.toLowerCase();
  return styles.filter((s) => (filter !== 'bad' || broken(s)) && (filter !== 'mod' || pending[s.id])
    && (s.path + ' ' + current(s, 'name') + ' ' + s.family).toLowerCase().includes(q));
}

const options = (list, value) => list.map(([v, label]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(label)}</option>`).join('');

function row(s, index) {
  const font = fontById(current(s, 'fontId'));
  const variant = font && font.variants.find((v) => v.id === current(s, 'variantId'));
  const bad = !variant;
  const family = font ? font.name : s.family;
  const weight = variant ? variant.weight : s.weight;
  const label = (key) => `aria-label="${esc(t(key) + ' · ' + s.name)}"`;
  const cls = (key) => changed(s, key) ? 'changed' : '';
  const input = (key) => `<input data-k="${key}" class="${cls(key)}" value="${esc(current(s, key))}" ${label('col.' + key)}>`;
  const choices = (font ? font.variants : []).map((v) => [v.id, v.name]);
  if (bad) choices.unshift(['', `${t('choose')} (${s.weight})`]);
  if (!bad) loadPreview(font.id, font.name, weight);
  const fix = bad && suggest(fonts, s);
  const preview = bad ? icon('warn') : 'Ag';
  return `<div class="grid row${selected.has(s.id) ? ' sel' : ''}${bad ? ' bad' : ''}${animate ? ' in' : ''}" data-id="${esc(s.id)}" style="animation-delay:${Math.min(index, 14) * 30}ms">
    <input type="checkbox"${selected.has(s.id) ? ' checked' : ''} aria-label="${esc(t('select') + ' · ' + s.name)}">
    <div class="ag" data-family="${esc(family)}" data-weight="${esc(weight)}" data-style="${esc(s.style)}">${preview}</div>
    ${input('name')}
    <input list="fonts" data-k="font" class="${cls('fontId')}${font ? '' : ' warn'}" value="${esc(family)}" ${label('col.font')}>
    <select data-k="variantId" class="${cls('variantId')}${bad ? ' warn' : ''}" ${label('col.weight')}>${options(choices, variant ? variant.id : '')}</select>
    ${input('fontSize')}${input('lineHeight')}${input('letterSpacing')}
    ${bad ? `<div class="fix">${icon('warn')}<span>${esc(t('missing'))}</span>${fix ? `<button data-fix>${esc(t('replace') + ' ' + fix.font.name + ' ' + fix.variant.name)}</button>` : ''}</div>` : ''}
  </div>`;
}

function renderStats() {
  const cards = [
    ['all', 'layers', styles.length, 'stat.styles', 'var(--blue)'],
    ['fonts', 'font', new Set(styles.map((s) => current(s, 'fontId'))).size, 'stat.fonts', 'var(--pass)'],
    ['bad', 'warn', styles.filter(broken).length, 'stat.missing', 'var(--warn)'],
    ['mod', 'pen', Object.keys(pending).length, 'stat.changed', 'var(--lantern)']
  ];
  $('stats').innerHTML = cards.map(([key, name, n, label, color]) => {
    const body = `<i>${icon(name)}</i><b>${n}</b><span>${esc(t(label))}</span>`;
    return key === 'fonts'
      ? `<div class="stat" style="--c:${color}">${body}</div>`
      : `<button class="stat" style="--c:${color}" data-f="${key}" aria-pressed="${filter === key}">${body}</button>`;
  }).join('');
  const n = Object.keys(pending).length;
  $('update').disabled = $('cancel').disabled = !n;
  $('update').innerHTML = icon('up') + esc(t('update') + (n ? ` (${n})` : ''));
  $('count').textContent = t('count', { n: selected.size });
  $('dock').classList.toggle('on', selected.size > 0);
}

function render() {
  const active = document.activeElement;
  const focus = active && active.closest && active.closest('.row');
  const focusKey = focus && [focus.dataset.id, active.dataset.k];
  const list = visible();
  const groups = {};
  list.forEach((s) => (groups[s.path] = groups[s.path] || []).push(s));
  let index = 0;
  $('list').innerHTML = Object.keys(groups).sort().map((path) => {
    const open = !closed.has(path);
    return `<section class="group"><button data-g="${esc(path)}" aria-expanded="${open}">${icon('down')}${esc(path || t('nogroup'))}<em>${groups[path].length}</em></button>${open ? groups[path].map((s) => row(s, index++)).join('') : ''}</section>`;
  }).join('') || `<p class="empty">${esc(t('empty'))}</p>`;
  // La police est posée par le DOM : un nom de police ne passe jamais dans du CSS écrit à la main.
  document.querySelectorAll('.ag').forEach((e) => {
    e.style.fontFamily = JSON.stringify(e.dataset.family) + ', serif';
    e.style.fontWeight = e.dataset.weight;
    e.style.fontStyle = e.dataset.style;
  });
  if (focusKey && focusKey[1]) {
    const target = [...document.querySelectorAll('.row')].find((r) => r.dataset.id === focusKey[0]);
    const control = target && target.querySelector(`[data-k="${focusKey[1]}"]`);
    if (control) control.focus();
  }
  animate = false;
  renderStats();
}

function message() {
  let text = notice ? t(notice) : '';
  let ok = false;
  if (lastResult) {
    ok = !lastResult.failed.length;
    text = t('done', { n: lastResult.count });
    if (!ok) text += ' ' + t('failed') + ' ' + lastResult.failed.map((f) => `${f.name} (${f.reason === 'FONT_REQUIRED' ? t('fontRequired') : f.reason})`).join(', ');
  }
  $('msg').textContent = text;
  $('msg').className = text ? (ok ? 'on ok' : 'on') : '';
  clearTimeout(message.timer);
  if (ok) message.timer = setTimeout(() => { $('msg').className = ''; }, 2600);
}

function fillBulkVariants() {
  const font = fontByName($('font').value);
  const value = $('variant').value;
  $('variant').innerHTML = options([['', t('keep')], ...(font ? font.variants.map((v) => [v.id, v.name]) : [])], value);
}

function translate() {
  document.documentElement.lang = getLang();
  document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((e) => { e.placeholder = t(e.dataset.i18nPh); e.setAttribute('aria-label', t(e.dataset.i18nPh)); });
  document.querySelectorAll('#lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === getLang())));
  $('variant').setAttribute('aria-label', t('col.weight'));
  $('none').setAttribute('aria-label', t('unselect'));
  $('head').innerHTML = `<span></span><span>${esc(t('preview'))}</span>` + [['pen', 'name'], ['font', 'font'], ['weight', 'weight'], ['size', 'fontSize'], ['line', 'lineHeight'], ['letter', 'letterSpacing']]
    .map(([name, key]) => `<span>${icon(name)}${esc(t('col.' + key))}</span>`).join('');
  fillBulkVariants();
  message();
  render();
}

$('list').addEventListener('change', (e) => {
  const line = e.target.closest('.row');
  if (!line) return;
  const s = byId(line.dataset.id);
  const key = e.target.dataset.k;
  if (!key) { if (e.target.checked) selected.add(s.id); else selected.delete(s.id); }
  else if (key === 'font') { const font = fontByName(e.target.value); if (font) setFamily(s, font); }
  else set(s, key, clean(key, e.target.value));
  render();
});

// Un champ police vidé au focus montre toute la liste, pas seulement la police actuelle.
document.addEventListener('focusin', (e) => {
  if (e.target.getAttribute('list') === 'fonts' && e.target.value) { e.target.dataset.old = e.target.value; e.target.placeholder = e.target.value; e.target.value = ''; }
});
document.addEventListener('focusout', (e) => {
  if (e.target.getAttribute('list') === 'fonts' && !e.target.value) e.target.value = e.target.dataset.old || '';
});

$('list').addEventListener('click', (e) => {
  const group = e.target.closest('[data-g]');
  if (group) {
    const path = group.dataset.g;
    if (closed.has(path)) closed.delete(path); else closed.add(path);
    render();
  } else if (e.target.closest('[data-fix]')) {
    const s = byId(e.target.closest('.row').dataset.id);
    const fix = suggest(fonts, s);
    set(s, 'fontId', fix.font.id);
    const p = pending[s.id] || (pending[s.id] = {});
    p.variantId = fix.variant.id;
    render();
  }
});

$('stats').addEventListener('click', (e) => {
  const card = e.target.closest('[data-f]');
  if (!card) return;
  filter = filter === card.dataset.f ? 'all' : card.dataset.f;
  animate = true;
  render();
});

$('search').oninput = render;
$('font').oninput = fillBulkVariants;
$('all').onclick = () => {
  const list = visible();
  const on = list.every((s) => selected.has(s.id));
  list.forEach((s) => on ? selected.delete(s.id) : selected.add(s.id));
  render();
};
$('none').onclick = () => { selected.clear(); render(); };
$('apply').onclick = () => {
  const font = fontByName($('font').value);
  if ($('font').value && !font) { notice = 'pickFont'; lastResult = null; message(); return; }
  styles.filter((s) => selected.has(s.id)).forEach((s) => {
    if (font) {
      setFamily(s, font);
      if ($('variant').value) set(s, 'variantId', $('variant').value);
    }
    ['fontSize', 'lineHeight', 'letterSpacing'].forEach((k) => {
      const value = clean(k, $(k).value);
      if (value) set(s, k, value);
    });
  });
  notice = 'pending';
  lastResult = null;
  message();
  render();
};
$('cancel').onclick = () => { Object.keys(pending).forEach((id) => delete pending[id]); notice = ''; lastResult = null; message(); render(); };
$('update').onclick = () => send({ type: 'update', changes: Object.keys(pending).map((id) => Object.assign({ id }, pending[id])) });

window.addEventListener('message', (e) => {
  const m = e.data;
  if (!m || m.type !== 'state') return;
  styles = m.styles;
  fonts = m.fonts;
  m.applied.forEach((id) => delete pending[id]);
  if (m.applied.length) {
    filter = 'all';
    selected.clear();
    const lorry = $('truck');
    lorry.classList.remove('go');
    void lorry.offsetWidth;
    lorry.classList.add('go');
  }
  $('fonts').replaceChildren(...fonts.map((f) => new Option(f.name)));
  lastResult = m.result;
  notice = '';
  if (m.lang && m.lang !== getLang()) setLang(m.lang);
  translate();
});

$('logo').innerHTML = $('truck').innerHTML = truck;
$('lens').innerHTML = icon('search');
document.querySelectorAll('#lang button').forEach((b) => b.onclick = () => {
  setLang(b.dataset.l);
  send({ type: 'lang', lang: b.dataset.l });
  translate();
});
setLang(detectLang(navigator.language));
translate();
send({ type: 'ready' });
