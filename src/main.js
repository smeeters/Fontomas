import './ui.css';
import truck from '../public/icon.svg?raw';
import { t, getLang, setLang, detectLang } from './i18n.js';

let styles = [], fonts = [], lastResult = null, notice = '';
const selected = new Set();
const pending = {};
const $ = (id) => document.getElementById(id);
const send = (m) => parent.postMessage(m, '*');
const fontByName = (name) => fonts.find((f) => f.name === name);
const fontById = (id) => fonts.find((f) => f.id === id);
const current = (s, key) => pending[s.id] && pending[s.id][key] !== undefined ? pending[s.id][key] : s[key];
const clean = (key, value) => key === 'name' ? value.trim() : value.trim().replace(',', '.');

function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}

function set(s, key, value) {
  const p = pending[s.id] || (pending[s.id] = {});
  if (value === s[key] || value === '') delete p[key]; else p[key] = value;
  if (!Object.keys(p).length) delete pending[s.id];
}

function setFamily(s, font) {
  const weight = current(s, 'weight');
  const match = font.variants.find((v) => v.weight === weight && v.style === s.style);
  set(s, 'fontId', font.id);
  const p = pending[s.id] || (pending[s.id] = {});
  p.variantId = match ? match.id : null;
  if (font.id === s.fontId && p.variantId === s.variantId) delete p.variantId;
  if (!Object.keys(p).length) delete pending[s.id];
}

function fillVariants(select, font, value, first) {
  select.textContent = '';
  if (first) select.append(new Option(first, ''));
  if (font) font.variants.forEach((v) => select.append(new Option(v.name, v.id)));
  select.value = value || '';
}

function searchable(input) {
  input.onfocus = () => { input.dataset.old = input.value; input.placeholder = input.value || input.placeholder; input.value = ''; };
  input.onblur = () => { if (!input.value) input.value = input.dataset.old || ''; };
}

function visible() {
  const q = $('search').value.toLowerCase();
  return styles.filter((s) => (s.path + ' ' + current(s, 'name') + ' ' + s.family).toLowerCase().includes(q));
}

function toggle(ids) {
  const allOn = ids.every((id) => selected.has(id));
  ids.forEach((id) => allOn ? selected.delete(id) : selected.add(id));
  render();
}

function status() {
  const n = Object.keys(pending).length;
  $('count').textContent = t('count', { n: selected.size, total: styles.length });
  $('apply').disabled = !selected.size;
  $('update').disabled = $('cancel').disabled = !n;
  $('update').textContent = t('update') + (n ? ' (' + n + ')' : '');
}

function row(s) {
  const tr = el('tr');
  const cell = (child) => { const td = el('td'); td.append(child); tr.append(td); };
  const mark = (control, key) => control.classList.toggle('changed', !!pending[s.id] && pending[s.id][key] !== undefined);

  const box = el('input');
  box.type = 'checkbox';
  box.checked = selected.has(s.id);
  box.setAttribute('aria-label', t('select') + ' · ' + s.name);
  box.onchange = () => toggle([s.id]);
  cell(box);

  const text = (key, label) => {
    const input = el('input');
    input.value = current(s, key);
    input.setAttribute('aria-label', t(label) + ' · ' + s.name);
    input.onchange = () => {
      const value = clean(key, input.value);
      set(s, key, value);
      input.value = current(s, key);
      mark(input, key);
      status();
    };
    mark(input, key);
    return input;
  };
  cell(text('name', 'col.name'));

  const family = el('input');
  family.setAttribute('list', 'fonts');
  family.setAttribute('aria-label', t('col.font') + ' · ' + s.name);
  const weight = el('select');
  weight.setAttribute('aria-label', t('col.weight') + ' · ' + s.name);
  const refresh = () => {
    const font = fontById(current(s, 'fontId'));
    family.value = font ? font.name : s.family;
    family.title = font ? '' : t('missing');
    family.classList.toggle('warn', !font);
    const variant = current(s, 'variantId');
    const found = !!font && font.variants.some((v) => v.id === variant);
    fillVariants(weight, font, found ? variant : '', found ? '' : t('choose') + ' (' + s.weight + ')');
    weight.classList.toggle('warn', !found);
    mark(family, 'fontId');
    mark(weight, 'variantId');
  };
  searchable(family);
  family.onchange = () => {
    const font = fontByName(family.value);
    if (font) setFamily(s, font);
    family.dataset.old = '';
    refresh();
    status();
  };
  weight.onchange = () => { set(s, 'variantId', weight.value); refresh(); status(); };
  refresh();
  cell(family);
  cell(weight);
  cell(text('fontSize', 'col.fontSize'));
  cell(text('lineHeight', 'col.lineHeight'));
  cell(text('letterSpacing', 'col.letterSpacing'));
  return tr;
}

function render() {
  const table = $('list');
  table.textContent = '';
  const groups = {};
  visible().forEach((s) => (groups[s.path] = groups[s.path] || []).push(s));
  Object.keys(groups).sort().forEach((path) => {
    const head = el('tr', undefined, 'group');
    const cell = el('td', path || t('nogroup'));
    cell.colSpan = 7;
    head.append(cell);
    head.onclick = () => toggle(groups[path].map((s) => s.id));
    table.append(head);
    groups[path].forEach((s) => table.append(row(s)));
  });
  status();
}

$('search').oninput = render;
searchable($('font'));
$('font').onchange = () => fillVariants($('variant'), fontByName($('font').value), '', t('keep'));
  $('variant').setAttribute('aria-label', t('col.weight'));
$('all').onclick = () => toggle(visible().map((s) => s.id));
$('apply').onclick = () => {
  const font = fontByName($('font').value);
  if ($('font').value && !font) { notice = 'pickFont'; message(); return; }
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
  render();
  notice = 'pending'; lastResult = null; message();
};
$('cancel').onclick = () => { Object.keys(pending).forEach((id) => delete pending[id]); notice = ''; lastResult = null; message(); render(); };
$('update').onclick = () => send({ type: 'update', changes: Object.keys(pending).map((id) => Object.assign({ id }, pending[id])) });

window.addEventListener('message', (e) => {
  const m = e.data;
  if (!m || m.type !== 'state') return;
  styles = m.styles;
  fonts = m.fonts;
  m.applied.forEach((id) => delete pending[id]);
  $('fonts').textContent = '';
  fonts.forEach((f) => $('fonts').append(new Option(f.name)));
  lastResult = m.result;
  notice = '';
  if (m.lang && m.lang !== getLang()) setLang(m.lang);
  translate();
});

function message() {
  let text = notice ? t(notice) : '';
  if (lastResult) {
    text = t('done', { n: lastResult.count });
    if (lastResult.failed.length) {
      text += ' ' + t('failed') + ' ' + lastResult.failed.map((f) => f.name + ' (' + (f.reason === 'FONT_REQUIRED' ? t('fontRequired') : f.reason) + ')').join(', ');
    }
  }
  $('msg').textContent = text;
}

function translate() {
  document.documentElement.lang = getLang();
  document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((e) => { e.placeholder = t(e.dataset.i18nPh); e.setAttribute('aria-label', t(e.dataset.i18nPh)); });
  document.querySelectorAll('#lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === getLang())));
  fillVariants($('variant'), fontByName($('font').value), $('variant').value, t('keep'));
  $('variant').setAttribute('aria-label', t('col.weight'));
  message();
  render();
}

$('logo').innerHTML = truck;
document.querySelectorAll('#lang button').forEach((b) => b.onclick = () => {
  setLang(b.dataset.l);
  send({ type: 'lang', lang: b.dataset.l });
  translate();
});
setLang(detectLang(navigator.language));
translate();
send({ type: 'ready' });
