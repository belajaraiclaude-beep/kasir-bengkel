'use strict';
/* ==========================================================================
   KASIR BENGKEL — JavaScript.html (klien SPA)
   gas-instant-ux: (1) SPA 0ms  (2) Optimistic UI + localStorage  (3) cache  (4) batch
   gas-spa-iframe: tanpa window.open/location.href, sesi di memori + penyimpanan lokal
   ========================================================================== */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(Number(n) || 0).toLocaleString('id-ID');
const rp = n => (Number(n) < 0 ? '-' : '') + 'Rp ' + fmt(Math.abs(Number(n) || 0));
const pad = n => String(n).padStart(2, '0');
const num = (v, d) => { const n = Number(String(v === undefined || v === null ? '' : v).replace(/[^\d.-]/g, '')); return isFinite(n) ? n : (d || 0); };
const nowStr = () => { const d = new Date(Date.now() + ((typeof S !== 'undefined' && S.clockOff) || 0)); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
const todayStr = () => nowStr().slice(0, 10);
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const fmtD = s => { s = String(s || ''); return s.length >= 10 ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : s; };
const fmtDT = s => { s = String(s || ''); return s.length >= 16 ? fmtD(s) + ' ' + s.slice(11, 16) : fmtD(s); };
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms || 200); }; };
const uid = p => (p || '') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const isTouch = matchMedia('(pointer:coarse)').matches;

/* ---------- Ikon (Lucide, satu paket konsisten, inline SVG = 0 request) ---------- */
const ICONS = {
  layout: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  calc: '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
  package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  bike: '<circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 7v10"/><path d="M12 7v10"/><path d="M16 7v10"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  right: '<path d="m9 18 6-6-6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  pause: '<circle cx="12" cy="12" r="10"/><line x1="10" x2="10" y1="15" y2="9"/><line x1="14" x2="14" y1="15" y2="9"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
  qr: '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
  cash: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  cal: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  barcode: '<path d="M3 5v14"/><path d="M8 5v14"/><path d="M12 5v14"/><path d="M17 5v14"/><path d="M21 5v14"/>',
  archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  clip: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  ok: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
  store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
  sheet: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/>'
};
const ic = (n, s, cls) => '<svg class="ic' + (cls ? ' ' + cls : '') + '" width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';
function hydrate(root) { $$('[data-ic]', root).forEach(el => { el.innerHTML = ic(el.dataset.ic, +el.dataset.s || 20); el.style.display = 'inline-flex'; el.removeAttribute('data-ic'); }); }

/* ---------- State global (di memori) ---------- */
const S = {
  token: ls.get('kb_token', ''), user: null, cfg: {}, products: [], services: [], customers: [], mechanics: [], mechAll: [], wos: [], today: {}, sv: '', shift: null,
  pMap: {}, pCode: {}, page: '', nav: [], online: navigator.onLine, syncing: false, timers: [],
  outbox: ls.get('kb_outbox', []), localTrx: ls.get('kb_ltrx', []), raw: null, clockOff: ls.get('kb_clockoff', 0)
};
const ACT = {}, INP = {}, CHG = {};
const ALL = ['superadmin', 'admin', 'kasir'], ADM = ['superadmin', 'admin'];
const PAGES = {
  home: { title: 'Beranda', icon: 'layout', roles: ALL }, kasir: { title: 'Kasir POS', icon: 'calc', roles: ALL, key: 'F9' }, produk: { title: 'Produk & Stok', icon: 'package', roles: ALL },
  riwayat: { title: 'Riwayat Transaksi', icon: 'receipt', roles: ALL }, pelanggan: { title: 'Pelanggan & Motor', icon: 'bike', roles: ALL }, mekanik: { title: 'Mekanik & Komisi', icon: 'wrench', roles: ADM },
  pengeluaran: { title: 'Buku Pengeluaran', icon: 'wallet', roles: ADM }, laporan: { title: 'Laporan & Analitik', icon: 'chart', roles: ADM }, pengaturan: { title: 'Pengaturan', icon: 'sliders', roles: ADM }, keamanan: { title: 'Keamanan', icon: 'shield', roles: ADM }
};
const isAdm = () => !!S.user && S.user.peran !== 'kasir';
const isSuper = () => !!S.user && S.user.peran === 'superadmin';
const canPage = p => !!S.user && PAGES[p] && PAGES[p].roles.indexOf(S.user.peran) >= 0;
const roleLabel = r => ({ superadmin: 'SUPER ADMIN', admin: 'ADMIN', kasir: 'KASIR' }[r] || r);
const csv = k => String((S.cfg && S.cfg[k]) || '').split(',').map(s => s.trim()).filter(Boolean);

/* ---------- Panggilan server (satu pintu: api) ---------- */
async function busy(btn, fn) {
  if (btn) { btn.disabled = true; btn.classList.add('is-busy'); btn.insertAdjacentHTML('afterbegin', '<span class="spin"></span>'); }
  try { return await fn(); } finally { if (btn) { btn.disabled = false; btn.classList.remove('is-busy'); const sp = btn.querySelector(':scope>.spin'); if (sp) sp.remove(); } }
}
// Panggil server + tampilkan error sebagai toast. Mengembalikan undefined bila gagal.
async function call(action, payload, btn) {
  try { return await busy(btn, () => api(action, payload)); }
  catch (e) { if (e.code !== 'AUTH') toast(e.message, 'err'); return undefined; }
}

/* ---------- Toast & Modal ---------- */
function toast(msg, type, ms) {
  const el = document.createElement('div'); el.className = 'toast ' + (type || 'info'); el.setAttribute('role', type === 'err' ? 'alert' : 'status');
  el.innerHTML = ic(type === 'err' ? 'alert' : type === 'ok' ? 'ok' : 'bell', 18) + '<div class="grow">' + esc(msg) + '</div>';
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), ms || (type === 'err' ? 5500 : 3000));
}
const MODALS = [];
function openModal(o) {
  const el = document.createElement('div'); el.className = 'mback';
  el.innerHTML = '<div class="modal ' + (o.size || '') + (o.full ? ' full' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '"><div class="m-h"><h3>' + esc(o.title) + '</h3><button class="btn btn-ghost btn-icon btn-sm" data-act="modal-close" aria-label="Tutup">' + ic('x', 20) + '</button></div><div class="m-b">' + (o.body || '') + '</div>' + (o.foot ? '<div class="m-f">' + o.foot + '</div>' : '') + '</div>';
  const m = { el: el, onClose: o.onClose, body: $('.m-b', el), foot: $('.m-f', el), close() { closeModal(m); }, set(html) { m.body.innerHTML = html; } };
  MODALS.push(m); $('#modals').appendChild(el); document.body.style.overflow = 'hidden';
  if (!o.staticBack) el.addEventListener('mousedown', e => { if (e.target === el) m.close(); });
  if (!isTouch) setTimeout(() => { const f = $('input:not([type=hidden]):not([type=checkbox]):not([disabled]),select,textarea', m.body); if (f) f.focus(); }, 40);
  if (o.onOpen) o.onOpen(m);
  return m;
}
function closeModal(m) {
  m = m || MODALS[MODALS.length - 1]; if (!m) return;
  const i = MODALS.indexOf(m); if (i >= 0) MODALS.splice(i, 1);
  m.el.remove(); if (!MODALS.length) document.body.style.overflow = '';
  if (m.onClose) m.onClose();
}
const modalOf = el => MODALS.find(m => m.el === el.closest('.mback'));
function confirmBox(title, msg, o) {
  o = o || {};
  return new Promise(res => {
    let ans = false;
    openModal({ title: title, body: '<p class="sub">' + msg + '</p>', foot: '<button class="btn" data-act="modal-close">Batal</button><button class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" data-act="cf-yes">' + esc(o.ok || 'Ya, lanjutkan') + '</button>', onClose: () => res(ans), onOpen: m => { m._yes = () => { ans = true; m.close(); }; } });
  });
}
ACT['modal-close'] = el => closeModal(modalOf(el));
ACT['cf-yes'] = el => { const m = modalOf(el); if (m && m._yes) m._yes(); };
function formVals(root) {
  const o = {};
  $$('[name]', root).forEach(e => { o[e.name] = e.type === 'checkbox' ? (e.checked ? 1 : 0) : e.value; });
  return o;
}
function fieldErr(el, msg) {
  el.classList.add('err'); const p = el.closest('.field') || el.parentElement; let m = $('.err-msg', p);
  if (!m) { m = document.createElement('div'); m.className = 'err-msg'; p.appendChild(m); }
  m.innerHTML = ic('alert', 14) + esc(msg); el.focus();
  el.addEventListener('input', () => { el.classList.remove('err'); if (m) m.remove(); }, { once: true });
}
function emptyState(icon, title, text, cta) {
  return '<div class="empty"><div class="ill">' + ic(icon, 32) + '</div><div class="b" style="color:var(--text)">' + esc(title) + '</div><div class="md">' + esc(text || '') + '</div>' + (cta || '') + '</div>';
}
const skelRows = n => Array.from({ length: n || 4 }, () => '<div class="skel" style="height:56px;margin:8px 0"></div>').join('');
function beep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 1100; g.gain.value = .06; o.start(); setTimeout(() => { o.stop(); a.close(); }, 90); } catch (e) {} }
function openLink(url) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
function waNumber(p) { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '62' + d.slice(1); return d; }
function waLink(phone, text) { return 'https://wa.me/' + waNumber(phone) + '?text=' + encodeURIComponent(text); }

/* ---------- Pustaka eksternal: dimuat malas + prefetch saat idle ---------- */
const LIBS = {
  chart: 'https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js',
  xlsx: 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  jspdf: ['https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js', 'https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.3/dist/jspdf.plugin.autotable.min.js'],
  barcode: 'https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js',
  qr: 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js',
  scan: 'https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js'
};
const libP = {};
function lib(name) {
  if (libP[name]) return libP[name];
  libP[name] = [].concat(LIBS[name]).reduce((p, u) => p.then(() => new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = u; s.onload = res;
    s.onerror = () => { delete libP[name]; rej(new Error('Gagal memuat pustaka. Periksa koneksi internet.')); };
    document.head.appendChild(s);
  })), Promise.resolve());
  return libP[name];
}
function prefetchLibs() { const f = () => ['chart', 'barcode', 'jspdf', 'xlsx'].forEach(n => lib(n).catch(() => {})); ('requestIdleCallback' in window) ? requestIdleCallback(f, { timeout: 9000 }) : setTimeout(f, 5000); }

/* ---------- Periode (dipakai Riwayat, Laporan, Mekanik, Pengeluaran) ---------- */
const PERIODS = [['hari', 'Hari Ini'], ['kemarin', 'Kemarin'], ['7', '7 Hari'], ['bulan', 'Bulan Ini'], ['bulanlalu', 'Bulan Lalu'], ['kustom', 'Kustom']];
function periodRange(k, f, t) {
  const d = todayStr();
  if (k === 'kemarin') return { from: addDays(d, -1), to: addDays(d, -1) };
  if (k === '7') return { from: addDays(d, -6), to: d };
  if (k === 'bulan') return { from: d.slice(0, 8) + '01', to: d };
  if (k === 'bulanlalu') { const first = d.slice(0, 8) + '01', last = addDays(first, -1); return { from: last.slice(0, 8) + '01', to: last }; }
  if (k === 'kustom') return { from: f || d, to: t || d };
  return { from: d, to: d };
}
function periodBar(id, st) {
  return '<div class="chips" data-per="' + id + '">' + PERIODS.map(p => '<button class="chip' + (st.k === p[0] ? ' on' : '') + '" data-act="per" data-id="' + id + '" data-k="' + p[0] + '">' + p[1] + '</button>').join('') + '</div>' +
    '<div class="row wrap ' + (st.k === 'kustom' ? '' : 'hide') + '" data-perc="' + id + '" style="margin:4px 0 8px"><div class="field"><label>Dari tanggal</label><input class="inp" type="date" data-chg="per-date" data-id="' + id + '" data-w="f" value="' + esc(st.f || todayStr()) + '"></div><div class="field"><label>Sampai tanggal</label><input class="inp" type="date" data-chg="per-date" data-id="' + id + '" data-w="t" value="' + esc(st.t || todayStr()) + '"></div></div>';
}
const PER = {}; // id -> {k,f,t,cb}
ACT['per'] = el => { const s = PER[el.dataset.id]; s.k = el.dataset.k; $$('[data-per="' + el.dataset.id + '"] .chip').forEach(c => c.classList.toggle('on', c.dataset.k === s.k)); const c = $('[data-perc="' + el.dataset.id + '"]'); if (c) c.classList.toggle('hide', s.k !== 'kustom'); if (s.k !== 'kustom') s.cb(); };
CHG['per-date'] = el => { const s = PER[el.dataset.id]; s[el.dataset.w] = el.value; if (s.f && s.t && s.f <= s.t) s.cb(); else if (s.f > s.t) toast('Tanggal awal harus sebelum tanggal akhir.', 'warn'); };

/* ---------- Data dari server -> state ---------- */
function parseCust(c) { let v = []; try { v = JSON.parse(c.kendaraan || '[]'); } catch (e) {} c.veh = v; c._s = (c.nama + ' ' + (c.hp || '') + ' ' + v.map(x => x.plat + ' ' + x.motor).join(' ')).toLowerCase(); return c; }
function indexProducts() {
  S.pMap = {}; S.pCode = {};
  S.products.forEach(p => { p.stok = num(p.stok); p.hargaJual = num(p.hargaJual); if (p.hargaBeli !== undefined) p.hargaBeli = num(p.hargaBeli); p.stokMin = num(p.stokMin); p.stokMax = num(p.stokMax); p._s = (p.nama + ' ' + p.kode + ' ' + (p.merek || '') + ' ' + (p.kategori || '')).toLowerCase(); S.pMap[p.id] = p; S.pCode[String(p.kode).toLowerCase()] = p; });
}
function applyBoot(d) {
  S.raw = d; S.cfg = d.cfg || {}; S.user = d.user || S.user;
  S.products = d.products || []; indexProducts();
  S.services = (d.services || []).filter(s => num(s.aktif, 1) !== 0); S.customers = (d.customers || []).map(parseCust);
  S.mechAll = d.mechanics || []; S.mechanics = S.mechAll.filter(m => num(m.aktif, 1) !== 0);
  S.wos = d.wos || []; S.today = d.today || {}; S.sv = d.sv || ''; S.shift = d.shift || null;
  // Selaraskan jam klien dengan zona waktu server agar "hari ini" konsisten di semua perangkat
  if (d.serverTime && d.serverTime !== (S._st || '')) { const t = new Date(String(d.serverTime).replace(' ', 'T')).getTime(); if (isFinite(t)) { S.clockOff = t - Date.now(); ls.set('kb_clockoff', S.clockOff); S._st = d.serverTime; } }
}
const saveCache = () => { if (S.raw) ls.set('kb_boot', S.raw); };
const stState = p => p.stok <= 0 ? 'habis' : (p.stok <= p.stokMin ? 'menipis' : (p.stokMax > 0 && p.stok > p.stokMax ? 'over' : 'aman'));
const activeProducts = () => S.products.filter(p => num(p.aktif, 1) !== 0);
const lowProducts = () => activeProducts().filter(p => p.stok <= p.stokMin);
function applyStock(ups) { (ups || []).forEach(u => { const p = S.pMap[u.id]; if (p) p.stok = num(u.stok); }); }
function stockPill(p) {
  const s = stState(p);
  return s === 'habis' ? '<span class="badge b-bad">Habis</span>' : s === 'menipis' ? '<span class="badge b-warn">' + ic('alert', 12) + 'Menipis</span>' : s === 'over' ? '<span class="badge b-info">Menumpuk</span>' : '<span class="badge b-ok">Aman</span>';
}
function thumb(url, size) {
  return '<div class="thumb"' + (size ? ' style="width:' + size + 'px;height:' + size + 'px"' : '') + '>' + ic('package', 22) + (url ? '<img src="' + esc(url) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + '</div>';
}

/* ---------- Total keranjang (identik dengan server) ---------- */
function calcTotals(items, diskon) {
  let jasa = 0, part = 0, qtyPart = 0;
  items.forEach(it => { const s = it.qty * it.harga; if (it.tipe === 'jasa') jasa += s; else { part += s; qtyPart += it.qty; } });
  const sub = jasa + part, dv = Math.max(0, num(diskon && diskon.val));
  const d = diskon && diskon.type === 'pct' ? Math.round(sub * Math.min(100, dv) / 100) : Math.min(sub, Math.round(dv));
  const dpp = sub - d, ppnOn = num(S.cfg.PPN_AKTIF, 1), ppn = ppnOn ? Math.round(dpp * num(S.cfg.PPN_PERSEN, 11) / 100) : 0;
  return { jasa: jasa, part: part, qtyPart: qtyPart, sub: sub, diskon: d, dpp: dpp, ppn: ppn, total: dpp + ppn, count: items.reduce((a, i) => a + i.qty, 0) };
}

/* ---------- Tema ---------- */
function setThemeIcons() { const dark = document.documentElement.getAttribute('data-theme') === 'dark'; ['themeIc', 'themeIc2'].forEach(id => { const e = $('#' + id); if (e) e.innerHTML = ic(dark ? 'sun' : 'moon', 20); }); }
ACT['theme'] = () => { const n = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', n); try { localStorage.setItem('kb_theme', n); } catch (e) {} setThemeIcons(); if (S.page === 'laporan' && typeof renderCharts === 'function') renderCharts(); };

/* ---------- Navigasi SPA (0 ms: hanya tampil/sembunyi) ---------- */
function navItemHTML(id) {
  const p = PAGES[id], low = id === 'produk' ? lowProducts().length : 0;
  return '<button class="navitem" data-go="' + id + '" data-page="' + id + '">' + ic(p.icon, 20) + '<span>' + esc(p.title) + '</span>' + (p.key ? '<span class="kbd">' + p.key + '</span>' : '') + (low ? '<span class="cnt">' + low + '</span>' : '') + '</button>';
}
function buildNav() {
  const ids = Object.keys(PAGES).filter(canPage);
  $('#navDesk').innerHTML = ids.map(navItemHTML).join(''); $('#navMob').innerHTML = ids.map(navItemHTML).join('');
  const main = ['home', 'kasir', 'produk', 'riwayat'].filter(canPage);
  $('#bnav').innerHTML = main.map(id => '<button data-go="' + id + '" data-page="' + id + '" aria-label="' + esc(PAGES[id].title) + '">' + ic(PAGES[id].icon, 24) + '<span>' + esc(id === 'home' ? 'Beranda' : id === 'produk' ? 'Stok' : id === 'kasir' ? 'Kasir' : 'Riwayat') + '</span></button>').join('') + '<button data-act="drawer" aria-label="Menu lainnya">' + ic('menu', 24) + '<span>Menu</span></button>';
  hydrate();
}
function updateLowBadge() { const n = lowProducts().length; $$('.navitem[data-page="produk"]').forEach(b => { let c = $('.cnt', b); if (n) { if (!c) { c = document.createElement('span'); c.className = 'cnt'; b.appendChild(c); } c.textContent = n; } else if (c) c.remove(); }); }
function go(page, o) {
  o = o || {};
  if (!S.user) return;
  if (!canPage(page)) { toast('Anda tidak memiliki akses ke halaman ini.', 'warn'); return; }
  if (S.page && S.page !== page && !o.noHist) S.nav.push(S.page);
  S.page = page;
  $$('.page').forEach(p => p.classList.toggle('active', p.id === 'pg-' + page));
  $$('[data-page]').forEach(b => b.classList.toggle('on', b.dataset.page === page));
  const t = PAGES[page].title;
  $('#mTitle').textContent = t; $('#tbPage').textContent = t;
  $('#mBack').classList.toggle('hide', page === 'home'); $('#mMenu').classList.toggle('hide', page !== 'home');
  window.scrollTo(0, 0);
  const r = PAGE_RENDER[page]; if (r) r();
  if (!o.noHist) { try { history.pushState({ p: page }, ''); } catch (e) {} }
}
const PAGE_RENDER = {}, PAGE_REFRESH = {};
ACT['back'] = () => { const p = S.nav.pop(); go(p || 'home', { noHist: true }); };
window.addEventListener('popstate', () => { if (MODALS.length) { closeModal(); try { history.pushState({ p: S.page }, ''); } catch (e) {} return; } if (S.nav.length) ACT.back(); else try { history.pushState({ p: S.page }, ''); } catch (e) {} });
const drawer = open => { $('#drawer').classList.toggle('open', open); $('#drawerBack').classList.toggle('open', open); };
ACT['drawer'] = () => drawer(true); ACT['drawer-close'] = () => drawer(false);
ACT['goto'] = el => { drawer(false); go(el.dataset.p); };

/* ---------- Event delegation tunggal ---------- */
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { drawer(false); go(g.dataset.go); return; }
  const a = e.target.closest('[data-act]'); if (!a) return;
  const fn = ACT[a.dataset.act]; if (fn) fn(a, e);
});
document.addEventListener('input', e => { const t = e.target.closest('[data-inp]'); if (t && INP[t.dataset.inp]) INP[t.dataset.inp](t, e); });
document.addEventListener('change', e => { const t = e.target.closest('[data-chg]'); if (t && CHG[t.dataset.chg]) CHG[t.dataset.chg](t, e); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && MODALS.length) { closeModal(); return; }
  if (!S.user || e.ctrlKey || e.metaKey) return;
  if (e.key === 'F9') { e.preventDefault(); if (S.page === 'kasir') ACT['pos-pay'](); else go('kasir'); }
  else if (e.key === 'F6' && S.page === 'kasir') { e.preventDefault(); ACT['pos-hold'](); }
  else if (e.key === 'F2' && S.page === 'produk' && isAdm()) { e.preventDefault(); ACT['prod-new'](); }
});

/* ---------- Outbox: sinkron latar belakang (optimistic UI) ---------- */
let flushing = false;
const saveOutbox = () => { ls.set('kb_outbox', S.outbox); ls.set('kb_ltrx', S.localTrx.slice(-40)); };
function enqueueTrx(payload, local) { S.outbox.push(payload); S.localTrx.push(local); saveOutbox(); updateChips(); flushOutbox(); }
async function flushOutbox() {
  if (flushing || !S.token || !S.online) return;
  flushing = true; S.syncing = true; updateChips();
  while (S.outbox.length) {
    const p = S.outbox[0];
    try {
      const r = await api('saveTrx', p);
      S.outbox.shift(); applyStock(r.stockUpdates);
      const i = S.localTrx.findIndex(t => t.id === p.id); if (i >= 0) S.localTrx[i] = Object.assign({}, r.trx, { items: r.items, synced: true });
      if (r.customer) { const c = parseCust(r.customer), k = S.customers.findIndex(x => x.id === c.id); if (k >= 0) S.customers[k] = c; else S.customers.unshift(c); }
      if (r.wo) { const k = S.wos.findIndex(x => x.id === r.wo.id); if (k >= 0) S.wos[k] = r.wo; }
      saveOutbox();
    } catch (e) {
      if (['NET', 'AUTH', 'SERVER_BUSY', 'CONFIG'].indexOf(e.code) >= 0) break; // simpan di antrean, coba lagi
      S.outbox.shift(); S.localTrx = S.localTrx.filter(t => t.id !== p.id); saveOutbox();
      // kembalikan stok lokal yang sudah dipotong secara optimistik
      p.items.forEach(it => { if (it.tipe === 'produk' && S.pMap[it.itemId]) S.pMap[it.itemId].stok += it.qty; });
      openModal({ title: 'Transaksi gagal disimpan', staticBack: true, body: '<div class="err-banner">' + ic('alert', 18) + '<div><b>' + esc(p.id) + '</b> ditolak server:<br>' + esc(e.message) + '<br><br>Stok lokal sudah dikembalikan. Silakan cek keranjang dan ulangi bila perlu.</div></div>', foot: '<button class="btn btn-primary" data-act="modal-close">Mengerti</button>' });
    }
  }
  flushing = false; S.syncing = false; updateChips(); refreshView();
  if (!S.outbox.length) pulse(true);
}
function refreshView() { if (S.page && PAGE_REFRESH[S.page]) PAGE_REFRESH[S.page](); updateLowBadge(); }

/* ---------- Pulse: sinkron stok, WO, ringkasan hari ini ---------- */
async function pulse(force) {
  if (!S.token || !S.online || (document.hidden && !force) || S.outbox.length || flushing) return;
  try {
    const d = await api('pulse', { sv: S.sv });
    if (d.stocks) d.stocks.forEach(x => { const p = S.pMap[x[0]]; if (p) p.stok = num(x[1]); });
    S.sv = d.sv; S.wos = d.wos; S.today = d.today; refreshView();
  } catch (e) {}
}

/* ---------- Indikator status ---------- */
const camOK = () => ('BarcodeDetector' in window) || !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
function updateChips() {
  const on = S.online;
  const n = $('#chipNet'); if (n) { n.innerHTML = '<span class="dot ' + (on ? 'ok' : 'bad') + '"></span><span>' + (on ? 'Online' : 'Offline') + '</span>'; }
  const sy = S.syncing || S.outbox.length > 0;
  const cs = $('#chipSync'); if (cs) { cs.classList.toggle('hide', !sy); $('#chipSyncT').textContent = S.outbox.length ? 'Menyinkron (' + S.outbox.length + ')' : 'Menyinkron'; }
  const ms = $('#mSync'); if (ms) ms.classList.toggle('hide', !sy);
  const cc = $('#chipCam'); if (cc) cc.innerHTML = '<span class="dot ' + (camOK() ? 'ok' : 'warn') + '"></span><span>Pemindai: ' + (camOK() ? 'Siap' : 'Tidak ada') + '</span>';
  const ln = $('#lgNet'); if (ln) { ln.textContent = on ? 'Koneksi internet: tersambung' : 'Koneksi internet: terputus'; $('#lgDotNet').className = 'dot ' + (on ? 'ok' : 'bad'); $('#lgCam').textContent = camOK() ? 'Pemindai kamera: siap' : 'Pemindai kamera: tidak didukung'; $('#lgDotCam').className = 'dot ' + (camOK() ? 'ok' : 'warn'); }
}
window.addEventListener('online', () => { S.online = true; updateChips(); flushOutbox(); pulse(true); toast('Kembali online. Menyinkronkan data…', 'ok'); });
window.addEventListener('offline', () => { S.online = false; updateChips(); toast('Anda offline. Transaksi tetap tersimpan di perangkat dan dikirim saat online.', 'warn', 5000); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.token) pulse(true); });


/* ==========================================================================
   AUTH · BOOT · SHELL
   ========================================================================== */
function stopTimers() { S.timers.forEach(clearInterval); S.timers = []; }
function showLogin(msg) {
  stopTimers(); $('#app').classList.add('hide'); $('#login').classList.remove('hide');
  const b = $('#lgErr'); if (msg) { b.innerHTML = ic('alert', 18) + '<div>' + esc(msg) + '</div>'; b.classList.remove('hide'); } else b.classList.add('hide');
  updateChips(); setTimeout(() => { const u = $('#lgUser'); if (u && !u.value) u.focus(); }, 50);
}
function authExpired() {
  if (!S.token) return;
  S.token = ''; ls.del('kb_token'); ls.del('kb_boot'); S.user = null; closeAllModals();
  showLogin('Sesi berakhir. Silakan masuk kembali.');
}
function closeAllModals() { while (MODALS.length) closeModal(); }
function brandMark(el) { if (!el) return; const l = S.cfg && S.cfg.LOGO; el.innerHTML = l ? '<img src="' + esc(l) + '" alt="Logo" referrerpolicy="no-referrer" onerror="this.remove()">' : ic('wrench', 22); }
function userUI() {
  const u = S.user || {}, nm = (S.cfg && S.cfg.NAMA_BENGKEL) || 'Kasir Bengkel';
  $('#sbName').textContent = nm; $('#dwName').textContent = nm; $('#tbBiz').textContent = nm; $('#dwUser').textContent = (u.nama || '') + ' · ' + roleLabel(u.peran);
  $('#sfName').textContent = u.nama || ''; $('#sfRole').textContent = 'ID: ' + (u.username || '').toUpperCase(); $('#tbRole').textContent = roleLabel(u.peran);
  $('#tbAvatar').textContent = initials(u.nama); $('#sfShift').textContent = 'SHIFT ' + (S.shift ? String(S.shift.buka).slice(11, 16) : '');
  $('#mShift').classList.remove('hide'); document.title = nm + ' — Kasir';
  ['sbMark', 'dwMark', 'lgMark'].forEach(id => brandMark($('#' + id)));
}
function startApp() {
  $('#login').classList.add('hide'); $('#app').classList.remove('hide');
  buildNav(); userUI(); hydrate(); setThemeIcons(); updateChips();
  S.nav = []; S.page = '';
  go(canPage(ls.get('kb_page', 'home')) ? ls.get('kb_page', 'home') : 'home', { noHist: true });
  try { history.replaceState({ p: S.page }, ''); } catch (e) {}
  stopTimers();
  S.timers.push(setInterval(pulseAdaptif, 10000));
  S.timers.push(setInterval(() => { const c = $('#clock'); if (c) c.textContent = new Date(Date.now() + (S.clockOff || 0)).toLocaleTimeString('id-ID', { hour12: false }); }, 1000));
  S.timers.push(setInterval(() => flushOutbox(), 15000));
  prefetchLibs(); flushOutbox();
}
async function refreshBoot() {
  try { const d = await api('boot'); applyBoot(d); saveCache(); buildNav(); userUI(); hydrate(); refreshView(); } catch (e) { if (e.code === 'NET') updateChips(); }
}
async function doLogin(e) {
  e.preventDefault();
  const user = $('#lgUser').value.trim(), pass = $('#lgPass').value;
  if (!user || !pass) { return showLogin('Username dan kata sandi wajib diisi.'); }
  try {
    const d = await busy($('#lgBtn'), () => api('login', { username: user, password: pass, float: num($('#lgFloat').value) }));
    S.token = d.token; ls.set('kb_token', d.token); S.user = d.user; applyBoot(d.boot); saveCache();
    $('#lgPass').value = ''; startApp(); toast('Selamat datang, ' + d.user.nama + '.', 'ok');
  } catch (err) { showLogin(err.message); }
}
ACT['logout'] = () => {
  drawer(false);
  const pend = S.outbox.length;
  openModal({
    title: 'Tutup shift / keluar', body: (pend ? '<div class="warn-banner" style="margin-bottom:12px">' + ic('alert', 18) + '<div>Ada ' + pend + ' transaksi yang belum tersinkron. Pastikan koneksi aktif sebelum keluar.</div></div>' : '') +
      '<div class="field"><label>Uang di laci kas saat ini (opsional, untuk selisih kas)</label><div class="inp-pre"><span>Rp</span><input class="inp" id="lgOut" inputmode="numeric" placeholder="0"></div></div>',
    foot: '<button class="btn" data-act="logout-only">Keluar saja</button><button class="btn btn-primary" data-act="logout-close">Tutup Shift &amp; Keluar</button>'
  });
};
async function doLogout(close, btn) {
  if (S.outbox.length && S.online) await flushOutbox();
  if (close) {
    const v = $('#lgOut') ? $('#lgOut').value : '';
    const r = await busy(btn, () => api('closeShift', { uangAkhir: v === '' ? undefined : num(v) }).catch(() => null));
    if (r && r.expected !== undefined) toast('Shift ditutup. Selisih kas: ' + rp(r.selisih), r.selisih === 0 ? 'ok' : 'warn', 6000);
  }
  api('logout').catch(() => {});
  S.token = ''; ls.del('kb_token'); ls.del('kb_boot'); ls.del('kb_cart'); S.user = null; closeAllModals(); showLogin('');
}
ACT['logout-close'] = el => doLogout(true, el); ACT['logout-only'] = el => doLogout(false, el);

/* ==========================================================================
   BERANDA (Control Desk)
   ========================================================================== */
PAGE_RENDER.home = renderHome; PAGE_REFRESH.home = renderHome;
const WO_ACTIVE = ['Dikerjakan', 'Menunggu Part', 'Siap Bayar'];
const woItems = w => { try { return JSON.parse(w.items || '[]'); } catch (e) { return []; } };
const woEst = w => woItems(w).reduce((a, i) => a + num(i.qty, 1) * num(i.harga), 0);
const woBadge = s => ({ 'Dikerjakan': '<span class="badge b-info">Dikerjakan</span>', 'Menunggu Part': '<span class="badge b-warn">Menunggu Sparepart</span>', 'Siap Bayar': '<span class="badge b-ok">Selesai · Siap Kasir</span>', 'Antre': '<span class="badge b-mute">Antre</span>', 'Selesai': '<span class="badge b-ok">Selesai</span>', 'Batal': '<span class="badge b-bad">Batal</span>' }[s] || '');
function renderHome() {
  const el = $('#pg-home'); if (!el) return;
  const t = S.today || {}, d = todayStr(), low = lowProducts(), nBay = num(S.cfg.JUMLAH_BAY, 4) || 4;
  const wos = S.wos || [];
  const inBay = b => wos.find(w => String(w.bay) === String(b) && WO_ACTIVE.indexOf(w.status) >= 0);
  const antre = wos.filter(w => w.status === 'Antre');
  const selesai = wos.filter(w => w.status === 'Selesai' && String(w.updatedAt).slice(0, 10) === d).length, jalan = wos.filter(w => WO_ACTIVE.indexOf(w.status) >= 0).length;
  const unit = selesai + jalan + antre.length;
  const siap = wos.filter(w => w.status === 'Siap Bayar');
  const share = (t.jasa + t.part) ? Math.round(t.part * 100 / (t.jasa + t.part)) : 0;
  const mekName = id => { const m = S.mechAll.find(x => x.id === id); return m ? m.nama : '—'; };
  let bays = '';
  for (let i = 1; i <= nBay; i++) {
    const w = inBay(i);
    if (!w) { bays += '<div class="card bay empty-bay"><div class="row between sm" style="width:100%"><b class="mono">BAY-' + pad(i) + '</b><span class="badge b-mute">Tersedia</span></div><div class="ill" style="width:56px;height:56px;border-radius:50%;background:var(--canvas);display:flex;align-items:center;justify-content:center">' + ic('upload', 24) + '</div><div class="b" style="color:var(--text)">Bay kosong</div><div class="sm">Siap menerima unit baru</div><button class="btn btn-primary btn-sm btn-block" data-act="wo-new" data-bay="' + i + '">' + ic('plus', 16) + 'Masukkan Motor ke Bay</button></div>'; continue; }
    const act = w.status === 'Siap Bayar' ? '<button class="btn btn-sm btn-block" style="background:var(--ok-bg);color:var(--ok-tx);border-color:transparent" data-act="wo-kasir" data-id="' + esc(w.id) + '">' + ic('calc', 16) + 'Kirim ke Kasir POS</button>'
      : w.status === 'Menunggu Part' ? '<button class="btn btn-sm btn-block" data-act="wo-status" data-id="' + esc(w.id) + '" data-s="Dikerjakan">' + ic('package', 16) + 'Part Sudah Ada · Lanjutkan</button>'
        : '<button class="btn btn-sm btn-block" data-act="wo-status" data-id="' + esc(w.id) + '" data-s="Siap Bayar">' + ic('check', 16) + 'Tandai Selesai</button>';
    bays += '<div class="card bay" data-act="wo-edit" data-id="' + esc(w.id) + '"><div class="row between"><b class="mono sm">BAY-' + pad(i) + '</b>' + woBadge(w.status) + '</div><div class="row between"><span class="plate">' + esc(w.plat) + '</span><span class="tag">' + esc(w.no) + '</span></div><div><div class="b">' + esc(w.motor || 'Kendaraan') + '</div><div class="sm sub" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + esc(w.keluhan || woItems(w).map(x => x.nama).join(' + ') || '—') + '</div></div><div class="grow"></div><div class="row between sm"><span class="muted">' + ic('user', 14) + ' ' + esc(mekName(w.mekanikId)) + '</span><span class="mono b">' + num(w.progress) + '%</span></div><div class="progress"><i style="width:' + num(w.progress) + '%"></i></div><div>' + act + '</div></div>';
  }
  const menu = Object.keys(PAGES).filter(p => canPage(p) && p !== 'home').map(p => '<button data-go="' + p + '"><span class="ico">' + ic(PAGES[p].icon, 22) + '</span>' + esc(PAGES[p].title.replace(' & Analitik', '').replace('Buku ', '').replace('Riwayat Transaksi', 'Riwayat').replace(' & Motor', '').replace(' & Komisi', '')) + '</button>').join('');
  el.innerHTML =
    '<div class="card hero"><div class="row" style="gap:12px"><div class="brand-mark" style="background:var(--primary-soft);color:var(--primary)">' + ic('store', 24) + '</div><div><div class="row wrap" style="gap:8px"><h2 style="font-size:20px;font-weight:700">Control Desk</h2><span class="badge b-ok">LIVE</span></div><div class="sub md">Antrean servis, status bay, dan kasir hari ini.</div></div></div><div class="acts"><button class="btn" data-act="sync">' + ic('refresh', 18) + 'Sinkron</button><button class="btn btn-soft" data-go="kasir">' + ic('calc', 18) + 'Kasir POS <span class="kbd" style="background:rgba(31,91,181,.15)">F9</span></button><button class="btn btn-primary" data-act="wo-new">' + ic('plus', 18) + 'Buka Work Order</button></div></div>' +
    '<div class="menu-grid">' + menu + '</div>' +
    '<div class="kpis">' +
    '<div class="card kpi"><div class="row between"><span class="l">Omzet hari ini</span>' + ic('trend', 18) + '</div><div class="v">' + rp(t.omzet) + '</div><div class="s">' + fmt(t.trx) + ' transaksi · PPN ' + rp(t.ppn) + '</div></div>' +
    '<div class="card kpi"><div class="row between"><span class="l">Unit motor diservis</span>' + ic('bike', 18) + '</div><div class="v">' + unit + ' <span class="md muted b">unit</span></div><div class="row wrap" style="gap:4px"><span class="badge b-ok">' + selesai + ' selesai</span><span class="badge b-info">' + jalan + ' jalan</span><span class="badge b-mute">' + antre.length + ' antre</span></div></div>' +
    '<div class="card kpi"><div class="row between"><span class="l">Penjualan sparepart</span>' + ic('package', 18) + '</div><div class="v">' + rp(t.part) + '</div><div class="s">' + fmt(t.qtyPart) + ' item part keluar · ' + share + '% dari penjualan</div></div>' +
    '<div class="card kpi" style="' + (low.length ? 'background:var(--warn-bg)' : '') + '"><div class="row between"><span class="l" style="color:var(--warn-tx)">Peringatan stok</span>' + ic('alert', 18) + '</div><div class="v">' + low.length + ' <span class="md b">SKU menipis</span></div><div class="s">' + esc(low.slice(0, 2).map(p => p.nama).join(', ') || 'Semua stok aman') + '</div>' + (low.length ? '<button class="btn btn-sm" data-act="low-stock">Lihat Stok ' + ic('arrow', 14) + '</button>' : '') + '</div></div>' +
    '<div class="row between" style="margin:8px 0 10px"><h3 style="font-size:17px;font-weight:700">' + ic('wrench', 20) + ' Live Pit-Bay Status <span class="muted md" style="font-weight:500">(' + nBay + ' bay)</span></h3><span class="sm muted"><span class="dot ok"></span> Terisi ' + jalan + ' · <span class="dot"></span> Kosong ' + Math.max(0, nBay - jalan) + '</span></div>' +
    '<div class="bays">' + bays + '</div>' +
    (antre.length ? '<div class="card" style="margin-bottom:16px"><div class="card-h"><h3>Antrean (' + antre.length + ')</h3></div>' + antre.map(w => '<div class="row between wrap" style="padding:8px 0;border-top:1px dashed var(--border)"><div class="row"><span class="plate">' + esc(w.plat) + '</span><span class="md">' + esc(w.motor || '') + ' · ' + esc(w.keluhan || '') + '</span></div><button class="btn btn-sm" data-act="wo-edit" data-id="' + esc(w.id) + '">Atur &amp; masukkan bay</button></div>').join('') + '</div>' : '') +
    '<div class="card flat"><div style="padding:16px 16px 8px" class="row between wrap"><div><h3 style="font-size:17px;font-weight:700">' + ic('cash', 20) + ' Siap Bayar &amp; Antrean Kasir</h3><div class="sub sm">Work order selesai pengerjaan yang siap ditagihkan.</div></div><span class="badge b-info">' + siap.length + ' menunggu pembayaran</span></div>' +
    (siap.length ? '<div class="tbl">' + siap.map(w => '<div class="trow home-row" style="grid-template-columns:1fr auto"><div class="home-cells">' + '<span class="tag">' + esc(w.no) + '</span> <span class="plate">' + esc(w.plat) + '</span><div class="md b" style="margin-top:4px">' + esc(w.pelanggan || 'Umum') + '</div><div class="sm sub">' + esc(w.keluhan || woItems(w).map(x => x.nama).join(' + ')) + '</div><div class="sm muted">' + esc(mekName(w.mekanikId)) + ' · <span class="mono b">' + rp(woEst(w)) + '</span></div></div><button class="btn btn-primary btn-sm" data-act="wo-kasir" data-id="' + esc(w.id) + '">Proses ke Kasir</button></div>').join('') + '</div>' : emptyState('ok', 'Tidak ada tagihan menunggu', 'Work order yang ditandai selesai akan muncul di sini.')) +
    '<div class="pager"><span class="sm muted">' + ic('refresh', 14) + ' Autoupdate otomatis</span><span class="sm">Estimasi antrean: <b class="mono">' + rp(siap.reduce((a, w) => a + woEst(w), 0)) + '</b></span></div></div>';
}
ACT['sync'] = el => busy(el, async () => { await refreshBoot(); toast('Data tersinkron.', 'ok'); });
ACT['low-stock'] = () => { PROD.status = 'menipis'; PROD.page = 1; go('produk'); };

/* ---------- Work Order ---------- */
async function woSave(p, local) {
  const idx = p.id ? S.wos.findIndex(w => w.id === p.id) : -1, prev = idx >= 0 ? Object.assign({}, S.wos[idx]) : null;
  let tmp = null;
  if (idx >= 0) Object.assign(S.wos[idx], local || p);
  else { tmp = Object.assign({ id: 'tmp' + uid(), no: 'WO-…', status: p.bay ? 'Dikerjakan' : 'Antre', progress: 0, items: '[]', createdAt: nowStr(), updatedAt: nowStr() }, local || p); S.wos.unshift(tmp); }
  refreshView();
  try {
    const w = await api('saveWO', p);
    const i = S.wos.findIndex(x => x.id === (tmp ? tmp.id : p.id)); if (i >= 0) S.wos[i] = w; else S.wos.unshift(w);
    refreshView(); return w;
  } catch (e) {
    if (tmp) S.wos = S.wos.filter(x => x.id !== tmp.id); else if (prev && idx >= 0) S.wos[idx] = prev;
    refreshView(); if (e.code !== 'AUTH') toast(e.message, 'err'); return null;
  }
}
ACT['wo-status'] = el => { const id = el.dataset.id, s = el.dataset.s, local = { status: s }; if (s === 'Siap Bayar') local.progress = 100; woSave({ id: id, status: s }, local); };
ACT['wo-new'] = el => woForm(null, el && el.dataset.bay);
ACT['wo-edit'] = el => woForm(S.wos.find(w => w.id === el.dataset.id));
function datalists() {
  return '<datalist id="dlPlat">' + S.customers.flatMap(c => c.veh.map(v => '<option value="' + esc(v.plat) + '">' + esc(c.nama) + ' · ' + esc(v.motor || '') + '</option>')).slice(0, 800).join('') + '</datalist><datalist id="dlNama">' + S.customers.slice(0, 800).map(c => '<option value="' + esc(c.nama) + '"></option>').join('') + '</datalist>';
}
function custByPlat(plat) { plat = String(plat || '').trim().toUpperCase(); if (!plat) return null; for (const c of S.customers) { const v = c.veh.find(x => String(x.plat).toUpperCase() === plat); if (v) return { c: c, v: v }; } return null; }
function mekOptions(sel) { return '<option value="">— Pilih mekanik —</option>' + S.mechanics.map(m => '<option value="' + esc(m.id) + '"' + (m.id === sel ? ' selected' : '') + '>' + esc(m.nama) + '</option>').join(''); }
function woForm(w, bay) {
  const nBay = num(S.cfg.JUMLAH_BAY, 4) || 4, items = w ? woItems(w) : [];
  const used = {}; (S.wos || []).forEach(x => { if (WO_ACTIVE.indexOf(x.status) >= 0 && (!w || x.id !== w.id)) used[x.bay] = x.plat; });
  let bayOpts = '<option value="">Antre (belum masuk bay)</option>';
  for (let i = 1; i <= nBay; i++) bayOpts += '<option value="' + i + '"' + (used[i] ? ' disabled' : '') + (String(w ? w.bay : bay || '') === String(i) ? ' selected' : '') + '>Bay ' + i + (used[i] ? ' — terisi (' + esc(used[i]) + ')' : '') + '</option>';
  const statuses = ['Antre', 'Dikerjakan', 'Menunggu Part', 'Siap Bayar', 'Batal'];
  const m = openModal({
    title: w ? 'Work Order ' + w.no : 'Work Order Baru', size: 'lg',
    body: datalists() + '<form id="woForm" class="form-grid c2" autocomplete="off" onsubmit="return false">' +
      '<div class="field"><label>Plat kendaraan *</label><input class="inp mono" name="plat" list="dlPlat" value="' + esc(w ? w.plat : '') + '" style="text-transform:uppercase" required></div>' +
      '<div class="field"><label>Nama pelanggan</label><input class="inp" name="pelanggan" list="dlNama" value="' + esc(w ? w.pelanggan : '') + '"></div>' +
      '<div class="field"><label>No. HP</label><input class="inp" name="hp" inputmode="tel" value="' + esc(w ? w.hp : '') + '"></div>' +
      '<div class="field"><label>Motor</label><input class="inp" name="motor" placeholder="Mis. Honda Vario 160" value="' + esc(w ? w.motor : '') + '"></div>' +
      '<div class="field"><label>Odometer (KM)</label><input class="inp" name="km" inputmode="numeric" value="' + esc(w ? w.km : '') + '"></div>' +
      '<div class="field"><label>Mekanik</label><select class="sel" name="mekanikId">' + mekOptions(w ? w.mekanikId : '') + '</select></div>' +
      '<div class="field"><label>Bay / Lift</label><select class="sel" name="bay">' + bayOpts + '</select></div>' +
      (w ? '<div class="field"><label>Status</label><select class="sel" name="status">' + statuses.map(s => '<option' + (s === w.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div>' : '') +
      '<div class="field span2"><label>Keluhan / pekerjaan</label><textarea class="txa" name="keluhan" placeholder="Mis. Servis rutin + ganti vanbelt">' + esc(w ? w.keluhan : '') + '</textarea></div>' +
      '<div class="field span2"><label>Jasa yang direncanakan (otomatis masuk keranjang kasir)</label><div class="chips" style="flex-wrap:wrap;overflow:visible">' + S.services.map(s => '<label class="chip" style="cursor:pointer"><input type="checkbox" class="woSvc" value="' + esc(s.id) + '"' + (items.some(i => i.itemId === s.id) ? ' checked' : '') + '>' + esc(s.nama) + ' <span class="n">' + fmt(s.tarif) + '</span></label>').join('') + '</div></div>' +
      (w ? '<div class="field span2"><label>Progres pengerjaan: <b id="woPv" class="mono">' + num(w.progress) + '%</b></label><input type="range" name="progress" min="0" max="100" step="5" value="' + num(w.progress) + '" data-inp="wo-prog"></div>' : '') +
      '</form>',
    foot: '<button class="btn" data-act="modal-close">Batal</button>' + (w && w.status === 'Siap Bayar' ? '<button class="btn" data-act="wo-kasir-m" data-id="' + esc(w.id) + '">' + ic('calc', 16) + 'Ke Kasir</button>' : '') + '<button class="btn btn-primary" data-act="wo-save" data-id="' + esc(w ? w.id : '') + '">' + ic('check', 16) + 'Simpan</button>'
  });
  const f = $('#woForm', m.body), pl = f.elements.plat;
  pl.addEventListener('change', () => { const r = custByPlat(pl.value); if (r) { if (!f.elements.pelanggan.value) f.elements.pelanggan.value = r.c.nama; if (!f.elements.hp.value) f.elements.hp.value = r.c.hp || ''; if (!f.elements.motor.value) f.elements.motor.value = r.v.motor || ''; if (!f.elements.km.value) f.elements.km.value = r.v.km || ''; f.dataset.cid = r.c.id; } });
}
INP['wo-prog'] = el => { $('#woPv').textContent = el.value + '%'; };
ACT['wo-save'] = async el => {
  const f = $('#woForm'), v = formVals(f), id = el.dataset.id || '';
  if (!v.plat.trim()) return fieldErr(f.elements.plat, 'Plat kendaraan wajib diisi.');
  const items = $$('.woSvc', f).filter(c => c.checked).map(c => { const s = S.services.find(x => x.id === c.value); return { itemId: s.id, nama: s.nama, qty: 1, harga: num(s.tarif) }; });
  const cid = f.dataset.cid || (id ? (S.wos.find(x => x.id === id) || {}).pelangganId : '') || '';
  const p = { plat: v.plat.trim().toUpperCase(), pelanggan: v.pelanggan.trim(), pelangganId: cid, hp: v.hp.trim(), motor: v.motor.trim(), km: num(v.km), keluhan: v.keluhan.trim(), mekanikId: v.mekanikId, bay: v.bay, items: items };
  if (id) { p.id = id; p.status = v.status; p.progress = num(v.progress); }
  else p.status = v.bay ? 'Dikerjakan' : 'Antre';
  if (id && v.bay && p.status === 'Antre') p.status = 'Dikerjakan';
  closeModal(modalOf(el));
  const local = Object.assign({}, p, { items: JSON.stringify(items) });
  const w = await woSave(p, local); if (w) toast(id ? 'Work order diperbarui.' : 'Work order ' + w.no + ' dibuat.', 'ok');
};
ACT['wo-kasir-m'] = el => { closeModal(modalOf(el)); loadWOToCart(el.dataset.id); };
ACT['wo-kasir'] = el => loadWOToCart(el.dataset.id);

/* ==========================================================================
   KASIR POS
   ========================================================================== */
const newCart = () => ({ items: [], custId: '', nama: '', hp: '', plat: '', motor: '', km: '', mekanikId: '', woId: '', woNo: '', diskon: { type: 'rp', val: 0 }, catatan: '' });
let CART = ls.get('kb_cart', null) || newCart();
let HOLDS = ls.get('kb_holds', []);
const POS = { q: '', type: 'all', limit: 30, cartOpen: null };
const saveCart = () => ls.set('kb_cart', CART);
PAGE_RENDER.kasir = renderPos; PAGE_REFRESH.kasir = () => { posList(); posCart(); };

function renderPos() {
  const el = $('#pg-kasir');
  el.innerHTML =
    '<div class="pos"><div class="col" style="gap:12px;min-width:0">' +
    '<div class="card flat stepper-bar" id="posSteps"></div>' +
    '<div class="card only-m wo-card" id="posWoM"></div>' +
    '<div class="hud" id="hud"><div class="row between"><b class="md">' + ic('scan', 18) + ' LASER OPTIC SCANNER HUD</b><span class="badge b-ok">' + (camOK() ? 'SENSOR ONLINE' : 'KAMERA TIDAK ADA') + '</span></div><div class="vf" data-act="pos-scan">SCAN READY: arahkan barcode sparepart atau ketik SKU di kolom cari <span style="float:right;opacity:.7">[klik untuk kamera]</span></div></div>' +
    '<div class="card" style="padding:12px"><div class="row" style="gap:8px"><div class="inp-wrap grow"><span data-ic="search"></span><input class="inp" id="posQ" data-inp="pos-q" placeholder="Cari kode part / nama barang / jasa…" autocomplete="off" value="' + esc(POS.q) + '"></div><button class="btn btn-dark btn-icon" data-act="pos-scan" aria-label="Pindai barcode">' + ic('scan', 22) + '</button></div>' +
    '<div class="row between wrap" style="margin-top:8px"><div class="chips" id="posType"></div><div class="row"><button class="btn btn-sm" data-act="pos-holds" id="posHoldsBtn"></button><button class="btn btn-sm btn-soft" data-act="pos-custom">' + ic('plus', 16) + 'Part/Jasa Khusus</button></div></div>' +
    '<div class="lbl" style="margin:6px 0 2px">JASA KILAT</div><div class="chips" id="posQuick"></div></div>' +
    '<div class="pcards" id="posList"></div><div id="posMore"></div></div>' +
    '<aside class="card pos-cart" id="posCart"></aside></div>' +
    '<div class="paybar" id="posBar"></div>';
  hydrate(el);
  $('#posType').innerHTML = [['all', 'Semua'], ['part', 'Sparepart'], ['jasa', 'Jasa']].map(t => '<button class="chip' + (POS.type === t[0] ? ' on' : '') + '" data-act="pos-type" data-t="' + t[0] + '">' + t[1] + '</button>').join('');
  $('#posQuick').innerHTML = S.services.slice(0, 8).map(s => '<button class="chip" data-act="pos-add" data-t="jasa" data-id="' + esc(s.id) + '">' + ic('wrench', 14) + esc(s.nama) + ' <span class="n">' + fmt(s.tarif) + '</span></button>').join('') || '<span class="sm muted">Belum ada layanan. Tambahkan di Pengaturan.</span>';
  posSteps(); posWoHeader(); posList(); posCart();
}
function posSteps() { const el = $('#posSteps'); if (el) el.innerHTML = [['1', 'Item & Jasa', 'on'], ['2', 'Verifikasi WO', CART.plat ? 'done' : ''], ['3', 'Bayar', '']].map(s => '<div class="step ' + s[2] + '"><b class="mono">' + s[0] + '</b>' + s[1] + '</div>').join('<span class="muted">›</span>'); }
function posWoHeader() {
  const mk = S.mechAll.find(m => m.id === CART.mekanikId);
  const html = '<div class="row between"><div class="row">' + ic('clip', 20) + '<b class="mono">' + esc(CART.woNo || 'TANPA WO') + '</b></div>' + (CART.plat ? '<span class="plate">' + esc(CART.plat) + '</span>' : '<span class="badge b-mute">Belum ada kendaraan</span>') + '</div><div class="who"><span>' + ic('user', 16) + ' ' + esc(CART.nama || 'Pelanggan umum') + '</span><span>' + ic('wrench', 16) + ' ' + esc(mk ? mk.nama : 'Tanpa mekanik') + '</span></div><button class="btn btn-sm btn-block" data-act="pos-cust">' + ic('pencil', 16) + 'Pelanggan, kendaraan &amp; mekanik</button>';
  const m = $('#posWoM'); if (m) m.innerHTML = html; return html;
}
INP['pos-q'] = debounce(el => { POS.q = el.value; POS.limit = 30; posList(); }, 120);
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.target.id !== 'posQ') return;
  const q = e.target.value.trim().toLowerCase(), p = S.pCode[q];
  if (p) { addToCart('produk', p.id); e.target.value = ''; POS.q = ''; posList(); beep(); }
});
ACT['pos-type'] = el => { POS.type = el.dataset.t; POS.limit = 30; $$('#posType .chip').forEach(c => c.classList.toggle('on', c.dataset.t === POS.type)); posList(); };
ACT['pos-more'] = () => { POS.limit += 30; posList(); };
function cartQty(tipe, id) { const i = CART.items.find(x => x.tipe === tipe && x.itemId === id); return i ? i.qty : 0; }
function posList() {
  const el = $('#posList'); if (!el) return;
  const q = POS.q.toLowerCase().trim(), rows = [];
  if (POS.type !== 'part') S.services.filter(s => !q || String(s.nama + ' ' + s.kategori).toLowerCase().includes(q)).forEach(s => rows.push({ k: 'jasa', s: s }));
  if (POS.type !== 'jasa') activeProducts().filter(p => !q || p._s.includes(q)).sort((a, b) => a.nama.localeCompare(b.nama)).forEach(p => rows.push({ k: 'produk', p: p }));
  const shown = rows.slice(0, POS.limit);
  el.innerHTML = shown.map(r => {
    if (r.k === 'jasa') { const s = r.s, n = cartQty('jasa', s.id); return '<div class="pcard"><div class="thumb">' + ic('wrench', 24) + '</div><div class="grow col" style="gap:4px;justify-content:space-between"><div><div class="nm">' + esc(s.nama) + '</div><span class="tag">JASA</span></div><div class="row between"><b class="mono" style="color:var(--primary)">' + rp(s.tarif) + '</b>' + posAct('jasa', s.id, n, false) + '</div></div></div>'; }
    const p = r.p, n = cartQty('produk', p.id), st = stState(p);
    return '<div class="pcard">' + thumb(p.foto, 64) + '<div class="grow col" style="gap:4px;justify-content:space-between"><div><div class="nm">' + esc(p.nama) + '</div><div class="row wrap" style="gap:6px;margin-top:2px"><span class="tag">' + esc(p.kode) + '</span><span class="badge ' + (st === 'habis' ? 'b-bad' : st === 'menipis' ? 'b-warn' : 'b-ok') + ' mono">' + (st === 'menipis' ? ic('alert', 12) : '') + fmt(p.stok) + ' ' + esc(String(p.satuan || 'PCS').toUpperCase()) + '</span></div></div><div class="row between"><b class="mono" style="color:var(--primary)">' + rp(p.hargaJual) + '</b>' + posAct('produk', p.id, n, st === 'habis') + '</div></div></div>';
  }).join('') || '<div style="grid-column:1/-1">' + emptyState('search', 'Tidak ditemukan', 'Coba kata kunci lain, pindai barcode, atau tambah "Part Khusus".') + '</div>';
  $('#posMore').innerHTML = rows.length > shown.length ? '<button class="btn btn-block" data-act="pos-more" style="margin-top:8px">Tampilkan lebih banyak (' + (rows.length - shown.length) + ')</button>' : '';
  const hb = $('#posHoldsBtn'); if (hb) { hb.innerHTML = ic('pause', 16) + 'Nota ditahan (' + HOLDS.length + ')'; hb.classList.toggle('hide', !HOLDS.length); }
}
function posAct(t, id, n, disabled) {
  if (n > 0) return '<div class="qty"><button data-act="pos-dec" data-t="' + t + '" data-id="' + esc(id) + '" aria-label="Kurangi">' + ic('minus', 16) + '</button><input inputmode="numeric" value="' + n + '" data-chg="pos-qty" data-t="' + t + '" data-id="' + esc(id) + '" aria-label="Jumlah"><button class="plus" data-act="pos-add" data-t="' + t + '" data-id="' + esc(id) + '" aria-label="Tambah">' + ic('plus', 16) + '</button></div>';
  return '<button class="btn btn-primary btn-sm" data-act="pos-add" data-t="' + t + '" data-id="' + esc(id) + '"' + (disabled ? ' disabled' : '') + '>' + ic('plus', 16) + 'Tambah</button>';
}
function addToCart(tipe, id, qty) {
  qty = qty || 1;
  if (tipe === 'produk') {
    const p = S.pMap[id]; if (!p) return;
    const cur = cartQty('produk', id);
    if (p.stok <= 0) return toast('Stok ' + p.nama + ' habis.', 'err');
    if (cur + qty > p.stok) { toast('Stok ' + p.nama + ' hanya ' + p.stok + '.', 'warn'); return; }
    const it = CART.items.find(x => x.tipe === 'produk' && x.itemId === id);
    if (it) it.qty += qty; else CART.items.push({ key: uid('i'), tipe: 'produk', itemId: id, kode: p.kode, nama: p.nama, qty: qty, harga: p.hargaJual, hargaBeli: p.hargaBeli || 0 });
  } else {
    const s = S.services.find(x => x.id === id); if (!s) return;
    const it = CART.items.find(x => x.tipe === 'jasa' && x.itemId === id);
    if (it) it.qty += qty; else CART.items.push({ key: uid('i'), tipe: 'jasa', itemId: id, kode: '', nama: s.nama, qty: qty, harga: num(s.tarif), hargaBeli: 0 });
  }
  posUpdate();
}
function posUpdate() { saveCart(); posList(); posCart(); posSteps(); }
ACT['pos-add'] = el => { addToCart(el.dataset.t, el.dataset.id); };
ACT['pos-dec'] = el => { const it = CART.items.find(x => x.tipe === el.dataset.t && x.itemId === el.dataset.id); if (!it) return; it.qty--; if (it.qty <= 0) CART.items = CART.items.filter(x => x !== it); posUpdate(); };
CHG['pos-qty'] = el => {
  const it = CART.items.find(x => x.tipe === el.dataset.t && x.itemId === el.dataset.id); if (!it) return;
  let n = Math.max(0, Math.floor(num(el.value)));
  if (it.tipe === 'produk') { const p = S.pMap[it.itemId]; if (p && n > p.stok) { n = p.stok; toast('Dibatasi sesuai stok (' + p.stok + ').', 'warn'); } }
  if (n <= 0) CART.items = CART.items.filter(x => x !== it); else it.qty = n; posUpdate();
};
ACT['cart-inc'] = el => { const it = CART.items.find(x => x.key === el.dataset.k); if (!it) return; if (it.tipe === 'produk') { const p = S.pMap[it.itemId]; if (p && it.qty + 1 > p.stok) return toast('Stok hanya ' + p.stok + '.', 'warn'); } it.qty++; posUpdate(); };
ACT['cart-dec'] = el => { const it = CART.items.find(x => x.key === el.dataset.k); if (!it) return; it.qty--; if (it.qty <= 0) CART.items = CART.items.filter(x => x !== it); posUpdate(); };
ACT['cart-del'] = el => { CART.items = CART.items.filter(x => x.key !== el.dataset.k); posUpdate(); };

function cartHTML(withWo) {
  const T = calcTotals(CART.items, CART.diskon);
  const rows = CART.items.map(i => '<div class="cart-row"><div class="row" style="gap:8px;align-items:flex-start"><span class="tag" style="flex:none">' + (i.tipe === 'jasa' ? 'JASA' : 'PART') + '</span><div class="grow"><div class="md b">' + esc(i.nama) + '</div><div class="mono sm muted">' + i.qty + ' × ' + fmt(i.harga) + '</div></div></div><div class="col" style="align-items:flex-end;gap:4px"><b class="mono md">' + rp(i.qty * i.harga) + '</b><div class="row" style="gap:2px"><button class="btn btn-ghost btn-icon btn-sm" data-act="cart-dec" data-k="' + i.key + '" aria-label="Kurangi">' + ic('minus', 16) + '</button><button class="btn btn-ghost btn-icon btn-sm" data-act="cart-inc" data-k="' + i.key + '" aria-label="Tambah">' + ic('plus', 16) + '</button><button class="btn btn-ghost btn-icon btn-sm" style="color:var(--danger)" data-act="cart-del" data-k="' + i.key + '" aria-label="Hapus">' + ic('trash', 16) + '</button></div></div></div>').join('');
  return (withWo ? '<div class="wo-card" style="margin-bottom:12px">' + posWoHeader() + '</div>' : '') +
    '<div class="lbl" style="margin-bottom:4px">ITEM / URAIAN PEKERJAAN <span class="mono">(' + T.count + ')</span></div>' + (rows || emptyState('calc', 'Keranjang kosong', 'Pilih jasa atau sparepart, atau pindai barcode.')) + '<div class="dash"></div>' +
    '<div class="sum-row"><span>Subtotal Jasa</span><span class="v">' + rp(T.jasa) + '</span></div><div class="sum-row"><span>Subtotal Sparepart</span><span class="v">' + rp(T.part) + '</span></div>' +
    '<div class="sum-row"><button class="btn btn-ghost btn-sm" style="padding:0;min-height:28px;color:var(--ok-tx)" data-act="pos-disc">' + ic('tag', 14) + ' Diskon' + (T.diskon ? '' : ' (ketuk untuk isi)') + '</button><span class="v" style="color:var(--ok-tx)">' + (T.diskon ? '- ' + rp(T.diskon) : '—') + '</span></div>' +
    (num(S.cfg.PPN_AKTIF, 1) ? '<div class="sum-row"><span>PPN (' + num(S.cfg.PPN_PERSEN, 11) + '%)</span><span class="v">' + rp(T.ppn) + '</span></div>' : '') + '<div class="dash"></div>' +
    '<div class="row between" style="align-items:flex-end"><div><div class="lbl">TOTAL TAGIHAN</div><div class="sm muted">' + T.count + ' item masuk nota</div></div><div class="total-big">' + rp(T.total) + '</div></div>' +
    '<button class="btn btn-primary btn-lg btn-block" style="margin-top:12px" data-act="pos-pay"' + (CART.items.length ? '' : ' disabled') + '>' + ic('cash', 20) + 'Lanjut ke Pembayaran <span class="kbd">F9</span></button>' +
    '<div class="row" style="margin-top:8px"><button class="btn grow" data-act="pos-hold"' + (CART.items.length ? '' : ' disabled') + '>' + ic('pause', 16) + 'Tahan Nota <span class="mono muted sm">F6</span></button><button class="btn btn-danger-soft grow" data-act="pos-clear"' + (CART.items.length || CART.plat ? '' : ' disabled') + '>' + ic('x', 16) + 'Batal Transaksi</button></div>';
}
function posCart() {
  const T = calcTotals(CART.items, CART.diskon);
  const c = $('#posCart'); if (c) c.innerHTML = cartHTML(true);
  const b = $('#posBar'); if (b) b.innerHTML = '<button class="grow" style="text-align:left" data-act="pos-sheet" aria-label="Lihat keranjang"><div class="sm muted">' + T.count + ' item · <u>lihat keranjang</u></div><div class="b mono" style="font-size:20px;line-height:1.1">' + rp(T.total) + '</div></button><button class="btn btn-primary btn-lg" data-act="pos-pay"' + (CART.items.length ? '' : ' disabled') + '>Bayar (F9) ' + ic('arrow', 18) + '</button>';
  if (POS.cartOpen) POS.cartOpen.set(cartHTML(true));
  posWoHeader();
}
ACT['pos-sheet'] = () => { POS.cartOpen = openModal({ title: 'Keranjang', body: cartHTML(true), onClose: () => { POS.cartOpen = null; } }); };
ACT['pos-clear'] = async () => { if (await confirmBox('Batalkan transaksi?', 'Seluruh item pada keranjang dan data kendaraan akan dihapus.', { danger: true, ok: 'Ya, batalkan' })) { CART = newCart(); posUpdate(); if (POS.cartOpen) POS.cartOpen.close(); } };
ACT['pos-hold'] = () => {
  if (!CART.items.length) return;
  HOLDS.push({ id: uid('h'), at: nowStr(), cart: CART }); ls.set('kb_holds', HOLDS); CART = newCart(); posUpdate(); if (POS.cartOpen) POS.cartOpen.close(); toast('Nota ditahan. Buka lagi lewat "Nota ditahan".', 'ok');
};
ACT['pos-holds'] = () => {
  const m = openModal({ title: 'Nota ditahan', body: '<div id="holdList"></div>' });
  const draw = () => { $('#holdList', m.body).innerHTML = HOLDS.length ? HOLDS.map(h => { const T = calcTotals(h.cart.items, h.cart.diskon); return '<div class="row between wrap" style="padding:10px 0;border-top:1px dashed var(--border)"><div><div class="b">' + esc(h.cart.plat || 'Tanpa plat') + ' · ' + T.count + ' item</div><div class="sm muted">' + fmtDT(h.at) + ' · <span class="mono">' + rp(T.total) + '</span></div></div><div class="row"><button class="btn btn-sm btn-primary" data-act="hold-resume" data-id="' + h.id + '">Lanjutkan</button><button class="btn btn-sm btn-danger-soft btn-icon" data-act="hold-del" data-id="' + h.id + '" aria-label="Hapus">' + ic('trash', 16) + '</button></div></div>'; }).join('') : emptyState('pause', 'Tidak ada nota ditahan', ''); };
  m._draw = draw; draw();
};
ACT['hold-resume'] = async el => {
  const h = HOLDS.find(x => x.id === el.dataset.id); if (!h) return;
  if (CART.items.length && !(await confirmBox('Ganti keranjang aktif?', 'Keranjang saat ini akan diganti dengan nota yang ditahan.', { ok: 'Ganti' }))) return;
  CART = h.cart; HOLDS = HOLDS.filter(x => x !== h); ls.set('kb_holds', HOLDS); closeAllModals(); posUpdate(); toast('Nota dilanjutkan.', 'ok');
};
ACT['hold-del'] = el => { HOLDS = HOLDS.filter(x => x.id !== el.dataset.id); ls.set('kb_holds', HOLDS); const m = modalOf(el); if (m && m._draw) m._draw(); posList(); };

ACT['pos-disc'] = () => {
  const d = CART.diskon || { type: 'rp', val: 0 };
  const m = openModal({ title: 'Diskon', body: '<div class="seg" id="dsSeg"><button class="' + (d.type === 'rp' ? 'on' : '') + '" data-t="rp">Rupiah (Rp)</button><button class="' + (d.type === 'pct' ? 'on' : '') + '" data-t="pct">Persen (%)</button></div><div class="field" style="margin-top:12px"><label>Nilai diskon</label><input class="inp mono" id="dsVal" inputmode="decimal" value="' + (d.val || '') + '" placeholder="0"></div>', foot: '<button class="btn" data-act="disc-reset">Hapus diskon</button><button class="btn btn-primary" data-act="disc-ok">Terapkan</button>' });
  $('#dsSeg', m.body).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#dsSeg button').forEach(x => x.classList.toggle('on', x === b)); });
};
ACT['disc-ok'] = el => { const t = $('#dsSeg .on').dataset.t, v = Math.max(0, num($('#dsVal').value)); CART.diskon = { type: t, val: t === 'pct' ? Math.min(100, v) : v }; closeModal(modalOf(el)); posUpdate(); };
ACT['disc-reset'] = el => { CART.diskon = { type: 'rp', val: 0 }; closeModal(modalOf(el)); posUpdate(); };

ACT['pos-custom'] = () => {
  openModal({ title: 'Part / Jasa Khusus', body: '<div class="seg" id="cuSeg"><button class="on" data-t="khusus">Sparepart khusus</button><button data-t="jasa">Jasa khusus</button></div><div class="form-grid c2" style="margin-top:12px"><div class="field span2"><label>Nama *</label><input class="inp" id="cuNama" maxlength="120"></div><div class="field"><label>Harga jual (Rp) *</label><input class="inp mono" id="cuHarga" inputmode="numeric"></div><div class="field"><label>Jumlah</label><input class="inp mono" id="cuQty" inputmode="numeric" value="1"></div>' + (isAdm() ? '<div class="field"><label>Harga beli (HPP)</label><input class="inp mono" id="cuBeli" inputmode="numeric" value="0"></div>' : '') + '</div>', foot: '<button class="btn" data-act="modal-close">Batal</button><button class="btn btn-primary" data-act="custom-ok">Tambahkan</button>' });
  $('#cuSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) $$('#cuSeg button').forEach(x => x.classList.toggle('on', x === b)); });
};
ACT['custom-ok'] = el => {
  const nama = $('#cuNama').value.trim(), harga = num($('#cuHarga').value), qty = Math.max(1, Math.floor(num($('#cuQty').value, 1)));
  if (!nama) return fieldErr($('#cuNama'), 'Nama wajib diisi.'); if (harga < 0 || $('#cuHarga').value === '') return fieldErr($('#cuHarga'), 'Isi harga jual.');
  CART.items.push({ key: uid('i'), tipe: $('#cuSeg .on').dataset.t, itemId: '', kode: '', nama: nama, qty: qty, harga: harga, hargaBeli: $('#cuBeli') ? num($('#cuBeli').value) : 0 });
  closeModal(modalOf(el)); posUpdate();
};

ACT['pos-cust'] = () => {
  const m = openModal({
    title: 'Pelanggan, kendaraan & mekanik', size: 'lg',
    body: datalists() + '<div class="form-grid c2"><div class="field"><label>Plat kendaraan</label><input class="inp mono" id="pcPlat" list="dlPlat" value="' + esc(CART.plat) + '" style="text-transform:uppercase"></div><div class="field"><label>Nama pelanggan</label><input class="inp" id="pcNama" list="dlNama" value="' + esc(CART.nama) + '"></div><div class="field"><label>No. HP (untuk kirim struk WA)</label><input class="inp" id="pcHp" inputmode="tel" value="' + esc(CART.hp) + '"></div><div class="field"><label>Motor</label><input class="inp" id="pcMotor" value="' + esc(CART.motor) + '"></div><div class="field"><label>Odometer (KM)</label><input class="inp mono" id="pcKm" inputmode="numeric" value="' + esc(CART.km) + '"></div><div class="field"><label>Mekanik</label><select class="sel" id="pcMek">' + mekOptions(CART.mekanikId) + '</select></div><div class="field span2"><label>Catatan nota</label><input class="inp" id="pcCat" maxlength="200" value="' + esc(CART.catatan) + '"></div></div>',
    foot: '<button class="btn" data-act="modal-close">Batal</button><button class="btn btn-primary" data-act="cust-ok">Simpan</button>'
  });
  $('#pcPlat', m.body).addEventListener('change', () => { const r = custByPlat($('#pcPlat').value); if (r) { $('#pcNama').value = r.c.nama; $('#pcHp').value = r.c.hp || ''; $('#pcMotor').value = r.v.motor || ''; $('#pcKm').value = r.v.km || ''; m._cid = r.c.id; } });
  $('#pcNama', m.body).addEventListener('change', () => { const c = S.customers.find(x => x.nama === $('#pcNama').value); if (c) { m._cid = c.id; if (!$('#pcHp').value) $('#pcHp').value = c.hp || ''; if (!$('#pcPlat').value && c.veh[0]) { $('#pcPlat').value = c.veh[0].plat; $('#pcMotor').value = c.veh[0].motor || ''; $('#pcKm').value = c.veh[0].km || ''; } } });
};
ACT['cust-ok'] = el => {
  const m = modalOf(el);
  Object.assign(CART, { plat: $('#pcPlat').value.trim().toUpperCase(), nama: $('#pcNama').value.trim(), hp: $('#pcHp').value.trim(), motor: $('#pcMotor').value.trim(), km: $('#pcKm').value.trim(), mekanikId: $('#pcMek').value, catatan: $('#pcCat').value.trim(), custId: m._cid || CART.custId || '' });
  closeModal(m); posUpdate();
};
function loadWOToCart(id) {
  const w = S.wos.find(x => x.id === id); if (!w) return;
  const apply = () => {
    CART = newCart();
    Object.assign(CART, { plat: w.plat, nama: w.pelanggan, hp: w.hp, motor: w.motor, km: w.km || '', mekanikId: w.mekanikId, woId: w.id, woNo: w.no, custId: w.pelangganId || '' });
    woItems(w).forEach(i => { const s = i.itemId ? S.services.find(x => x.id === i.itemId) : null; CART.items.push({ key: uid('i'), tipe: 'jasa', itemId: s ? s.id : '', kode: '', nama: s ? s.nama : i.nama, qty: num(i.qty, 1), harga: s ? num(s.tarif) : num(i.harga), hargaBeli: 0 }); });
    saveCart(); go('kasir'); toast('Work order ' + w.no + ' dimuat ke kasir.', 'ok');
  };
  if (CART.items.length || CART.woId) confirmBox('Ganti keranjang aktif?', 'Keranjang saat ini akan diganti dengan work order ' + esc(w.no) + '.', { ok: 'Ganti' }).then(y => { if (y) apply(); }); else apply();
}

/* ---------- Pemindai barcode / QR ---------- */
async function openScanner(onCode) {
  let stream = null, stopped = false, h5 = null, lastCode = '', lastT = 0;
  const cleanup = () => { stopped = true; if (stream) stream.getTracks().forEach(t => t.stop()); if (h5) { try { h5.stop().then(() => h5.clear()).catch(() => {}); } catch (e) {} } };
  const handle = code => { code = String(code || '').trim(); if (!code || (code === lastCode && Date.now() - lastT < 1600)) return; lastCode = code; lastT = Date.now(); beep(); onCode(code, m); };
  const m = openModal({ title: 'Pindai barcode / QR', body: '<div class="scanner-view" id="scV"><video id="scVid" playsinline muted></video><div class="frame"></div></div><p class="sm muted tc" id="scMsg" style="margin-top:8px">Arahkan kamera ke barcode. Pemindaian berlanjut otomatis.</p><div class="field" style="margin-top:12px"><label>Atau ketik kode manual</label><div class="row"><input class="inp mono" id="scMan" placeholder="Kode / SKU"><button class="btn btn-primary" id="scGo">OK</button></div></div>', onClose: cleanup });
  const man = () => { const v = $('#scMan').value; if (v) { handle(v); $('#scMan').value = ''; } };
  $('#scGo', m.body).addEventListener('click', man); $('#scMan', m.body).addEventListener('keydown', e => { if (e.key === 'Enter') man(); });
  const fail = msg => { const x = $('#scMsg'); if (x) { x.innerHTML = '<span style="color:var(--danger)">' + esc(msg) + '</span>'; } };
  try {
    if ('BarcodeDetector' in window) {
      const det = new BarcodeDetector({ formats: ['code_128', 'code_39', 'ean_13', 'ean_8', 'upc_a', 'upc_e', 'itf', 'qr_code'] });
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (stopped) return cleanup();
      const v = $('#scVid'); v.srcObject = stream; await v.play();
      const tick = async () => { if (stopped) return; try { const r = await det.detect(v); if (r.length) handle(r[0].rawValue); } catch (e) {} setTimeout(tick, 180); };
      tick();
    } else {
      await lib('scan'); if (stopped) return;
      h5 = new Html5Qrcode('scV');
      await h5.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 260, height: 160 } }, t => handle(t), () => {});
    }
  } catch (e) { fail('Kamera tidak dapat diakses. Izinkan akses kamera di browser, atau gunakan scanner USB / ketik kode manual.'); }
}
ACT['pos-scan'] = () => openScanner((code, m) => {
  const p = S.pCode[String(code).toLowerCase()];
  if (!p) return toast('Kode "' + code + '" tidak ditemukan.', 'err');
  addToCart('produk', p.id); toast(p.nama + ' ditambahkan.', 'ok', 1400);
});

/* ---------- Struk (preview, cetak, WhatsApp) ---------- */
function trxItems(t) { return (t.items || []).map(i => Array.isArray(i) ? { tipe: i[0], nama: i[1], qty: i[2], harga: i[3] } : i); }
function receiptInner(t) {
  const c = S.cfg || {}, its = trxItems(t);
  const ln = (a, b, cls) => '<div class="ln ' + (cls || '') + '"><span>' + a + '</span><span>' + b + '</span></div>';
  return '<div class="c"><b class="big">' + esc(String(c.NAMA_BENGKEL || '').toUpperCase()) + '</b><br>' + esc(c.ALAMAT || '') + (c.TELP ? '<br>' + esc(c.TELP) : '') + '</div><hr>' +
    ln('No', esc(t.id)) + ln('Tgl', esc(fmtDT(t.tanggal))) + (t.plat ? ln('Plat', esc(t.plat)) : '') + (t.pelanggan ? ln('Pelanggan', esc(t.pelanggan)) : '') + (t.mekanik ? ln('Mekanik', esc(t.mekanik)) : '') + ln('Kasir', esc(t.kasir)) + '<hr>' +
    its.map(i => '<div class="ln"><span>' + esc(i.nama) + (num(i.qty) > 1 ? '<br>&nbsp;&nbsp;' + i.qty + ' x ' + fmt(i.harga) : '') + '</span><span>' + fmt(num(i.qty) * num(i.harga)) + '</span></div>').join('') + '<hr>' +
    ln('Subtotal', fmt(num(t.subtotalJasa) + num(t.subtotalPart))) + (num(t.diskon) ? ln('Diskon', '-' + fmt(t.diskon)) : '') + (num(t.ppn) ? ln('PPN ' + num(c.PPN_PERSEN, 11) + '%', fmt(t.ppn)) : '') +
    ln('<b>TOTAL</b>', '<b>' + fmt(t.total) + '</b>', 'big') + ln(esc(t.metode || 'Tunai').toUpperCase(), fmt(t.dibayar)) + (num(t.kembalian) ? ln('KEMBALI', fmt(t.kembalian)) : '') + '<hr>' +
    '<svg class="bc" data-v="' + esc(t.id) + '"></svg><div class="c" style="margin-top:2px">' + esc(t.id) + '</div><div class="c" style="margin-top:6px">' + esc(c.FOOTER_STRUK || 'Terima kasih') + '</div>';
}
function drawBarcodes(root) { return lib('barcode').then(() => $$('svg.bc', root).forEach(s => { try { JsBarcode(s, s.dataset.v, { format: 'CODE128', displayValue: false, height: 34, margin: 0, width: 1.3 }); } catch (e) {} })).catch(() => {}); }
function receiptPreview(t) { return '<div class="receipt" id="rcptBox">' + receiptInner(t) + '</div>'; }
async function printHTML(html, css) {
  try { await lib('barcode'); } catch (e) {}
  const pa = $('#printArea'); pa.innerHTML = html; $$('svg.bc', pa).forEach(s => { try { JsBarcode(s, s.dataset.v, { format: 'CODE128', displayValue: false, height: 34, margin: 0, width: 1.3 }); } catch (e) {} });
  $('#printPage').textContent = css || '';
  document.body.classList.add('printing');
  setTimeout(() => { try { window.print(); } catch (e) { toast('Gunakan Ctrl+P / menu browser untuk mencetak.', 'warn'); } document.body.classList.remove('printing'); pa.innerHTML = ''; }, 80);
}
function printReceipt(t) { const w = num(S.cfg.KERTAS_STRUK, 58); printHTML('<div class="p-rcpt" style="--paper:' + (w >= 80 ? 72 : 48) + 'mm">' + receiptInner(t) + '</div>', '@page{size:' + w + 'mm auto;margin:2mm}'); }
function waText(t) {
  const c = S.cfg, its = trxItems(t);
  return '*' + (c.NAMA_BENGKEL || '') + '*\nNota: ' + t.id + '\nTanggal: ' + fmtDT(t.tanggal) + (t.plat ? '\nPlat: ' + t.plat : '') + '\n\n' + its.map(i => '• ' + i.nama + ' (' + i.qty + ' x ' + fmt(i.harga) + ') = ' + fmt(num(i.qty) * num(i.harga))).join('\n') + '\n\n' + (num(t.diskon) ? 'Diskon: -' + fmt(t.diskon) + '\n' : '') + (num(t.ppn) ? 'PPN: ' + fmt(t.ppn) + '\n' : '') + '*TOTAL: ' + rp(t.total) + '*\n\n' + (c.FOOTER_STRUK || 'Terima kasih');
}
const sendWA = t => openLink(waLink(t.hp || '', waText(t)));
let curReceipt = null;
ACT['rc-print'] = () => curReceipt && printReceipt(curReceipt);
ACT['rc-wa'] = () => curReceipt && sendWA(curReceipt);

/* ---------- Pembayaran ---------- */
let PAY = { metode: 'Tunai', dibayar: 0 };
const roundUp = (n, s) => Math.ceil(n / s) * s;
const payIcon = m => /qris/i.test(m) ? 'qr' : /debit|edc|kartu/i.test(m) ? 'card' : /transfer/i.test(m) ? 'sheet' : 'cash';
ACT['pos-pay'] = () => {
  if (!CART.items.length) return toast('Keranjang masih kosong.', 'warn');
  for (const it of CART.items) { if (it.tipe === 'produk') { const p = S.pMap[it.itemId]; if (!p || it.qty > p.stok) return toast('Stok "' + it.nama + '" tidak mencukupi' + (p ? ' (sisa ' + p.stok + ')' : '') + '.', 'err'); } }
  if (POS.cartOpen) POS.cartOpen.close();
  const T = calcTotals(CART.items, CART.diskon); PAY = { metode: 'Tunai', dibayar: T.total };
  const methods = csv('METODE_BAYAR');
  const m = openModal({
    title: 'Pembayaran', size: '',
    body: '<div class="card" style="padding:12px;margin-bottom:12px"><div class="lbl">TOTAL TAGIHAN</div><div class="row between wrap"><b class="total-big">' + rp(T.total) + '</b>' + (CART.plat ? '<span class="plate">' + esc(CART.plat) + '</span>' : '') + '</div><div class="dash" style="margin:8px 0"></div><div class="row between sm sub"><span>' + T.count + ' item (' + CART.items.filter(i => i.tipe === 'jasa').length + ' jasa, ' + CART.items.filter(i => i.tipe !== 'jasa').length + ' part)</span><span class="mono">' + esc(CART.woNo || 'tanpa WO') + '</span></div></div>' +
      '<div class="lbl" style="margin-bottom:6px">METODE PEMBAYARAN</div><div class="pay-methods" id="payM">' + methods.map((x, i) => '<button data-act="pay-m" data-m="' + esc(x) + '" class="' + (i === 0 ? 'on' : '') + '">' + ic(payIcon(x), 22) + esc(x) + '</button>').join('') + '</div>' +
      '<div class="card" style="padding:12px;margin-top:12px" id="payCash"><div class="field"><label>Uang tunai diterima</label><div class="inp-pre"><span>Rp</span><input class="inp" id="payIn" inputmode="numeric" data-inp="pay-in" value="' + fmt(T.total) + '" style="font-size:20px;font-weight:600"></div></div><div class="chips" id="payQuick" style="margin-top:8px"></div><div class="dash"></div><div class="change-box"><span class="md sub">Kembalian</span><b id="payChg">Rp 0</b></div></div>' +
      '<details style="margin-top:12px"><summary class="b md" style="cursor:pointer;min-height:44px;display:flex;align-items:center;gap:8px">' + ic('file', 18) + 'Pratinjau struk thermal</summary><div id="payRc"></div></details>',
    foot: '<button class="btn" data-act="pay-hold">' + ic('pause', 16) + 'Tahan Nota</button><button class="btn" data-act="pay-save" data-then="wa" ' + '>' + ic('msg', 16) + 'Kirim WA</button><button class="btn btn-primary btn-lg" data-act="pay-save" data-then="print">' + ic('printer', 20) + 'Simpan &amp; Cetak Struk</button>'
  });
  m._T = T; payRefresh();
  const d = $('details', m.body); d.addEventListener('toggle', () => { if (d.open) { $('#payRc').innerHTML = receiptPreview(localTrx(T)); drawBarcodes($('#payRc')); } });
};
function payRefresh() {
  const T = calcTotals(CART.items, CART.diskon), cash = PAY.metode === 'Tunai';
  $('#payCash').classList.toggle('hide', !cash);
  if (!cash) return;
  const q = [T.total, roundUp(T.total, 10000), roundUp(T.total, 50000), roundUp(T.total, 100000), 250000, 500000].filter((v, i, a) => v >= T.total && a.indexOf(v) === i).slice(0, 5);
  $('#payQuick').innerHTML = q.map((v, i) => '<button class="chip' + (v === PAY.dibayar ? ' on' : '') + '" data-act="pay-q" data-v="' + v + '">' + (i === 0 ? 'Uang Pas' : fmt(v)) + '</button>').join('');
  const chg = PAY.dibayar - T.total, b = $('#payChg'); b.textContent = chg >= 0 ? rp(chg) : 'Kurang ' + rp(-chg); b.classList.toggle('neg', chg < 0);
}
ACT['pay-m'] = el => { PAY.metode = el.dataset.m; $$('#payM button').forEach(b => b.classList.toggle('on', b === el)); if (PAY.metode !== 'Tunai') PAY.dibayar = calcTotals(CART.items, CART.diskon).total; payRefresh(); };
const money = v => Number(String(v === undefined || v === null ? '' : v).replace(/\D/g, '')) || 0;
ACT['pay-q'] = el => { PAY.dibayar = money(el.dataset.v); $('#payIn').value = fmt(PAY.dibayar); payRefresh(); };
INP['pay-in'] = el => { PAY.dibayar = money(el.value); el.value = PAY.dibayar ? fmt(PAY.dibayar) : ''; payRefresh(); };
ACT['pay-hold'] = el => { closeModal(modalOf(el)); ACT['pos-hold'](); };
function localTrx(T) {
  const id = (S.cfg.PREFIX_TRX || 'INV') + '-' + todayStr().slice(2).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase() + Date.now().toString(36).slice(-2).toUpperCase();
  const mk = S.mechAll.find(m => m.id === CART.mekanikId), cash = PAY.metode === 'Tunai';
  return { id: id, tanggal: nowStr(), jenis: T.jasa && T.part ? 'Gabungan' : (T.jasa ? 'Servis' : 'Sparepart'), plat: CART.plat, pelanggan: CART.nama || 'Umum', hp: CART.hp, motor: CART.motor, km: num(CART.km), mekanikId: CART.mekanikId, mekanik: mk ? mk.nama : '', woId: CART.woId, kasir: S.user.nama, kasirId: S.user.id, items: CART.items.map(i => ({ tipe: i.tipe, nama: i.nama, qty: i.qty, harga: i.harga, kode: i.kode, subtotal: i.qty * i.harga })), subtotalJasa: T.jasa, subtotalPart: T.part, diskon: T.diskon, ppn: T.ppn, total: T.total, metode: PAY.metode, dibayar: cash ? PAY.dibayar : T.total, kembalian: cash ? Math.max(0, PAY.dibayar - T.total) : 0, status: 'Selesai', synced: false };
}
ACT['pay-save'] = async el => {
  const T = calcTotals(CART.items, CART.diskon), then = el.dataset.then;
  if (PAY.metode === 'Tunai' && PAY.dibayar < T.total) return toast('Uang diterima kurang dari total tagihan.', 'err');
  const t = localTrx(T);
  const payload = { id: t.id, items: CART.items.map(i => ({ tipe: i.tipe, itemId: i.itemId, nama: i.nama, qty: i.qty, harga: i.harga, hargaBeli: i.hargaBeli })), pelangganId: CART.custId, pelanggan: CART.nama, hp: CART.hp, plat: CART.plat, motor: CART.motor, km: num(CART.km), mekanikId: CART.mekanikId, woId: CART.woId, diskon: CART.diskon, metode: PAY.metode, dibayar: t.dibayar, catatan: CART.catatan };
  // ---- Optimistic UI: stok, ringkasan, WO diperbarui seketika; server menyusul di latar belakang ----
  CART.items.forEach(i => { if (i.tipe === 'produk' && S.pMap[i.itemId]) S.pMap[i.itemId].stok -= i.qty; });
  const td = S.today || (S.today = {}); td.trx = num(td.trx) + 1; td.omzet = num(td.omzet) + T.dpp; td.jasa = num(td.jasa) + T.jasa; td.part = num(td.part) + T.part; td.ppn = num(td.ppn) + T.ppn; td.qtyPart = num(td.qtyPart) + T.qtyPart;
  if (CART.woId) { const w = S.wos.find(x => x.id === CART.woId); if (w) { w.status = 'Selesai'; w.bay = ''; } }
  enqueueTrx(payload, t);
  CART = newCart(); saveCart(); curReceipt = t;
  const m = modalOf(el); closeModal(m);
  if (S.page === 'kasir') { posList(); posCart(); posSteps(); }
  const sm = openModal({
    title: 'Transaksi berhasil', size: '', staticBack: true,
    body: '<div class="col" style="align-items:center;gap:6px;margin-bottom:12px"><div style="width:56px;height:56px;border-radius:50%;background:var(--ok-bg);color:var(--ok-tx);display:flex;align-items:center;justify-content:center">' + ic('check', 30) + '</div><b style="font-size:18px">Pembayaran diterima</b><span class="mono sm muted">' + esc(t.id) + '</span></div>' + receiptPreview(t) + '<p class="sm muted tc" style="margin-top:8px">Data disimpan di perangkat dan disinkronkan ke server di latar belakang.</p>',
    foot: '<button class="btn" data-act="rc-wa">' + ic('msg', 16) + 'Kirim WA</button><button class="btn" data-act="rc-print">' + ic('printer', 16) + 'Cetak Struk</button><button class="btn btn-primary" data-act="modal-close">Transaksi Baru</button>'
  });
  drawBarcodes(sm.body);
  if (then === 'print') printReceipt(t); else if (then === 'wa') sendWA(t);
};


/* ==========================================================================
   PRODUK & STOK
   ========================================================================== */
const PROD = { q: '', kat: '', status: 'all', page: 1, per: 25, tab: 'katalog', sel: {}, mut: null, sup: [] };
PAGE_RENDER.produk = renderProduk; PAGE_REFRESH.produk = () => { if (PROD.tab === 'katalog' && !MODALS.length) prodList(); };
function renderProduk() {
  const el = $('#pg-produk'), adm = isAdm();
  if (!adm) PROD.tab = 'katalog';
  el.innerHTML = '<div class="ph"><div><h2>Katalog Produk &amp; Manajemen Stok</h2><p>Inventaris sparepart, margin, stok minimum, dan label barcode rak.</p></div>' + (adm ? '<div class="row wrap"><button class="btn btn-primary" data-act="prod-new">' + ic('plus', 18) + 'Tambah Produk <span class="kbd">F2</span></button></div>' : '') + '</div>' +
    (adm ? '<div class="seg" style="margin-bottom:12px" id="prodTabs">' + [['katalog', 'Katalog'], ['masuk', 'Stok Masuk'], ['opname', 'Opname'], ['mutasi', 'Mutasi Stok']].map(t => '<button data-act="prod-tab" data-t="' + t[0] + '" class="' + (PROD.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div>' : '') +
    '<div id="prodBody"></div>';
  prodBody();
}
ACT['prod-tab'] = el => { PROD.tab = el.dataset.t; $$('#prodTabs button').forEach(b => b.classList.toggle('on', b === el)); prodBody(); };
function prodBody() {
  const b = $('#prodBody'); if (!b) return;
  if (PROD.tab === 'masuk') return restockView(b);
  if (PROD.tab === 'opname') return opnameView(b);
  if (PROD.tab === 'mutasi') return mutasiView(b);
  catalogView(b);
}
function catalogView(b) {
  const adm = isAdm(), act = activeProducts(), low = act.filter(p => p.stok > 0 && p.stok <= p.stokMin).length, out = act.filter(p => p.stok <= 0).length;
  const hpp = adm ? act.reduce((a, p) => a + p.stok * num(p.hargaBeli), 0) : 0, retail = act.reduce((a, p) => a + p.stok * p.hargaJual, 0);
  const cats = Array.from(new Set(act.map(p => p.kategori).filter(Boolean))).sort();
  b.innerHTML = '<div class="kpis"><div class="card kpi"><span class="l">Total produk aktif</span><div class="v">' + fmt(act.length) + ' <span class="md muted b">SKU</span></div><div class="s">' + cats.length + ' kategori terdaftar</div></div>' +
    '<div class="card kpi"><span class="l">Nilai persediaan' + (adm ? ' (HPP)' : '') + '</span><div class="v">' + rp(adm ? hpp : retail) + '</div><div class="s">' + (adm ? 'Estimasi omzet: ' + rp(retail) : 'Nilai jual stok') + '</div></div>' +
    '<div class="card kpi" style="background:var(--warn-bg)"><span class="l" style="color:var(--warn-tx)">Stok menipis (≤ min)</span><div class="v">' + low + ' <span class="md b">item</span></div><div class="s">Segera restok ke distributor</div></div>' +
    '<div class="card kpi" style="background:var(--bad-bg)"><span class="l" style="color:var(--bad-tx)">Stok habis</span><div class="v">' + out + ' <span class="md b">part</span></div><div class="s">Tidak bisa dijual di kasir</div></div></div>' +
    '<div class="card" style="margin-bottom:12px"><div class="row wrap" style="gap:8px"><div class="inp-wrap grow" style="min-width:200px"><span data-ic="search"></span><input class="inp" id="prodQ" data-inp="prod-q" placeholder="Cari SKU, barcode, nama, merek…" value="' + esc(PROD.q) + '"></div><button class="btn btn-dark btn-icon" data-act="prod-scan" aria-label="Pindai barcode">' + ic('scan', 22) + '</button><select class="sel" style="width:auto;min-width:150px" data-chg="prod-kat"><option value="">Semua kategori</option>' + cats.map(c => '<option' + (c === PROD.kat ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select>' +
    (adm ? '<button class="btn" data-act="prod-import">' + ic('upload', 16) + 'Impor</button>' : '') + '<button class="btn" data-act="prod-export">' + ic('download', 16) + 'Ekspor</button></div><div class="chips" id="prodChips" style="margin-top:8px"></div></div>' +
    '<div class="card flat"><div id="prodBulk"></div><div class="tbl" id="prodTbl"></div><div id="prodPager"></div></div>';
  hydrate(b); prodList();
}
function prodFiltered() {
  const q = PROD.q.toLowerCase().trim();
  return S.products.filter(p => {
    const arch = num(p.aktif, 1) === 0;
    if (PROD.status === 'arsip') { if (!arch) return false; } else if (arch) return false;
    if (q && !p._s.includes(q)) return false;
    if (PROD.kat && p.kategori !== PROD.kat) return false;
    const s = stState(p);
    if (PROD.status === 'aman') return s === 'aman'; if (PROD.status === 'menipis') return s === 'menipis'; if (PROD.status === 'habis') return s === 'habis'; if (PROD.status === 'over') return s === 'over';
    return true;
  }).sort((a, b) => PROD.status === 'all' || PROD.status === 'aman' ? a.nama.localeCompare(b.nama) : a.stok - b.stok);
}
function prodList() {
  const tbl = $('#prodTbl'); if (!tbl) return;
  const adm = isAdm(), all = S.products, act = activeProducts();
  const cnt = { all: act.length, aman: 0, menipis: 0, habis: 0, over: 0, arsip: all.length - act.length };
  act.forEach(p => { cnt[stState(p)]++; });
  $('#prodChips').innerHTML = [['all', 'Semua'], ['aman', 'Stok Aman'], ['menipis', 'Menipis'], ['habis', 'Habis'], ['over', 'Menumpuk']].concat(adm && cnt.arsip ? [['arsip', 'Diarsipkan']] : []).map(c => '<button class="chip' + (PROD.status === c[0] ? ' on' : '') + '" data-act="prod-status" data-s="' + c[0] + '">' + c[1] + ' <span class="n">' + fmt(cnt[c[0]]) + '</span></button>').join('');
  const rows = prodFiltered(), pages = Math.max(1, Math.ceil(rows.length / PROD.per)); if (PROD.page > pages) PROD.page = pages;
  const slice = rows.slice((PROD.page - 1) * PROD.per, PROD.page * PROD.per);
  const nSel = Object.keys(PROD.sel).length;
  $('#prodBulk').innerHTML = adm && nSel ? '<div class="row between wrap" style="padding:10px 16px;background:var(--primary-soft)"><b class="md">' + nSel + ' dipilih</b><div class="row"><button class="btn btn-sm" data-act="prod-labels">' + ic('barcode', 16) + 'Cetak barcode terpilih</button><button class="btn btn-sm btn-danger-soft" data-act="prod-archive" data-r="' + (PROD.status === 'arsip' ? 1 : 0) + '">' + ic('archive', 16) + (PROD.status === 'arsip' ? 'Aktifkan' : 'Arsipkan') + '</button></div></div>' : '';
  tbl.innerHTML = '<div class="thead pr-grid-h"><span></span><span>Nama produk &amp; merek</span><span>Kategori &amp; rak</span><span class="tr">Harga beli</span><span class="tr">Harga jual</span><span class="tr">Margin</span><span class="tr">Stok</span><span>Status</span><span class="tr">Aksi</span></div>' +
    (slice.map(p => {
      const mg = p.hargaBeli ? Math.round((p.hargaJual - p.hargaBeli) / p.hargaBeli * 1000) / 10 : null;
      return '<div class="trow pr-row pr-grid' + (PROD.sel[p.id] ? ' sel' : '') + '"><div class="a-chk">' + (adm ? '<input type="checkbox" data-chg="prod-sel" data-id="' + esc(p.id) + '"' + (PROD.sel[p.id] ? ' checked' : '') + ' aria-label="Pilih ' + esc(p.nama) + '">' : '') + '</div>' +
        '<div class="a-main row" style="gap:10px;min-width:0">' + thumb(p.foto) + '<div class="grow" style="min-width:0"><div class="md b" style="overflow:hidden;text-overflow:ellipsis">' + esc(p.nama) + '</div><div class="row wrap" style="gap:6px"><span class="tag">' + esc(p.kode) + '</span><span class="sm muted">' + esc(p.merek || '') + '</span></div></div></div>' +
        '<div class="a-meta"><div class="md">' + esc(p.kategori || '—') + '</div><span class="tag">' + esc(p.rak || '—') + '</span><div class="pr-mobile-only sm" style="margin-top:6px"><b class="mono">' + rp(p.hargaJual) + '</b> · stok <b class="mono">' + fmt(p.stok) + ' ' + esc(p.satuan || '') + '</b> <span class="muted">(min ' + p.stokMin + ')</span></div></div>' +
        '<div class="pr-desk-only tr mono md">' + (p.hargaBeli !== undefined ? rp(p.hargaBeli) : '—') + '</div><div class="pr-desk-only tr mono md b">' + rp(p.hargaJual) + '</div><div class="pr-desk-only tr">' + (mg === null ? '—' : '<span class="badge ' + (mg >= 0 ? 'b-ok' : 'b-bad') + ' mono">' + (mg >= 0 ? '+' : '') + mg + '%</span>') + '</div>' +
        '<div class="pr-desk-only tr mono md"><b>' + fmt(p.stok) + '</b> ' + esc(p.satuan || '') + '<div class="sm muted">min ' + p.stokMin + '</div></div>' +
        '<div class="a-stat">' + stockPill(p) + '</div><div class="a-acts">' + (adm ? '<button class="btn btn-icon btn-sm" data-act="prod-label1" data-id="' + esc(p.id) + '" aria-label="Cetak label">' + ic('barcode', 16) + '</button><button class="btn btn-icon btn-sm" data-act="prod-edit" data-id="' + esc(p.id) + '" aria-label="Ubah">' + ic('pencil', 16) + '</button><button class="btn btn-icon btn-sm btn-soft" data-act="prod-restock" data-id="' + esc(p.id) + '" aria-label="Tambah stok">' + ic('plus', 16) + '</button>' : '') + '</div></div>';
    }).join('') || emptyState('package', 'Produk tidak ditemukan', 'Ubah kata kunci atau filter, atau tambahkan produk baru.', adm ? '<button class="btn btn-primary" data-act="prod-new">' + ic('plus', 16) + 'Tambah Produk</button>' : ''));
  hydrate(tbl);
  $('#prodPager').innerHTML = rows.length ? '<div class="pager"><span class="sm muted">Menampilkan <b>' + ((PROD.page - 1) * PROD.per + 1) + '–' + Math.min(PROD.page * PROD.per, rows.length) + '</b> dari <b>' + fmt(rows.length) + '</b> produk</span><div class="pg"><button data-act="prod-pg" data-p="' + (PROD.page - 1) + '"' + (PROD.page <= 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">' + ic('left', 16) + '</button>' + pageNums(PROD.page, pages).map(n => n === '…' ? '<span class="muted" style="align-self:center">…</span>' : '<button class="' + (n === PROD.page ? 'on' : '') + '" data-act="prod-pg" data-p="' + n + '">' + n + '</button>').join('') + '<button data-act="prod-pg" data-p="' + (PROD.page + 1) + '"' + (PROD.page >= pages ? ' disabled' : '') + ' aria-label="Berikutnya">' + ic('right', 16) + '</button></div></div>' : '';
}
function pageNums(cur, total) { if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1); const s = new Set([1, 2, cur - 1, cur, cur + 1, total - 1, total].filter(n => n >= 1 && n <= total)); const a = Array.from(s).sort((x, y) => x - y), o = []; a.forEach((n, i) => { if (i && n - a[i - 1] > 1) o.push('…'); o.push(n); }); return o; }
INP['prod-q'] = debounce(el => { PROD.q = el.value; PROD.page = 1; prodList(); }, 220);
CHG['prod-kat'] = el => { PROD.kat = el.value; PROD.page = 1; prodList(); };
CHG['prod-sel'] = el => { if (el.checked) PROD.sel[el.dataset.id] = 1; else delete PROD.sel[el.dataset.id]; prodList(); };
ACT['prod-status'] = el => { PROD.status = el.dataset.s; PROD.page = 1; PROD.sel = {}; prodList(); };
ACT['prod-pg'] = el => { PROD.page = Math.max(1, +el.dataset.p); prodList(); $('#prodTbl').scrollIntoView({ block: 'start' }); };
ACT['prod-scan'] = () => openScanner((code, m) => { const p = S.pCode[String(code).toLowerCase()]; if (!p) return toast('Kode "' + code + '" tidak ditemukan.', 'err'); m.close(); PROD.q = p.kode; PROD.page = 1; const i = $('#prodQ'); if (i) i.value = p.kode; prodList(); });
ACT['prod-archive'] = async el => {
  const ids = Object.keys(PROD.sel), restore = el.dataset.r === '1';
  if (!(await confirmBox(restore ? 'Aktifkan produk?' : 'Arsipkan produk?', ids.length + ' produk akan ' + (restore ? 'diaktifkan kembali.' : 'disembunyikan dari kasir (data & riwayat tetap ada).'), { ok: restore ? 'Aktifkan' : 'Arsipkan' }))) return;
  const n = await call('archiveProduk', { ids: ids, restore: restore }, el); if (n === undefined) return;
  ids.forEach(id => { if (S.pMap[id]) S.pMap[id].aktif = restore ? 1 : 0; }); PROD.sel = {}; prodList(); toast(n + ' produk diperbarui.', 'ok');
};

/* ---------- Form produk + foto ---------- */
function compressImage(file, max) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = () => rej(new Error('Gagal membaca gambar.'));
    r.onload = () => { const im = new Image(); im.onerror = () => rej(new Error('Berkas bukan gambar valid.')); im.onload = () => { const k = Math.min(1, (max || 800) / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.8)); }; im.src = r.result; };
    r.readAsDataURL(file);
  });
}
const autoKode = () => { let k; do { k = 'SKU-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 4).toUpperCase(); } while (S.pCode[k.toLowerCase()]); return k; };
ACT['prod-new'] = () => prodForm(null);
ACT['prod-edit'] = el => prodForm(S.pMap[el.dataset.id]);
function opts(list, sel) { return list.map(x => '<option' + (x === sel ? ' selected' : '') + '>' + esc(x) + '</option>').join(''); }
function prodForm(p) {
  const e = !!p;
  const m = openModal({
    title: e ? 'Ubah produk' : 'Tambah produk baru', size: 'xl', staticBack: true,
    body: '<form id="pfForm" onsubmit="return false" autocomplete="off"><div class="grid2" style="gap:16px"><div class="col" style="gap:12px"><div class="lbl">FOTO PRODUK</div><div class="dropzone" id="pfDrop">' + (p && p.foto ? '<img src="' + esc(p.foto) + '" alt="Foto produk" referrerpolicy="no-referrer">' : ic('camera', 36) + '<span class="md">Foto bisa diambil langsung dari kamera HP</span><span class="sm">Otomatis dikompres ±800 px sebelum diunggah</span>') + '</div><div class="row"><label class="btn grow" style="cursor:pointer">' + ic('camera', 16) + 'Kamera<input type="file" accept="image/*" capture="environment" id="pfCam" class="sr"></label><label class="btn grow" style="cursor:pointer">' + ic('upload', 16) + 'Pilih berkas<input type="file" accept="image/*" id="pfFile" class="sr"></label></div>' +
      '<div class="card" style="padding:12px;background:var(--surface-2)"><div class="lbl" style="margin-bottom:6px">PRATINJAU LABEL (58 × 30 mm)</div><div class="receipt c" style="padding:8px"><b id="pfLn" style="font-size:11px"></b><svg class="bc" id="pfBc" data-v=""></svg><div class="ln" style="margin-top:4px"><span id="pfLr" class="sm"></span><b id="pfLp"></b></div></div></div></div>' +
      '<div class="form-grid c2"><div class="field span2"><label>Nama lengkap produk *</label><input class="inp" name="nama" maxlength="120" required value="' + esc(p ? p.nama : '') + '"></div>' +
      '<div class="field"><label>Kode SKU / barcode *</label><div class="row"><input class="inp mono grow" name="kode" maxlength="40" required value="' + esc(p ? p.kode : '') + '"><button type="button" class="btn btn-icon" data-act="pf-auto" aria-label="Buat kode otomatis" title="Buat otomatis">' + ic('refresh', 16) + '</button><button type="button" class="btn btn-icon" data-act="pf-scan" aria-label="Pindai kode">' + ic('scan', 18) + '</button></div></div>' +
      '<div class="field"><label>Kategori</label><input class="inp" name="kategori" list="dlKat" value="' + esc(p ? p.kategori : '') + '"><datalist id="dlKat">' + csv('KATEGORI_PRODUK').map(k => '<option value="' + esc(k) + '">').join('') + '</datalist></div>' +
      '<div class="field"><label>Merek</label><input class="inp" name="merek" value="' + esc(p ? p.merek : '') + '"></div><div class="field"><label>Satuan</label><select class="sel" name="satuan">' + opts(csv('SATUAN'), p ? p.satuan : 'Pcs') + '</select></div>' +
      '<div class="field"><label>Lokasi rak</label><input class="inp" name="rak" placeholder="Rak A-02" value="' + esc(p ? p.rak : '') + '"></div><div class="field"></div>' +
      '<div class="field"><label>Harga beli / HPP (Rp)</label><input class="inp mono" name="hargaBeli" inputmode="numeric" data-inp="pf-calc" value="' + (p ? p.hargaBeli : '') + '"></div><div class="field"><label>Harga jual (Rp) *</label><input class="inp mono" name="hargaJual" inputmode="numeric" data-inp="pf-calc" required value="' + (p ? p.hargaJual : '') + '"></div>' +
      '<div class="span2 row between card" style="padding:10px 12px;background:var(--surface-2)"><span class="md sub">Estimasi margin (markup)</span><b class="mono" id="pfMg">—</b></div>' +
      (e ? '<div class="field"><label>Stok saat ini</label><input class="inp mono" value="' + p.stok + '" disabled></div><div class="field"><label>&nbsp;</label><span class="sm muted">Ubah stok lewat tab Stok Masuk / Opname agar tercatat di mutasi.</span></div>' : '<div class="field"><label>Stok awal</label><input class="inp mono" name="stok" inputmode="numeric" value="0"></div><div class="field"></div>') +
      '<div class="field"><label>Stok minimum (alert)</label><input class="inp mono" name="stokMin" inputmode="numeric" value="' + (p ? p.stokMin : 5) + '"></div><div class="field"><label>Stok maksimum (overstock)</label><input class="inp mono" name="stokMax" inputmode="numeric" value="' + (p ? p.stokMax : 0) + '"></div>' +
      '<label class="switch span2"><input type="checkbox" name="aktif"' + (!p || num(p.aktif, 1) !== 0 ? ' checked' : '') + '> Produk aktif (tampil di kasir)</label></div></div></form>',
    foot: '<button class="btn" data-act="modal-close">Batal</button><button class="btn btn-primary" data-act="pf-save" data-id="' + esc(p ? p.id : '') + '">' + ic('check', 16) + 'Simpan</button>'
  });
  m._img = null;
  const f = $('#pfForm', m.body), setImg = async file => { if (!file) return; try { const d = await compressImage(file, 800); m._img = { data: d, name: 'produk_' + Date.now() + '.jpg' }; $('#pfDrop').innerHTML = '<img src="' + d + '" alt="Pratinjau foto">'; } catch (er) { toast(er.message, 'err'); } };
  $('#pfCam', m.body).addEventListener('change', ev => setImg(ev.target.files[0])); $('#pfFile', m.body).addEventListener('change', ev => setImg(ev.target.files[0]));
  f.elements.kode.addEventListener('input', pfLabel); f.elements.nama.addEventListener('input', pfLabel); f.elements.rak.addEventListener('input', pfLabel); pfLabel(); pfCalc();
  m._f = f;
}
function pfLabel() {
  const f = $('#pfForm'); if (!f) return;
  $('#pfLn').textContent = f.elements.nama.value || 'Nama produk'; $('#pfLr').textContent = f.elements.rak.value ? 'RAK ' + f.elements.rak.value : ''; $('#pfLp').textContent = rp(num(f.elements.hargaJual.value));
  const k = f.elements.kode.value.trim(); $('#pfBc').dataset.v = k || '0';
  lib('barcode').then(() => { try { JsBarcode('#pfBc', k || '0', { format: 'CODE128', displayValue: true, fontSize: 11, height: 36, margin: 0, width: 1.4 }); } catch (e) {} }).catch(() => {});
}
function pfCalc() { const f = $('#pfForm'); if (!f) return; const b = num(f.elements.hargaBeli.value), j = num(f.elements.hargaJual.value), el = $('#pfMg'); if (!b || !j) { el.textContent = '—'; return; } const mg = Math.round((j - b) / b * 1000) / 10; el.textContent = (mg >= 0 ? '+' : '') + mg + '%  (Rp ' + fmt(j - b) + ')'; el.style.color = mg >= 0 ? 'var(--ok-tx)' : 'var(--danger)'; }
INP['pf-calc'] = () => { pfCalc(); pfLabel(); };
ACT['pf-auto'] = () => { const f = $('#pfForm'); f.elements.kode.value = autoKode(); pfLabel(); };
ACT['pf-scan'] = () => openScanner((code, m) => { const f = $('#pfForm'); if (f) { f.elements.kode.value = code; pfLabel(); } m.close(); });
ACT['pf-save'] = async el => {
  const m = modalOf(el), f = m._f, v = formVals(f), id = el.dataset.id;
  if (!v.nama.trim()) return fieldErr(f.elements.nama, 'Nama produk wajib diisi.');
  if (!v.kode.trim()) return fieldErr(f.elements.kode, 'Kode/barcode wajib diisi.');
  if (v.hargaJual === '' || num(v.hargaJual) < 0) return fieldErr(f.elements.hargaJual, 'Isi harga jual yang valid.');
  const dup = S.pCode[v.kode.trim().toLowerCase()]; if (dup && dup.id !== id) return fieldErr(f.elements.kode, 'Kode sudah dipakai: ' + dup.nama);
  await busy(el, async () => {
    let foto = id ? (S.pMap[id].foto || '') : '';
    if (m._img) { const up = await call('uploadImage', { data: m._img.data, name: m._img.name, mime: 'image/jpeg', kind: 'foto' }); if (!up) return; foto = up.url; }
    const p = { id: id || undefined, nama: v.nama, kode: v.kode.trim(), kategori: v.kategori, merek: v.merek, satuan: v.satuan, rak: v.rak, hargaBeli: num(v.hargaBeli), hargaJual: num(v.hargaJual), stok: num(v.stok), stokMin: num(v.stokMin), stokMax: num(v.stokMax), aktif: v.aktif ? 1 : 0, foto: foto };
    const r = await call('saveProduk', p); if (!r) return;
    const i = S.products.findIndex(x => x.id === r.id); if (i >= 0) S.products[i] = r; else S.products.push(r);
    indexProducts(); closeModal(m); refreshView(); toast('Produk "' + r.nama + '" disimpan.', 'ok');
  });
};

/* ---------- Stok masuk & opname ---------- */
function resolveProd(t) {
  t = String(t || '').trim().toLowerCase(); if (!t) return null;
  if (S.pCode[t]) return S.pCode[t];
  const a = activeProducts(); return a.find(p => p.nama.toLowerCase() === t) || a.find(p => p._s.includes(t)) || null;
}
const prodListHTML = () => '<datalist id="dlProd">' + activeProducts().slice(0, 2500).map(p => '<option value="' + esc(p.kode) + '">' + esc(p.nama) + '</option>').join('') + '</datalist>';
function picker(id, val) { return '<div class="field"><label>SKU / barcode / nama produk</label><div class="row"><input class="inp mono grow" id="' + id + '" list="dlProd" data-chg="pk-resolve" data-id="' + id + '" value="' + esc(val || '') + '" placeholder="Ketik atau pindai…"><button class="btn btn-dark btn-icon" data-act="pk-scan" data-id="' + id + '" aria-label="Pindai">' + ic('scan', 20) + '</button></div><div class="sm muted" id="' + id + 'Info"></div></div>'; }
const PK = {};
function pkSet(id, p) { PK[id] = p; const i = $('#' + id + 'Info'); if (i) i.innerHTML = p ? '<b>' + esc(p.nama) + '</b> · stok saat ini <b class="mono">' + fmt(p.stok) + ' ' + esc(p.satuan || '') + '</b>' : '<span style="color:var(--danger)">Produk tidak ditemukan.</span>'; if (id === 'opP') opCalc(); }
CHG['pk-resolve'] = el => { const p = resolveProd(el.value); if (p) el.value = p.kode; pkSet(el.dataset.id, p); };
ACT['pk-scan'] = el => { const id = el.dataset.id; openScanner((code, m) => { const p = S.pCode[String(code).toLowerCase()]; if (!p) return toast('Kode "' + code + '" tidak ditemukan.', 'err'); $('#' + id).value = p.kode; pkSet(id, p); m.close(); }); };
function restockView(b, pre) {
  b.innerHTML = '<div class="card" style="max-width:720px">' + prodListHTML() + '<div class="card-h"><h3>' + ic('package', 18) + ' Penerimaan stok cepat</h3><span class="badge b-info">Barang masuk</span></div><p class="sub md" style="margin-bottom:12px">Input nota kirim supplier untuk menambah saldo stok seketika tanpa membuka form lengkap.</p><div class="form-grid c2">' +
    '<div class="span2">' + picker('rsP', pre ? pre.kode : '') + '</div><div class="field"><label>Jumlah masuk *</label><input class="inp mono" id="rsQ" inputmode="numeric" placeholder="0"></div><div class="field"><label>HPP baru per unit (Rp)</label><input class="inp mono" id="rsH" inputmode="numeric" placeholder="biarkan kosong bila tetap"></div>' +
    '<div class="field"><label>Supplier / distributor</label><input class="inp" id="rsS" list="dlSup" placeholder="mis. PT Motul Prima Indonesia"><datalist id="dlSup">' + PROD.sup.map(s => '<option value="' + esc(s) + '">').join('') + '</datalist></div><div class="field"><label>No. surat jalan / invoice</label><input class="inp mono" id="rsN" placeholder="SJ-MTL-202610-092"></div></div>' +
    '<button class="btn btn-primary btn-lg btn-block" style="margin-top:16px" data-act="rs-save">' + ic('plus', 18) + 'Konfirmasi tambah stok</button></div>';
  if (pre) pkSet('rsP', pre);
}
ACT['rs-save'] = async el => {
  const p = PK.rsP, q = Math.floor(num($('#rsQ').value));
  if (!p) return fieldErr($('#rsP'), 'Pilih produk terlebih dahulu.'); if (q <= 0) return fieldErr($('#rsQ'), 'Jumlah masuk harus lebih dari 0.');
  const r = await call('stockIn', { produkId: p.id, qty: q, hargaBeli: num($('#rsH').value), supplier: $('#rsS').value, noSj: $('#rsN').value }, el); if (!r) return;
  const s = $('#rsS').value.trim(); if (s && PROD.sup.indexOf(s) < 0) PROD.sup.push(s);
  Object.assign(S.pMap[p.id], r); indexProducts(); PROD.mut = null; toast('Stok ' + p.nama + ' +' + q + ' → ' + r.stok + '.', 'ok'); restockView($('#prodBody')); updateLowBadge();
};
ACT['prod-restock'] = el => { PROD.tab = 'masuk'; $$('#prodTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === 'masuk')); restockView($('#prodBody'), S.pMap[el.dataset.id]); };
function opnameView(b) {
  b.innerHTML = '<div class="card" style="max-width:720px">' + prodListHTML() + '<div class="card-h"><h3>' + ic('clip', 18) + ' Koreksi stok fisik (opname)</h3><span class="badge b-warn">Butuh alasan</span></div><div class="form-grid c2"><div class="span2">' + picker('opP') + '</div>' +
    '<div class="field"><label>Stok sistem</label><input class="inp mono" id="opS" disabled></div><div class="field"><label>Stok fisik (hitung manual) *</label><input class="inp mono" id="opF" inputmode="numeric" data-inp="op-calc"></div>' +
    '<div class="span2 row between card" style="padding:10px 12px;background:var(--surface-2)"><span class="md sub">Selisih</span><b class="mono" id="opD">—</b></div>' +
    '<div class="field"><label>Alasan koreksi *</label><select class="sel" id="opR"><option value="">— Pilih alasan —</option>' + ['Selisih hitung fisik', 'Barang rusak', 'Barang hilang', 'Salah input sebelumnya', 'Lainnya'].map(x => '<option>' + x + '</option>').join('') + '</select></div><div class="field"><label>No. berita acara / keterangan</label><input class="inp" id="opC" maxlength="200"></div></div>' +
    '<button class="btn btn-primary btn-lg btn-block" style="margin-top:16px" data-act="op-save">' + ic('check', 18) + 'Posting koreksi stok</button></div>';
}
function opCalc() { const p = PK.opP; if (!$('#opS')) return; $('#opS').value = p ? p.stok : ''; const f = $('#opF').value; if (!p || f === '') { $('#opD').textContent = '—'; return; } const d = Math.floor(num(f)) - p.stok, e = $('#opD'); e.textContent = (d > 0 ? '+' : '') + d + ' ' + (p.satuan || ''); e.style.color = d === 0 ? 'var(--text-muted)' : d > 0 ? 'var(--ok-tx)' : 'var(--danger)'; }
INP['op-calc'] = opCalc;
ACT['op-save'] = async el => {
  const p = PK.opP; if (!p) return fieldErr($('#opP'), 'Pilih produk terlebih dahulu.');
  if ($('#opF').value === '') return fieldErr($('#opF'), 'Isi stok fisik.'); if (!$('#opR').value) return fieldErr($('#opR'), 'Alasan wajib dipilih.');
  const r = await call('stockAdjust', { produkId: p.id, fisik: Math.floor(num($('#opF').value)), alasan: $('#opR').value, catatan: $('#opC').value }, el); if (!r) return;
  Object.assign(S.pMap[p.id], r); indexProducts(); PROD.mut = null; toast('Koreksi diposting. Stok ' + p.nama + ' = ' + r.stok + '.', 'ok'); opnameView($('#prodBody')); updateLowBadge();
};
function mutasiView(b) {
  const draw = rows => { b.innerHTML = '<div class="card flat"><div style="padding:14px 16px" class="row between"><div><h3 style="font-size:16px;font-weight:700">Log mutasi stok terkini</h3><div class="sm muted">150 mutasi terakhir · seluruh perubahan stok tercatat di sini</div></div><button class="btn btn-sm" data-act="mut-reload">' + ic('refresh', 14) + 'Muat ulang</button></div>' + (rows ? (rows.length ? '<div class="scroll-x"><table class="pnl" style="min-width:760px"><thead><tr><th>Waktu</th><th>SKU &amp; nama</th><th>Jenis</th><th style="text-align:right">Qty</th><th style="text-align:right">Sebelum → Sesudah</th><th>Referensi</th><th style="text-align:left">Petugas</th></tr></thead><tbody>' + rows.map(r => '<tr><td class="mono sm">' + esc(fmtDT(r.tanggal)) + '</td><td><span class="tag">' + esc(r.kode) + '</span><div class="md">' + esc(r.nama) + '</div></td><td>' + mutBadge(r.jenis) + '</td><td class="mono b" style="text-align:right;color:' + (num(r.qty) < 0 ? 'var(--danger)' : 'var(--ok-tx)') + '">' + (num(r.qty) > 0 ? '+' : '') + r.qty + '</td><td class="mono" style="text-align:right">' + r.sebelum + ' → ' + r.sesudah + '</td><td class="mono sm">' + esc(r.ref || '') + '</td><td style="text-align:left;font-family:var(--font)">' + esc(r.user) + '</td></tr>').join('') + '</tbody></table></div>' : emptyState('history', 'Belum ada mutasi', '')) : '<div style="padding:16px">' + skelRows(5) + '</div>') + '</div>'; };
  draw(PROD.mut);
  if (!PROD.mut || PROD.mutStale !== false) api('listMutasi', {}).then(r => { PROD.mut = r; PROD.mutStale = false; if (PROD.tab === 'mutasi') draw(r); }).catch(e => { if (e.code !== 'AUTH') toast(e.message, 'err'); });
}
ACT['mut-reload'] = () => { PROD.mutStale = true; mutasiView($('#prodBody')); };
const mutBadge = j => '<span class="badge ' + ({ 'Penjualan': 'b-info', 'Pembelian': 'b-ok', 'Koreksi': 'b-warn', 'Retur': 'b-mute', 'Stok Awal': 'b-mute' }[j] || 'b-mute') + '">' + esc(j) + '</span>';

/* ---------- Impor / ekspor Excel ---------- */
const IMP_MAP = { kode: ['kode', 'sku', 'barcode', 'kode sku', 'kode/barcode'], nama: ['nama', 'nama produk', 'produk', 'nama barang'], kategori: ['kategori'], merek: ['merek', 'brand'], satuan: ['satuan', 'unit'], hargaBeli: ['harga beli', 'hpp', 'hargabeli', 'harga modal'], hargaJual: ['harga jual', 'hargajual', 'harga'], stok: ['stok', 'stock', 'qty', 'stok awal'], stokMin: ['stok min', 'stok minimum', 'stokmin', 'min'], stokMax: ['stok max', 'stok maksimum', 'stokmax', 'max'], rak: ['rak', 'lokasi', 'lokasi rak'] };
ACT['prod-import'] = () => {
  const m = openModal({ title: 'Impor produk dari Excel / CSV', body: '<p class="sub md">Kolom yang dikenali: <span class="mono sm">kode, nama, kategori, merek, satuan, harga beli, harga jual, stok, stok min, stok max, rak</span>. Kode yang sudah ada akan diperbarui (stok tidak diubah); kode baru ditambahkan beserta stok awal.</p><div class="dropzone" style="margin-top:12px" data-act="imp-pick">' + ic('upload', 32) + '<b>Pilih berkas .xlsx / .xls / .csv</b><span class="sm">atau seret ke sini</span><input type="file" id="impFile" accept=".xlsx,.xls,.csv" class="sr"></div><div id="impOut" style="margin-top:12px"></div>', foot: '<button class="btn" data-act="imp-tpl">' + ic('download', 16) + 'Unduh template</button><button class="btn" data-act="modal-close">Tutup</button>' });
  $('#impFile', m.body).addEventListener('change', e => e.target.files[0] && doImport(e.target.files[0]));
};
ACT['imp-pick'] = () => $('#impFile').click();
ACT['imp-tpl'] = async () => { await lib('xlsx'); const ws = XLSX.utils.aoa_to_sheet([['kode', 'nama', 'kategori', 'merek', 'satuan', 'harga beli', 'harga jual', 'stok', 'stok min', 'stok max', 'rak'], ['OLI-001', 'Oli Mesin 0.8L', 'Pelumas', 'Motul', 'Btl', 50000, 68000, 24, 10, 60, 'Rak A-01']]); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Produk'); XLSX.writeFile(wb, 'template-impor-produk.xlsx'); };
async function doImport(file) {
  const out = $('#impOut'); out.innerHTML = '<div class="row"><span class="spin"></span> Membaca berkas…</div>';
  try {
    await lib('xlsx'); const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' }), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
    if (!rows.length) throw new Error('Berkas kosong.');
    const hdr = {}; Object.keys(rows[0]).forEach(h => { const k = String(h).trim().toLowerCase(); Object.keys(IMP_MAP).forEach(f => { if (IMP_MAP[f].indexOf(k) >= 0) hdr[f] = h; }); });
    if (!hdr.kode || !hdr.nama) throw new Error('Kolom "kode" dan "nama" wajib ada.');
    const data = rows.map(r => { const o = {}; Object.keys(hdr).forEach(f => { o[f] = r[hdr[f]]; }); return o; });
    let added = 0, updated = 0, skipped = 0;
    for (let i = 0; i < data.length; i += 400) {
      out.innerHTML = '<div class="row"><span class="spin"></span> Mengunggah ' + Math.min(i + 400, data.length) + ' / ' + data.length + '…</div><div class="progress" style="margin-top:8px"><i style="width:' + Math.round(i / data.length * 100) + '%"></i></div>';
      const r = await api('importProduk', { rows: data.slice(i, i + 400) }); added += r.added; updated += r.updated; skipped += r.skipped;
    }
    out.innerHTML = '<div class="warn-banner" style="background:var(--ok-bg);color:var(--ok-tx)">' + ic('ok', 18) + '<div><b>Impor selesai.</b> Baru: ' + added + ' · Diperbarui: ' + updated + ' · Dilewati: ' + skipped + '</div></div>';
    await refreshBoot(); PROD.mut = null;
  } catch (e) { out.innerHTML = '<div class="err-banner">' + ic('alert', 18) + '<div>' + esc(e.message) + '</div></div>'; }
}
ACT['prod-export'] = async el => {
  await busy(el, async () => { try { await lib('xlsx'); const adm = isAdm(), rows = prodFiltered().map(p => { const o = { Kode: p.kode, Nama: p.nama, Kategori: p.kategori, Merek: p.merek, Satuan: p.satuan, 'Harga Jual': p.hargaJual, Stok: p.stok, 'Stok Min': p.stokMin, 'Stok Max': p.stokMax, Rak: p.rak, Status: stState(p) }; if (adm) o['Harga Beli'] = p.hargaBeli; return o; }); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Stok'); XLSX.writeFile(wb, 'stok-produk-' + todayStr() + '.xlsx'); toast(rows.length + ' produk diekspor.', 'ok'); } catch (e) { toast(e.message, 'err'); } });
};

/* ---------- Label barcode / QR ---------- */
ACT['prod-label1'] = el => labelModal([S.pMap[el.dataset.id]]);
ACT['prod-labels'] = () => labelModal(Object.keys(PROD.sel).map(id => S.pMap[id]).filter(Boolean));
function labelModal(list) {
  if (!list.length) return;
  const m = openModal({ title: 'Cetak label rak (58 × 30 mm)', body: '<div class="seg" id="lbSeg"><button class="on" data-t="bc">Barcode (Code128)</button><button data-t="qr">QR Code</button></div><div class="field" style="margin:12px 0"><label>Jumlah label per produk</label><input class="inp mono" id="lbN" inputmode="numeric" value="1"></div><div class="sm muted">' + list.length + ' produk dipilih: ' + esc(list.slice(0, 3).map(p => p.nama).join(', ')) + (list.length > 3 ? '…' : '') + '</div><div class="receipt c" style="margin-top:12px" id="lbPrev"></div>', foot: '<button class="btn" data-act="modal-close">Batal</button><button class="btn btn-primary" data-act="lb-print">' + ic('printer', 16) + 'Cetak label</button>' });
  m._list = list; $('#lbSeg', m.body).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#lbSeg button').forEach(x => x.classList.toggle('on', x === b)); lbPrev(m); }); lbPrev(m);
}
async function labelCode(p, type) {
  if (type === 'qr') { await lib('qr'); const q = qrcode(0, 'M'); q.addData(String(p.kode)); q.make(); return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); }
  return '<svg class="bc" data-v="' + esc(p.kode) + '"></svg>';
}
async function lbPrev(m) {
  const p = m._list[0], t = $('#lbSeg .on').dataset.t;
  try { $('#lbPrev').innerHTML = '<b style="font-size:11px">' + esc(p.nama) + '</b><div style="margin:6px auto;max-width:200px">' + await labelCode(p, t) + '</div><div class="mono sm">' + esc(p.kode) + '</div><div class="row between"><span class="sm">' + (p.rak ? 'RAK ' + esc(p.rak) : '') + '</span><b>' + rp(p.hargaJual) + '</b></div>'; if (t === 'bc') await drawBarcodes($('#lbPrev')); } catch (e) { $('#lbPrev').textContent = e.message; }
}
ACT['lb-print'] = async el => {
  const m = modalOf(el), t = $('#lbSeg .on').dataset.t, n = Math.min(60, Math.max(1, Math.floor(num($('#lbN').value, 1)))); let html = '';
  for (const p of m._list) { const code = await labelCode(p, t); for (let i = 0; i < n; i++) html += '<div class="p-label"><div style="font-size:8px;line-height:1.1;margin-bottom:1mm">' + esc(S.cfg.NAMA_BENGKEL || '') + '</div><div style="font-size:9px;line-height:1.15;max-height:7mm;overflow:hidden">' + esc(p.nama) + '</div><div style="height:12mm;margin:1mm 0;display:flex;justify-content:center">' + code + '</div><div style="display:flex;justify-content:space-between;font:600 8px JetBrains Mono,monospace"><span>' + esc(p.kode) + (p.rak ? ' · ' + esc(p.rak) : '') + '</span><span>' + fmt(p.hargaJual) + '</span></div></div>'; }
  printHTML(html, '@page{size:58mm 30mm;margin:0}');
};


/* ==========================================================================
   RIWAYAT TRANSAKSI (audit, cetak ulang, batal/retur dengan rollback stok)
   ========================================================================== */
const RIW = { q: '', status: 'all', list: null, cache: {}, sel: '', det: {} };
PER.riw = { k: 'hari', f: '', t: '', cb: () => loadRiwayat() };
PAGE_RENDER.riwayat = renderRiwayat; PAGE_REFRESH.riwayat = () => { if (!MODALS.length) riwList(); };
function renderRiwayat() {
  $('#pg-riwayat').innerHTML = '<div class="ph"><div><h2>Riwayat Transaksi</h2><p>Telusuri nota berdasarkan tanggal, nomor, pelanggan, atau plat.</p></div></div><div class="card" style="margin-bottom:12px">' + periodBar('riw', PER.riw) +
    '<div class="row wrap" style="gap:8px"><div class="inp-wrap grow" style="min-width:200px"><span data-ic="search"></span><input class="inp" data-inp="riw-q" placeholder="No. nota / pelanggan / plat…" value="' + esc(RIW.q) + '"></div><select class="sel" style="width:auto" data-chg="riw-st"><option value="all">Semua status</option>' + ['Selesai', 'Batal', 'Retur'].map(s => '<option' + (RIW.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div></div>' +
    '<div class="grid-side"><div class="card flat"><div id="riwSum" class="row between wrap" style="padding:12px 16px"></div><div id="riwList"></div></div><div class="card only-d" id="riwDet" style="align-self:start;position:sticky;top:76px"></div></div>';
  hydrate($('#pg-riwayat')); riwDetEmpty(); loadRiwayat();
}
const riwDetEmpty = () => { const d = $('#riwDet'); if (d) d.innerHTML = emptyState('receipt', 'Pilih nota', 'Detail nota akan tampil di sini.'); };
INP['riw-q'] = debounce(el => { RIW.q = el.value; riwList(); }, 200);
CHG['riw-st'] = el => { RIW.status = el.value; riwList(); };
function riwKey() { const r = periodRange(PER.riw.k, PER.riw.f, PER.riw.t); return r.from + '|' + r.to; }
async function loadRiwayat() {
  const key = riwKey(), r = periodRange(PER.riw.k, PER.riw.f, PER.riw.t);
  RIW.list = RIW.cache[key] || null; riwList();
  try { const rows = await api('listTrx', { from: r.from, to: r.to }); RIW.cache[key] = rows; if (riwKey() === key) { RIW.list = rows; riwList(); } }
  catch (e) { if (e.code !== 'AUTH') toast(e.code === 'NET' ? 'Offline: menampilkan data tersimpan.' : e.message, e.code === 'NET' ? 'warn' : 'err'); }
}
function riwRows() {
  const r = periodRange(PER.riw.k, PER.riw.f, PER.riw.t), server = RIW.list || [], ids = {}; server.forEach(t => { ids[t.id] = 1; });
  const local = S.localTrx.filter(t => !t.synced && !ids[t.id] && String(t.tanggal).slice(0, 10) >= r.from && String(t.tanggal).slice(0, 10) <= r.to).reverse();
  const q = RIW.q.toLowerCase().trim();
  return local.concat(server).filter(t => (RIW.status === 'all' || t.status === RIW.status) && (!q || (t.id + ' ' + (t.pelanggan || '') + ' ' + (t.plat || '') + ' ' + (t.mekanik || '')).toLowerCase().includes(q)));
}
function riwList() {
  const el = $('#riwList'); if (!el) return;
  if (RIW.list === null) { el.innerHTML = '<div style="padding:0 16px 16px">' + skelRows(5) + '</div>'; $('#riwSum').innerHTML = ''; return; }
  const rows = riwRows(), valid = rows.filter(t => t.status === 'Selesai');
  $('#riwSum').innerHTML = '<span class="md sub"><b>' + rows.length + '</b> nota · selesai <b>' + valid.length + '</b></span><span class="md">Total: <b class="mono">' + rp(valid.reduce((a, t) => a + num(t.total), 0)) + '</b></span>';
  el.innerHTML = rows.length ? rows.map(t => '<button class="trow" style="grid-template-columns:1fr auto;text-align:left;width:100%;' + (RIW.sel === t.id ? 'background:var(--primary-soft)' : '') + '" data-act="riw-open" data-id="' + esc(t.id) + '"><div><div class="row wrap" style="gap:6px"><b class="mono sm">' + esc(t.id) + '</b>' + (t.synced === false ? '<span class="badge b-warn">Menyinkron</span>' : '') + '</div><div class="sm muted">' + esc(fmtDT(t.tanggal)) + ' · ' + esc(t.kasir || '') + '</div><div class="row wrap" style="gap:6px;margin-top:4px">' + (t.plat ? '<span class="plate">' + esc(t.plat) + '</span>' : '') + '<span class="md">' + esc(t.pelanggan || 'Umum') + '</span></div></div><div class="col" style="align-items:flex-end;gap:4px"><b class="mono">' + rp(t.total) + '</b><span class="badge ' + (t.status === 'Selesai' ? 'b-ok' : 'b-bad') + '">' + esc(t.status) + '</span></div></button>').join('') : emptyState('receipt', 'Tidak ada transaksi', 'Tidak ada nota pada periode & filter ini.');
}
ACT['riw-open'] = async el => {
  const id = el.dataset.id; RIW.sel = id; riwList();
  const wide = matchMedia('(min-width:1024px)').matches, local = S.localTrx.find(t => t.id === id && !t.synced);
  let m = null; const box = () => wide ? $('#riwDet') : m.body;
  if (!wide) m = openModal({ title: 'Detail transaksi', size: 'lg', full: true, body: skelRows(4) }); else $('#riwDet').innerHTML = skelRows(4);
  let d = RIW.det[id];
  if (local) d = { trx: local, items: trxItems(local) };
  else if (!d) { try { d = await api('getTrx', { id: id }); RIW.det[id] = d; } catch (e) { if (e.code !== 'AUTH') toast(e.message, 'err'); if (m) m.close(); return; } }
  if (RIW.sel !== id && wide) return;
  box().innerHTML = trxDetail(d.trx, d.items, !!local);
  hydrate(box()); drawBarcodes(box());
};
function trxDetail(t, items, pending) {
  curReceipt = Object.assign({}, t, { items: items });
  const its = trxItems({ items: items }), adm = isAdm();
  return '<div class="row between wrap"><div><div class="lbl">NOMOR NOTA</div><b class="mono">' + esc(t.id) + '</b></div><span class="badge ' + (t.status === 'Selesai' ? 'b-ok' : 'b-bad') + '">' + esc(t.status) + '</span></div><div class="dash"></div>' +
    '<div class="form-grid c2 sm" style="gap:8px"><div><div class="muted">Tanggal</div><b>' + esc(fmtDT(t.tanggal)) + '</b></div><div><div class="muted">Kasir</div><b>' + esc(t.kasir) + '</b></div><div><div class="muted">Pelanggan</div><b>' + esc(t.pelanggan || 'Umum') + '</b></div><div><div class="muted">Kendaraan</div>' + (t.plat ? '<span class="plate">' + esc(t.plat) + '</span> ' : '') + esc(t.motor || '') + '</div><div><div class="muted">Mekanik</div><b>' + esc(t.mekanik || '—') + '</b></div><div><div class="muted">Pembayaran</div><b>' + esc(t.metode) + '</b></div></div><div class="dash"></div>' +
    its.map(i => '<div class="row between" style="padding:4px 0"><div><span class="tag">' + (i.tipe === 'jasa' ? 'JASA' : 'PART') + '</span> <span class="md">' + esc(i.nama) + '</span><div class="mono sm muted">' + i.qty + ' × ' + fmt(i.harga) + '</div></div><b class="mono md">' + rp(num(i.qty) * num(i.harga)) + '</b></div>').join('') + '<div class="dash"></div>' +
    '<div class="sum-row"><span>Subtotal</span><span class="v">' + rp(num(t.subtotalJasa) + num(t.subtotalPart)) + '</span></div>' + (num(t.diskon) ? '<div class="sum-row"><span>Diskon</span><span class="v">- ' + rp(t.diskon) + '</span></div>' : '') + (num(t.ppn) ? '<div class="sum-row"><span>PPN</span><span class="v">' + rp(t.ppn) + '</span></div>' : '') + '<div class="sum-row b" style="font-size:18px"><span>TOTAL</span><span class="v">' + rp(t.total) + '</span></div><div class="sum-row sub"><span>Dibayar</span><span class="v">' + rp(t.dibayar) + '</span></div><div class="sum-row sub"><span>Kembali</span><span class="v">' + rp(t.kembalian) + '</span></div>' +
    (t.status !== 'Selesai' && t.batalAlasan ? '<div class="err-banner" style="margin-top:8px">' + ic('alert', 16) + '<div>Dibatalkan oleh ' + esc(t.batalOleh) + ': ' + esc(t.batalAlasan) + '</div></div>' : '') +
    (adm && t.hppTotal !== undefined && t.status === 'Selesai' ? '<div class="sm muted" style="margin-top:8px">HPP ' + rp(t.hppTotal) + ' · Komisi ' + rp(t.komisi) + ' · Laba kotor ' + rp(num(t.subtotalJasa) + num(t.subtotalPart) - num(t.diskon) - num(t.hppTotal)) + '</div>' : '') +
    '<svg class="bc" data-v="' + esc(t.id) + '" style="display:block;margin:12px auto 0;max-width:240px"></svg>' +
    '<div class="row wrap" style="margin-top:12px"><button class="btn grow" data-act="rc-print">' + ic('printer', 16) + 'Cetak ulang</button><button class="btn grow" data-act="rc-wa">' + ic('msg', 16) + 'Kirim WA</button></div>' +
    (adm && t.status === 'Selesai' && !pending ? '<button class="btn btn-danger-soft btn-block" style="margin-top:8px" data-act="riw-void" data-id="' + esc(t.id) + '">' + ic('x', 16) + 'Batalkan / Retur nota ini</button>' : '') + (pending ? '<div class="warn-banner" style="margin-top:8px">' + ic('refresh', 16) + '<div>Nota masih menyinkron ke server.</div></div>' : '');
}
ACT['riw-void'] = el => {
  const id = el.dataset.id, d = RIW.det[id], nPart = d ? d.items.filter(i => i.tipe === 'produk').reduce((a, i) => a + num(i.qty), 0) : 0;
  openModal({ title: 'Batalkan / retur nota', staticBack: true, body: '<div class="warn-banner" style="margin-bottom:12px">' + ic('alert', 18) + '<div><b>' + esc(id) + '</b>: ' + nPart + ' unit sparepart akan dikembalikan ke stok secara otomatis dan tercatat di mutasi. Tindakan ini tidak dapat dibatalkan.</div></div><div class="seg" id="vdSeg"><button class="on" data-t="Batal">Batal nota</button><button data-t="Retur">Retur barang</button></div><div class="form-grid" style="margin-top:12px"><div class="field"><label>Alasan *</label><select class="sel" id="vdSel">' + ['Salah input item', 'Pelanggan membatalkan', 'Barang retur / rusak', 'Salah metode pembayaran', 'Lainnya'].map(x => '<option>' + x + '</option>').join('') + '</select></div><div class="field"><label>Keterangan tambahan</label><input class="inp" id="vdTxt" maxlength="120"></div><div class="field"><label>Kata sandi otorisasi (akun Anda) *</label><input class="inp" id="vdPin" type="password" autocomplete="current-password"></div></div>', foot: '<button class="btn" data-act="modal-close">Kembali</button><button class="btn btn-danger" data-act="vd-ok" data-id="' + esc(id) + '">Konfirmasi &amp; rollback stok</button>' });
  $('#vdSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) $$('#vdSeg button').forEach(x => x.classList.toggle('on', x === b)); });
};
ACT['vd-ok'] = async el => {
  const pin = $('#vdPin').value; if (!pin) return fieldErr($('#vdPin'), 'Masukkan kata sandi untuk otorisasi.');
  const alasan = $('#vdSel').value + ($('#vdTxt').value.trim() ? ' — ' + $('#vdTxt').value.trim() : '');
  const r = await call('voidTrx', { id: el.dataset.id, alasan: alasan, pin: pin, jenis: $('#vdSeg .on').dataset.t }, el); if (!r) return;
  applyStock(r.stockUpdates); delete RIW.det[el.dataset.id]; RIW.cache = {}; closeAllModals(); toast('Transaksi dibatalkan. Stok dikembalikan.', 'ok');
  refreshBoot(); loadRiwayat(); riwDetEmpty();
};

/* ==========================================================================
   PELANGGAN & MOTOR (CRM + rekam servis)
   ========================================================================== */
const CUS = { q: '', f: 'all', sel: '', hist: {} };
PAGE_RENDER.pelanggan = renderCus; PAGE_REFRESH.pelanggan = () => { if (!MODALS.length) cusList(); };
const daysSince = s => s ? Math.floor((Date.now() - new Date(String(s).slice(0, 10) + 'T00:00:00').getTime()) / 86400000) : 9999;
function cusStatus(c) { const v = num(c.visits), d = daysSince(c.lastVisit); return !v ? ['Baru', 'b-mute'] : d > 90 ? ['Tidak aktif', 'b-bad'] : v >= 3 ? ['Rutin', 'b-info'] : ['Aktif', 'b-ok']; }
function renderCus() {
  $('#pg-pelanggan').innerHTML = '<div class="ph"><div><h2>Pelanggan &amp; Motor</h2><p>Direktori pelanggan, kendaraan, dan rekam medis servis.</p></div><button class="btn btn-primary" data-act="cus-new">' + ic('plus', 18) + 'Tambah Pelanggan</button></div>' +
    '<div class="grid-side"><div class="col" style="min-width:0"><div class="card" style="padding:12px"><div class="inp-wrap"><span data-ic="search"></span><input class="inp" data-inp="cus-q" placeholder="Cari nama, HP, plat, motor…" value="' + esc(CUS.q) + '"></div><div class="chips" id="cusChips" style="margin-top:8px"></div></div><div class="col" id="cusList" style="gap:8px"></div></div><div class="card only-d" id="cusDet" style="align-self:start;position:sticky;top:76px"></div></div>';
  hydrate($('#pg-pelanggan')); cusList(); const d = $('#cusDet'); if (d) { if (CUS.sel && S.customers.find(c => c.id === CUS.sel)) showCus(CUS.sel, true); else d.innerHTML = emptyState('users', 'Pilih pelanggan', 'Riwayat servis dan motor akan tampil di sini.'); }
}
INP['cus-q'] = debounce(el => { CUS.q = el.value; cusList(); }, 180);
ACT['cus-f'] = el => { CUS.f = el.dataset.f; cusList(); };
function cusList() {
  const el = $('#cusList'); if (!el) return;
  const q = CUS.q.toLowerCase().trim(), all = S.customers;
  const cnt = { all: all.length, rutin: 0, baru: 0, off: 0 }; all.forEach(c => { const s = cusStatus(c)[0]; if (s === 'Rutin') cnt.rutin++; else if (s === 'Baru') cnt.baru++; else if (s === 'Tidak aktif') cnt.off++; });
  $('#cusChips').innerHTML = [['all', 'Semua'], ['rutin', 'Rutin'], ['off', 'Tidak aktif'], ['baru', 'Baru']].map(f => '<button class="chip' + (CUS.f === f[0] ? ' on' : '') + '" data-act="cus-f" data-f="' + f[0] + '">' + f[1] + ' <span class="n">' + cnt[f[0]] + '</span></button>').join('');
  const rows = all.filter(c => (!q || c._s.includes(q)) && (CUS.f === 'all' || (CUS.f === 'rutin' && cusStatus(c)[0] === 'Rutin') || (CUS.f === 'off' && cusStatus(c)[0] === 'Tidak aktif') || (CUS.f === 'baru' && cusStatus(c)[0] === 'Baru'))).slice(0, 80);
  el.innerHTML = rows.map(c => { const st = cusStatus(c); return '<button class="card" style="text-align:left;padding:12px;' + (CUS.sel === c.id ? 'border-color:var(--primary);background:var(--primary-soft)' : '') + '" data-act="cus-open" data-id="' + esc(c.id) + '"><div class="row" style="gap:12px"><div class="avatar">' + esc(initials(c.nama)) + '</div><div class="grow"><div class="row between"><b>' + esc(c.nama) + '</b><span class="badge ' + st[1] + '">' + st[0] + '</span></div><div class="row wrap" style="gap:6px;margin:4px 0">' + c.veh.map(v => '<span class="plate">' + esc(v.plat) + '</span>').join('') + '</div><div class="row between sm muted"><span>Terakhir: ' + (c.lastVisit ? fmtD(c.lastVisit) : '—') + '</span><span>' + num(c.visits) + '× kunjungan</span></div></div></div></button>'; }).join('') || emptyState('users', 'Pelanggan tidak ditemukan', 'Coba kata kunci lain atau tambah pelanggan baru.');
  if (S.customers.length > 80 && !q) el.insertAdjacentHTML('beforeend', '<div class="sm muted tc" style="padding:8px">Menampilkan 80 pertama — gunakan pencarian untuk mempersempit.</div>');
}
ACT['cus-open'] = el => showCus(el.dataset.id);
async function showCus(id, silent) {
  CUS.sel = id; if (!silent) cusList();
  const c = S.customers.find(x => x.id === id); if (!c) return;
  const wide = matchMedia('(min-width:1024px)').matches; let m = null;
  if (!wide) m = openModal({ title: c.nama, size: 'lg', full: true, body: '' });
  const box = () => wide ? $('#cusDet') : (m && m.body);
  const draw = hist => { const b = box(); if (!b) return; b.innerHTML = cusDetail(c, hist); hydrate(b); };
  draw(CUS.hist[id] || null);
  try { const h = await api('customerHistory', { id: id }); CUS.hist[id] = h; if (CUS.sel === id) draw(h); } catch (e) { if (e.code !== 'AUTH') { const b = box(); if (b) { const x = $('#cusHist', b); if (x) x.innerHTML = '<div class="warn-banner">' + ic('alert', 16) + '<div>' + esc(e.message) + '</div></div>'; } } }
}
function cusDetail(c, hist) {
  const st = cusStatus(c), step = num(c.km);
  return '<div class="row" style="gap:12px"><div class="avatar" style="width:52px;height:52px;font-size:18px">' + esc(initials(c.nama)) + '</div><div class="grow"><div class="row between wrap"><h3 style="font-size:18px">' + esc(c.nama) + '</h3><span class="badge ' + st[1] + '">' + st[0] + '</span></div><div class="sm muted mono">' + esc(c.hp || 'Tanpa nomor HP') + '</div></div></div>' + (c.alamat ? '<div class="sm sub" style="margin-top:8px">' + esc(c.alamat) + '</div>' : '') + (c.catatan ? '<div class="sm muted">Catatan: ' + esc(c.catatan) + '</div>' : '') +
    '<div class="row wrap" style="margin-top:12px"><button class="btn btn-sm" data-act="cus-edit" data-id="' + esc(c.id) + '">' + ic('pencil', 14) + 'Ubah</button>' + (c.hp ? '<button class="btn btn-sm" data-act="cus-wa" data-id="' + esc(c.id) + '">' + ic('msg', 14) + 'Pengingat servis</button>' : '') + '<button class="btn btn-sm" data-act="cus-pdf" data-id="' + esc(c.id) + '">' + ic('file', 14) + 'Rekam servis PDF</button></div><div class="dash"></div>' +
    '<div class="lbl" style="margin-bottom:8px">ARMADA MOTOR (' + c.veh.length + ')</div>' + (c.veh.map(v => '<div class="card" style="padding:10px;margin-bottom:8px;background:var(--surface-2)"><div class="row between"><span class="plate">' + esc(v.plat) + '</span><button class="btn btn-sm btn-primary" data-act="cus-wo" data-id="' + esc(c.id) + '" data-plat="' + esc(v.plat) + '">' + ic('plus', 14) + 'WO baru</button></div><div class="md b" style="margin-top:6px">' + esc(v.motor || 'Motor') + '</div><div class="row between sm muted"><span>Odometer <b class="mono">' + fmt(v.km) + ' km</b></span><span>Servis berikut ± <b class="mono">' + fmt(num(v.km) + 2000) + ' km</b></span></div></div>').join('') || '<div class="sm muted">Belum ada kendaraan terdaftar.</div>') +
    '<div class="dash"></div><div class="lbl" style="margin-bottom:8px">REKAM SERVIS</div><div id="cusHist">' + (hist === null ? skelRows(3) : hist.length ? hist.map(h => '<div style="padding:8px 0;border-top:1px dashed var(--border)"><div class="row between wrap"><b class="sm mono">' + esc(fmtD(h.tanggal)) + ' · ' + esc(h.id) + '</b><b class="mono md">' + rp(h.total) + '</b></div><div class="row wrap" style="gap:6px;margin:2px 0"><span class="plate">' + esc(h.plat) + '</span>' + (num(h.km) ? '<span class="tag">' + fmt(h.km) + ' km</span>' : '') + '<span class="sm muted">' + esc(h.mekanik || '') + '</span>' + (h.status !== 'Selesai' ? '<span class="badge b-bad">' + esc(h.status) + '</span>' : '') + '</div><div class="sm sub">' + esc(h.items.map(i => i[1] + (num(i[2]) > 1 ? ' ×' + i[2] : '')).join(', ')) + '</div></div>').join('') : '<div class="sm muted">Belum ada riwayat servis.</div>') + '</div>';
}
ACT['cus-wo'] = el => { const c = S.customers.find(x => x.id === el.dataset.id), v = c.veh.find(x => x.plat === el.dataset.plat) || {}; closeAllModals(); woForm(null); const f = $('#woForm'); f.elements.plat.value = v.plat || ''; f.elements.pelanggan.value = c.nama; f.elements.hp.value = c.hp || ''; f.elements.motor.value = v.motor || ''; f.elements.km.value = v.km || ''; f.dataset.cid = c.id; };
ACT['cus-wa'] = el => { const c = S.customers.find(x => x.id === el.dataset.id); const v = c.veh[0]; openLink(waLink(c.hp, 'Halo ' + c.nama + ', ini ' + (S.cfg.NAMA_BENGKEL || 'bengkel') + '. ' + (v ? 'Motor ' + (v.motor || v.plat) + ' Anda ' : 'Kendaraan Anda ') + 'sudah waktunya servis berkala' + (v && v.km ? ' (± ' + fmt(num(v.km) + 2000) + ' km)' : '') + '. Kami tunggu kedatangannya. Terima kasih.')); };
ACT['cus-new'] = () => cusForm(null);
ACT['cus-edit'] = el => cusForm(S.customers.find(c => c.id === el.dataset.id));
function vehRow(v) { return '<div class="row vrow" style="gap:6px"><input class="inp mono" data-k="plat" placeholder="Plat" style="text-transform:uppercase;flex:1.1" value="' + esc(v.plat || '') + '"><input class="inp" data-k="motor" placeholder="Motor" style="flex:1.4" value="' + esc(v.motor || '') + '"><input class="inp mono" data-k="km" placeholder="KM" inputmode="numeric" style="flex:.8" value="' + esc(v.km || '') + '"><button type="button" class="btn btn-icon btn-ghost" data-act="veh-del" aria-label="Hapus kendaraan">' + ic('trash', 16) + '</button></div>'; }
function cusForm(c) {
  openModal({ title: c ? 'Ubah pelanggan' : 'Pelanggan baru', size: 'lg', staticBack: true, body: '<div class="form-grid c2"><div class="field"><label>Nama *</label><input class="inp" id="cfN" maxlength="80" value="' + esc(c ? c.nama : '') + '"></div><div class="field"><label>No. HP</label><input class="inp mono" id="cfH" inputmode="tel" value="' + esc(c ? c.hp : '') + '"></div><div class="field span2"><label>Alamat</label><input class="inp" id="cfA" maxlength="200" value="' + esc(c ? c.alamat : '') + '"></div><div class="field span2"><label>Catatan</label><input class="inp" id="cfC" maxlength="300" value="' + esc(c ? c.catatan : '') + '"></div></div><div class="lbl" style="margin:12px 0 6px">KENDARAAN</div><div class="col" id="cfV">' + ((c && c.veh.length ? c.veh : [{}]).map(vehRow).join('')) + '</div><button class="btn btn-sm" style="margin-top:8px" data-act="veh-add">' + ic('plus', 14) + 'Tambah motor</button>', foot: '<button class="btn" data-act="modal-close">Batal</button><button class="btn btn-primary" data-act="cus-save" data-id="' + esc(c ? c.id : '') + '">' + ic('check', 16) + 'Simpan</button>' });
}
ACT['veh-add'] = () => { $('#cfV').insertAdjacentHTML('beforeend', vehRow({})); };
ACT['veh-del'] = el => el.closest('.vrow').remove();
ACT['cus-save'] = async el => {
  const n = $('#cfN').value.trim(); if (!n) return fieldErr($('#cfN'), 'Nama wajib diisi.');
  const veh = $$('.vrow', $('#cfV')).map(r => ({ plat: $('[data-k=plat]', r).value.trim().toUpperCase(), motor: $('[data-k=motor]', r).value.trim(), km: num($('[data-k=km]', r).value) })).filter(v => v.plat);
  const r = await call('saveCustomer', { id: el.dataset.id || undefined, nama: n, hp: $('#cfH').value, alamat: $('#cfA').value, catatan: $('#cfC').value, kendaraan: veh }, el); if (!r) return;
  const c = parseCust(r), i = S.customers.findIndex(x => x.id === c.id); if (i >= 0) S.customers[i] = c; else S.customers.unshift(c);
  closeAllModals(); CUS.sel = c.id; renderCus(); toast('Pelanggan disimpan.', 'ok');
};
ACT['cus-pdf'] = async el => {
  const c = S.customers.find(x => x.id === el.dataset.id), h = CUS.hist[c.id] || [];
  await busy(el, async () => { try { await lib('jspdf'); const { jsPDF } = window.jspdf, doc = new jsPDF(); doc.setFontSize(14); doc.text(S.cfg.NAMA_BENGKEL || 'Bengkel', 14, 16); doc.setFontSize(10); doc.text('Rekam Servis Kendaraan', 14, 22); doc.text('Pelanggan: ' + c.nama + '  |  HP: ' + (c.hp || '-'), 14, 30); doc.text('Motor: ' + c.veh.map(v => v.plat + ' ' + (v.motor || '')).join(', '), 14, 36); doc.autoTable({ startY: 42, head: [['Tanggal', 'No. Nota', 'Plat', 'KM', 'Pekerjaan & Sparepart', 'Total']], body: h.filter(x => x.status === 'Selesai').map(x => [fmtD(x.tanggal), x.id, x.plat, x.km ? fmt(x.km) : '-', x.items.map(i => i[1] + (num(i[2]) > 1 ? ' x' + i[2] : '')).join(', '), fmt(x.total)]), styles: { fontSize: 8 }, headStyles: { fillColor: [31, 91, 181] }, columnStyles: { 4: { cellWidth: 70 }, 5: { halign: 'right' } } }); doc.save('rekam-servis-' + c.nama.replace(/\W+/g, '-') + '.pdf'); } catch (e) { toast(e.message, 'err'); } });
};


/* ==========================================================================
   MEKANIK & KOMISI
   ========================================================================== */
const MEK = { data: null, cache: {} };
PER.mek = { k: 'bulan', f: '', t: '', cb: () => loadMek() };
PAGE_RENDER.mekanik = renderMek; PAGE_REFRESH.mekanik = () => { if (!MODALS.length && MEK.data) mekDraw(); };
function renderMek() {
  $('#pg-mekanik').innerHTML = '<div class="ph"><div><h2>Mekanik &amp; Komisi</h2><p>Kinerja unit servis, omzet jasa, dan hak komisi per mekanik.</p></div><div class="row wrap"><button class="btn" data-act="mek-new">' + ic('plus', 16) + 'Mekanik Baru</button><button class="btn btn-primary" data-act="mek-xls">' + ic('download', 16) + 'Ekspor Rekap (.xlsx)</button></div></div><div class="card" style="margin-bottom:12px">' + periodBar('mek', PER.mek) + '</div><div id="mekBody">' + skelRows(4) + '</div>';
  loadMek();
}
async function loadMek() {
  const r = periodRange(PER.mek.k, PER.mek.f, PER.mek.t), key = r.from + '|' + r.to;
  MEK.data = MEK.cache[key] || null; if (MEK.data) mekDraw(); else $('#mekBody') && ($('#mekBody').innerHTML = skelRows(4));
  try { const d = await api('report', r); MEK.cache[key] = d; if (S.page === 'mekanik') { MEK.data = d; mekDraw(); } } catch (e) { if (e.code !== 'AUTH') toast(e.message, 'err'); }
}
function mekDraw() {
  const b = $('#mekBody'), d = MEK.data; if (!b || !d) return;
  const by = {}; d.mech.forEach(m => { by[m.id] = m; });
  const list = S.mechAll.map(m => Object.assign({}, m, by[m.id] || { unit: 0, jasa: 0, komisi: 0 }));
  const tot = d.mech.reduce((a, m) => ({ unit: a.unit + m.unit, jasa: a.jasa + m.jasa, komisi: a.komisi + m.komisi }), { unit: 0, jasa: 0, komisi: 0 });
  const cur = id => S.wos.find(w => w.mekanikId === id && WO_ACTIVE.indexOf(w.status) >= 0);
  b.innerHTML = '<div class="kpis"><div class="card kpi"><span class="l">Unit servis selesai</span><div class="v">' + tot.unit + ' <span class="md muted b">unit</span></div></div><div class="card kpi"><span class="l">Omzet jasa mekanik</span><div class="v">' + rp(tot.jasa) + '</div></div><div class="card kpi"><span class="l">Total komisi</span><div class="v">' + rp(tot.komisi) + '</div></div><div class="card kpi"><span class="l">Rata-rata jasa / unit</span><div class="v">' + rp(tot.unit ? tot.jasa / tot.unit : 0) + '</div></div></div>' +
    '<div class="bays">' + list.map(m => { const w = cur(m.id); return '<div class="card col" style="gap:8px;' + (num(m.aktif, 1) === 0 ? 'opacity:.6' : '') + '"><div class="row" style="gap:10px"><div class="avatar">' + esc(initials(m.nama)) + '</div><div class="grow"><b>' + esc(m.nama) + '</b><div class="sm muted">' + esc(m.jabatan) + '</div></div>' + (w ? '<span class="badge b-info">BAY ' + esc(w.bay) + '</span>' : '<span class="badge b-mute">Standby</span>') + '</div><div class="sm sub">' + (w ? 'Menangani: <span class="plate">' + esc(w.plat) + '</span>' : 'Tidak ada unit dikerjakan') + '</div><div class="dash" style="margin:4px 0"></div><div class="row between sm"><span class="muted">Unit selesai</span><b class="mono">' + m.unit + '</b></div><div class="row between sm"><span class="muted">Omzet jasa</span><b class="mono">' + rp(m.jasa) + '</b></div><div class="row between sm"><span class="muted">Komisi ' + num(m.komisiPersen) + '%</span><b class="mono">' + rp(m.komisi) + '</b></div><div class="row"><button class="btn btn-sm grow" data-act="mek-det" data-id="' + esc(m.id) + '">Detail rekap</button><button class="btn btn-sm btn-dark grow" data-act="mek-slip" data-id="' + esc(m.id) + '">Slip komisi</button><button class="btn btn-sm btn-icon" data-act="mek-edit" data-id="' + esc(m.id) + '" aria-label="Ubah">' + ic('pencil', 14) + '</button></div></div>'; }).join('') + '</div>' +
    '<div class="card flat" style="margin-top:16px"><div style="padding:14px 16px"><h3 style="font-size:16px;font-weight:700">Log komisi jasa per nota</h3></div>' + mekLog(d, '') + '</div>';
  hydrate(b);
}
function mekLog(d, nama) {
  const rows = d.journal.filter(j => j.status === 'Selesai' && j.komisi > 0 && (!nama || j.mekanik === nama)).slice(0, 200);
  return rows.length ? '<div class="scroll-x"><table class="pnl" style="min-width:620px"><thead><tr><th>Waktu</th><th>No. nota</th><th>Plat</th><th style="text-align:left">Mekanik</th><th>Komisi</th></tr></thead><tbody>' + rows.map(j => '<tr><td class="mono sm" style="text-align:left;font-family:var(--mono)">' + esc(fmtDT(j.tanggal)) + '</td><td class="mono sm" style="text-align:left;font-family:var(--mono)">' + esc(j.id) + '</td><td style="text-align:left;font-family:var(--font)"><span class="plate">' + esc(j.plat) + '</span></td><td style="text-align:left;font-family:var(--font)">' + esc(j.mekanik) + '</td><td>' + rp(j.komisi) + '</td></tr>').join('') + '</tbody></table></div>' : emptyState('wrench', 'Belum ada komisi', 'Belum ada nota berkomisi pada periode ini.');
}
ACT['mek-det'] = el => { const m = S.mechAll.find(x => x.id === el.dataset.id), d = MEK.data; openModal({ title: 'Rekap ' + m.nama, size: 'lg', body: '<div class="sm muted" style="margin-bottom:8px">Periode ' + fmtD(d.from) + ' – ' + fmtD(d.to) + '</div>' + mekLog(d, m.nama) }); };
ACT['mek-slip'] = async el => {
  const m = S.mechAll.find(x => x.id === el.dataset.id), d = MEK.data, r = d.mech.find(x => x.id === m.id) || { unit: 0, jasa: 0, komisi: 0 };
  await busy(el, async () => { try { await lib('jspdf'); const { jsPDF } = window.jspdf, doc = new jsPDF({ format: 'a5' }); doc.setFontSize(14); doc.text(S.cfg.NAMA_BENGKEL || 'Bengkel', 14, 16); doc.setFontSize(11); doc.text('SLIP KOMISI MEKANIK', 14, 23); doc.setFontSize(9); doc.text('Nama: ' + m.nama + ' (' + m.jabatan + ')', 14, 31); doc.text('Periode: ' + fmtD(d.from) + ' s/d ' + fmtD(d.to), 14, 36); doc.autoTable({ startY: 42, body: [['Unit servis selesai', String(r.unit)], ['Omzet jasa', rp(r.jasa)], ['Skema komisi', num(m.komisiPersen) + '% dari jasa'], ['Total komisi', rp(r.komisi)]], styles: { fontSize: 9 }, theme: 'grid', columnStyles: { 1: { halign: 'right' } } }); doc.text('Dicetak: ' + fmtDT(nowStr()) + ' oleh ' + S.user.nama, 14, doc.lastAutoTable.finalY + 12); doc.save('slip-komisi-' + m.nama.replace(/\W+/g, '-') + '.pdf'); } catch (e) { toast(e.message, 'err'); } });
};
ACT['mek-xls'] = async el => { const d = MEK.data; if (!d) return; await busy(el, async () => { try { await lib('xlsx'); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(S.mechAll.map(m => { const r = d.mech.find(x => x.id === m.id) || {}; return { Mekanik: m.nama, Jabatan: m.jabatan, 'Komisi %': num(m.komisiPersen), 'Unit Selesai': r.unit || 0, 'Omzet Jasa': r.jasa || 0, Komisi: r.komisi || 0 }; })), 'Rekap Komisi'); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(d.journal.filter(j => j.status === 'Selesai' && j.komisi > 0).map(j => ({ Waktu: j.tanggal, Nota: j.id, Plat: j.plat, Mekanik: j.mekanik, Komisi: j.komisi }))), 'Log Komisi'); XLSX.writeFile(wb, 'rekap-komisi-' + d.from + '_' + d.to + '.xlsx'); } catch (e) { toast(e.message, 'err'); } }); };
ACT['mek-new'] = () => mekForm(null); ACT['mek-edit'] = el => mekForm(S.mechAll.find(m => m.id === el.dataset.id));
function mekForm(m) {
  openModal({ title: m ? 'Ubah mekanik' : 'Mekanik baru', staticBack: true, body: '<div class="form-grid c2"><div class="field span2"><label>Nama *</label><input class="inp" id="mfN" maxlength="80" value="' + esc(m ? m.nama : '') + '"></div><div class="field"><label>Jabatan</label><input class="inp" id="mfJ" value="' + esc(m ? m.jabatan : 'Mekanik') + '"></div><div class="field"><label>No. HP</label><input class="inp mono" id="mfH" inputmode="tel" value="' + esc(m ? m.hp : '') + '"></div><div class="field"><label>Gaji pokok (Rp)</label><input class="inp mono" id="mfG" inputmode="numeric" value="' + (m ? m.gajiPokok : 0) + '"></div><div class="field"><label>Komisi dari jasa (%)</label><input class="inp mono" id="mfK" inputmode="decimal" value="' + (m ? m.komisiPersen : 30) + '"></div><label class="switch span2"><input type="checkbox" id="mfA"' + (!m || num(m.aktif, 1) !== 0 ? ' checked' : '') + '> Mekanik aktif</label></div>', foot: '<button class="btn" data-act="modal-close">Batal</button><button class="btn btn-primary" data-act="mek-save" data-id="' + esc(m ? m.id : '') + '">' + ic('check', 16) + 'Simpan</button>' });
}
ACT['mek-save'] = async el => {
  if (!$('#mfN').value.trim()) return fieldErr($('#mfN'), 'Nama wajib diisi.');
  const r = await call('saveMekanik', { id: el.dataset.id || undefined, nama: $('#mfN').value, jabatan: $('#mfJ').value, hp: $('#mfH').value, gajiPokok: num($('#mfG').value), komisiPersen: num($('#mfK').value), aktif: $('#mfA').checked ? 1 : 0 }, el); if (!r) return;
  const i = S.mechAll.findIndex(x => x.id === r.id); if (i >= 0) S.mechAll[i] = r; else S.mechAll.push(r); S.mechanics = S.mechAll.filter(x => num(x.aktif, 1) !== 0);
  closeAllModals(); mekDraw(); toast('Mekanik disimpan.', 'ok');
};

/* ==========================================================================
   PENGELUARAN
   ========================================================================== */
const EXP = { list: null, cache: {}, img: null };
PER.exp = { k: 'bulan', f: '', t: '', cb: () => loadExp() };
PAGE_RENDER.pengeluaran = renderExp;
function renderExp() {
  const cats = csv('KATEGORI_BIAYA'), metodes = ['Kas Laci', 'Transfer', 'Debit/EDC', 'QRIS'];
  EXP.img = null;
  $('#pg-pengeluaran').innerHTML = '<div class="ph"><div><h2>Buku Pengeluaran</h2><p>Catat biaya operasional dan pantau kondisi kas.</p></div><button class="btn btn-primary" data-act="exp-xls">' + ic('download', 16) + 'Unduh Rekap (Excel)</button></div><div class="card" style="margin-bottom:12px">' + periodBar('exp', PER.exp) + '</div><div id="expKpi"></div>' +
    '<div class="grid-side" style="grid-template-columns:minmax(0,1fr)"><div class="grid2" style="align-items:start;grid-template-columns:minmax(0,1fr)"><div class="card" id="expForm"><div class="card-h"><h3>' + ic('plus', 18) + ' Catat pengeluaran baru</h3></div><div class="form-grid c2"><div class="field"><label>Tanggal</label><input class="inp" type="date" id="exD" value="' + todayStr() + '"></div><div class="field"><label>Kategori *</label><select class="sel" id="exC">' + opts(cats) + '</select></div><div class="field"><label>Nominal (Rp) *</label><div class="inp-pre"><span>Rp</span><input class="inp" id="exN" inputmode="numeric"></div></div><div class="field"><label>Sumber dana</label><select class="sel" id="exM">' + opts(metodes) + '</select></div><div class="field span2"><label>Keterangan</label><textarea class="txa" id="exK" maxlength="300" placeholder="Mis. Token listrik bulan November"></textarea></div><div class="field span2"><label>Foto bukti nota</label><div class="dropzone" id="exDrop" data-act="exp-pick">' + ic('camera', 28) + '<span class="md">Ambil foto / pilih berkas</span><input type="file" id="exFile" accept="image/*" class="sr"></div></div></div><div class="row" style="margin-top:12px"><button class="btn grow" data-act="exp-reset">Reset</button><button class="btn btn-primary grow" data-act="exp-save">' + ic('check', 16) + 'Simpan pengeluaran</button></div></div>' +
    '<div class="card flat"><div id="expList"></div></div></div></div>';
  hydrate($('#pg-pengeluaran'));
  $('#exFile').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { const d = await compressImage(f, 1000); EXP.img = d; $('#exDrop').innerHTML = '<img src="' + d + '" alt="Bukti">'; } catch (er) { toast(er.message, 'err'); } });
  loadExp();
}
ACT['exp-pick'] = () => $('#exFile').click();
ACT['exp-reset'] = () => renderExp();
async function loadExp() {
  const r = periodRange(PER.exp.k, PER.exp.f, PER.exp.t), key = r.from + '|' + r.to;
  EXP.list = EXP.cache[key] || null; expDraw();
  try { const l = await api('listExpenses', r); EXP.cache[key] = l; if (S.page === 'pengeluaran') { EXP.list = l; expDraw(); } } catch (e) { if (e.code !== 'AUTH') toast(e.message, 'err'); }
}
function expDraw() {
  const k = $('#expKpi'), l = $('#expList'); if (!k) return;
  if (!EXP.list) { l.innerHTML = '<div style="padding:16px">' + skelRows(4) + '</div>'; return; }
  const tot = EXP.list.reduce((a, e) => a + num(e.nominal), 0), by = {}; EXP.list.forEach(e => { by[e.kategori] = (by[e.kategori] || 0) + num(e.nominal); });
  const top = Object.keys(by).sort((a, b) => by[b] - by[a])[0];
  k.innerHTML = '<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))"><div class="card kpi"><span class="l">Total pengeluaran</span><div class="v">' + rp(tot) + '</div><div class="s">' + EXP.list.length + ' catatan</div></div><div class="card kpi"><span class="l">Kategori terbesar</span><div class="v" style="font-size:18px">' + esc(top || '—') + '</div><div class="s">' + (top ? rp(by[top]) + ' (' + Math.round(by[top] * 100 / tot) + '%)' : '') + '</div></div></div>';
  l.innerHTML = '<div style="padding:14px 16px"><h3 style="font-size:16px;font-weight:700">Buku kas harian &amp; audit nota</h3></div>' + (EXP.list.length ? EXP.list.map(e => '<div class="trow" style="grid-template-columns:auto 1fr auto"><button class="thumb" data-act="exp-view" data-id="' + esc(e.id) + '" aria-label="Lihat bukti">' + ic('file', 20) + (e.bukti ? '<img src="' + esc(e.bukti) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + '</button><div><div class="row wrap" style="gap:6px"><span class="badge b-mute">' + esc(e.kategori) + '</span><span class="sm muted">' + esc(fmtD(e.tanggal)) + ' · ' + esc(e.metode) + '</span></div><div class="md">' + esc(e.keterangan || '—') + '</div></div><div class="col" style="align-items:flex-end;gap:4px"><b class="mono">' + rp(e.nominal) + '</b><div class="row" style="gap:2px"><button class="btn btn-ghost btn-icon btn-sm" data-act="exp-print" data-id="' + esc(e.id) + '" aria-label="Cetak voucher">' + ic('printer', 14) + '</button><button class="btn btn-ghost btn-icon btn-sm" style="color:var(--danger)" data-act="exp-del" data-id="' + esc(e.id) + '" aria-label="Hapus">' + ic('trash', 14) + '</button></div></div></div>').join('') + '<div class="pager"><span class="sm muted">' + EXP.list.length + ' catatan</span><b class="mono">Total ' + rp(tot) + '</b></div>' : emptyState('wallet', 'Belum ada pengeluaran', 'Tidak ada catatan pada periode ini.'));
  hydrate(l);
}
ACT['exp-save'] = async el => {
  const n = num($('#exN').value); if (n <= 0) return fieldErr($('#exN'), 'Isi nominal pengeluaran.');
  await busy(el, async () => {
    let bukti = ''; if (EXP.img) { const up = await call('uploadImage', { data: EXP.img, name: 'bukti_' + Date.now() + '.jpg', mime: 'image/jpeg', kind: 'bukti' }); if (!up) return; bukti = up.url; }
    const r = await call('saveExpense', { tanggal: $('#exD').value, kategori: $('#exC').value, nominal: n, metode: $('#exM').value, keterangan: $('#exK').value, bukti: bukti }); if (!r) return;
    EXP.cache = {}; toast('Pengeluaran ' + rp(n) + ' tercatat.', 'ok'); renderExp();
  });
};
ACT['exp-del'] = async el => { if (!(await confirmBox('Hapus catatan?', 'Catatan pengeluaran akan dihapus permanen.', { danger: true, ok: 'Hapus' }))) return; const r = await call('delExpense', { id: el.dataset.id }, el); if (r) { EXP.cache = {}; EXP.list = EXP.list.filter(e => e.id !== el.dataset.id); expDraw(); toast('Catatan dihapus.', 'ok'); } };
ACT['exp-view'] = el => { const e = EXP.list.find(x => x.id === el.dataset.id); if (!e) return; openModal({ title: 'Bukti pengeluaran', body: (e.bukti ? '<img src="' + esc(e.bukti.replace('sz=w480', 'sz=w1000')) + '" alt="Bukti nota" style="width:100%;border-radius:8px" referrerpolicy="no-referrer">' : emptyState('file', 'Tidak ada foto bukti', '')) + '<div class="md" style="margin-top:8px"><b>' + esc(e.kategori) + '</b> · ' + rp(e.nominal) + '<br>' + esc(e.keterangan || '') + '</div>' }); };
ACT['exp-print'] = el => { const e = EXP.list.find(x => x.id === el.dataset.id); if (!e) return; printHTML('<div class="p-rcpt" style="--paper:48mm"><div class="c"><b>' + esc(S.cfg.NAMA_BENGKEL || '') + '</b><br>VOUCHER KAS KELUAR</div><hr><div class="ln"><span>Tanggal</span><span>' + esc(fmtD(e.tanggal)) + '</span></div><div class="ln"><span>Kategori</span><span>' + esc(e.kategori) + '</span></div><div class="ln"><span>Sumber</span><span>' + esc(e.metode) + '</span></div><hr><div>' + esc(e.keterangan || '') + '</div><hr><div class="ln"><b>NOMINAL</b><b>' + fmt(e.nominal) + '</b></div><hr><div class="c">Dibuat: ' + esc(e.user) + '<br><br><br>(Penerima)</div></div>', '@page{size:58mm auto;margin:2mm}'); };
ACT['exp-xls'] = async el => { if (!EXP.list) return; await busy(el, async () => { try { await lib('xlsx'); const r = periodRange(PER.exp.k, PER.exp.f, PER.exp.t), wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(EXP.list.map(e => ({ Tanggal: e.tanggal, Kategori: e.kategori, Keterangan: e.keterangan, 'Sumber Dana': e.metode, Nominal: num(e.nominal), Petugas: e.user }))), 'Pengeluaran'); XLSX.writeFile(wb, 'pengeluaran-' + r.from + '_' + r.to + '.xlsx'); } catch (e) { toast(e.message, 'err'); } }); };

/* ==========================================================================
   LAPORAN & ANALITIK
   ========================================================================== */
const LAP = { tab: 'ringkas', data: null, cache: {}, jq: '', jp: 1 };
PER.lap = { k: 'bulan', f: '', t: '', cb: () => loadLap() };
PAGE_RENDER.laporan = renderLap;
function renderLap() {
  $('#pg-laporan').innerHTML = '<div class="ph"><div><h2>Laporan &amp; Analitik Keuangan</h2><p>Omzet, HPP, beban operasional, dan laba bersih berbasis periode.</p></div><div class="exportbar"><button class="btn" data-act="lap-pdf">' + ic('file', 16) + 'Unduh / Cetak PDF</button><button class="btn btn-primary" data-act="lap-xls">' + ic('sheet', 16) + 'Unduh Excel (.xlsx)</button></div></div><div class="card" style="margin-bottom:12px">' + periodBar('lap', PER.lap) + '<div class="seg" id="lapTabs" style="margin-top:4px">' + [['ringkas', 'Penjualan & Omzet'], ['lr', 'Laba Rugi'], ['stok', 'Stok & HPP'], ['beban', 'Beban Biaya'], ['jurnal', 'Jurnal Transaksi']].map(t => '<button data-act="lap-tab" data-t="' + t[0] + '" class="' + (LAP.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div></div><div id="lapBody"></div>';
  loadLap();
}
ACT['lap-tab'] = el => { LAP.tab = el.dataset.t; $$('#lapTabs button').forEach(b => b.classList.toggle('on', b === el)); lapDraw(); };
async function loadLap() {
  const r = periodRange(PER.lap.k, PER.lap.f, PER.lap.t), key = r.from + '|' + r.to;
  LAP.data = LAP.cache[key] || null; LAP.jp = 1; lapDraw();
  try { const d = await api('report', r); LAP.cache[key] = d; if (S.page === 'laporan' && periodKey(PER.lap) === key) { LAP.data = d; lapDraw(); } } catch (e) { if (e.code !== 'AUTH') toast(e.message, 'err'); }
}
const periodKey = p => { const r = periodRange(p.k, p.f, p.t); return r.from + '|' + r.to; };
function lapDraw() {
  const b = $('#lapBody'); if (!b) return; const d = LAP.data;
  if (!d) { b.innerHTML = '<div class="kpis">' + '<div class="card skel" style="height:100px"></div>'.repeat(4) + '</div><div class="card skel" style="height:260px"></div>'; return; }
  const k = d.kpi, pct = (a, t) => t ? (Math.round(a * 1000 / t) / 10) + '%' : '—';
  const kpis = '<div class="kpis"><div class="card kpi"><span class="l">Total omzet (sebelum PPN)</span><div class="v">' + rp(k.omzet) + '</div><div class="s">Jasa ' + rp(k.jasa) + ' · Part ' + rp(k.part) + '</div></div><div class="card kpi"><span class="l">Volume operasional</span><div class="v">' + k.unit + ' <span class="md muted b">unit servis</span></div><div class="s">' + k.trx + ' transaksi · rata-rata ' + rp(k.rata) + '</div></div><div class="card kpi"><span class="l">HPP &amp; biaya</span><div class="v">' + rp(k.hpp + k.komisi + k.beban) + '</div><div class="s">HPP ' + rp(k.hpp) + ' · Beban ' + rp(k.beban) + '</div></div><div class="card kpi hl"><span class="l">Laba bersih (estimasi)</span><div class="v" style="color:' + (k.labaBersih >= 0 ? 'var(--ok-tx)' : 'var(--danger)') + '">' + rp(k.labaBersih) + '</div><div class="s">Margin ' + pct(k.labaBersih, k.omzet) + '</div></div></div>';
  let h = '';
  if (LAP.tab === 'ringkas') h = kpis + '<div class="grid2"><div class="card"><div class="card-h"><h3>Tren omzet harian</h3><span class="sm muted">' + fmtD(d.from) + ' – ' + fmtD(d.to) + '</span></div><div class="chart-box"><canvas id="chOmzet" role="img" aria-label="Grafik tren omzet harian"></canvas></div></div><div class="card"><div class="card-h"><h3>Top suku cadang terlaris</h3></div>' + (d.topParts.length ? '<div class="chart-box" style="height:' + Math.max(160, d.topParts.length * 30) + 'px"><canvas id="chTop" role="img" aria-label="Grafik produk terlaris"></canvas></div><div class="bar-list" style="margin-top:12px">' + d.topParts.map((p, i) => '<div class="bl"><span>' + (i + 1) + '. ' + esc(p.nama) + '</span><b class="mono">' + p.qty + ' · ' + rp(p.omzet) + '</b></div>').join('') + '</div>' : emptyState('chart', 'Belum ada penjualan part', 'Tidak ada data pada periode ini.')) + '</div></div>' + (d.topJasa.length ? '<div class="card" style="margin-top:16px"><div class="card-h"><h3>Jasa terlaris</h3></div><div class="bar-list">' + d.topJasa.map((p, i) => '<div class="bl"><span>' + (i + 1) + '. ' + esc(p.nama) + '</span><b class="mono">' + p.qty + 'x · ' + rp(p.omzet) + '</b></div>').join('') + '</div></div>' : '');
  else if (LAP.tab === 'lr') h = kpis + '<div class="card flat"><div class="scroll-x"><table class="pnl" style="min-width:560px"><thead><tr><th style="width:56px">Kode</th><th>Pos arus rekapitulasi keuangan</th><th style="width:90px;text-align:right">%</th><th>Nilai (IDR)</th></tr></thead><tbody>' + lrRows(k) .map(r => '<tr class="' + (r[0] === '=' ? 'sub' : '') + (r[4] ? ' fin' : '') + '"><td class="mono">[ ' + r[0] + ' ]</td><td>' + esc(r[1]) + '</td><td class="mono" style="text-align:right;font-family:var(--mono)">' + pct(Math.abs(r[2]), k.omzet) + '</td><td>' + (r[3] < 0 ? '(' + rp(-r[3]) + ')' : rp(r[3])) + '</td></tr>').join('') + '</tbody></table></div><div class="pager"><span class="sm muted">PPN terkumpul ' + rp(k.ppn) + ' tidak dihitung sebagai omzet.</span></div></div>';
  else if (LAP.tab === 'stok') h = lapStok(d);
  else if (LAP.tab === 'beban') h = '<div class="card"><div class="card-h"><h3>Beban per kategori</h3><b class="mono">' + rp(k.beban) + '</b></div>' + (d.expByCat.length ? '<div class="bar-list">' + d.expByCat.map(c => '<div><div class="bl"><span>' + esc(c.kategori) + '</span><b class="mono">' + rp(c.total) + ' · ' + pct(c.total, k.beban) + '</b></div><div class="progress"><i style="width:' + Math.round(c.total * 100 / k.beban) + '%"></i></div></div>').join('') + '</div>' : emptyState('wallet', 'Tidak ada beban', 'Belum ada pengeluaran pada periode ini.')) + '</div>';
  else h = lapJurnal(d);
  b.innerHTML = h; hydrate(b); if (LAP.tab === 'ringkas') renderCharts();
}
const lrRows = k => [['+', 'Pendapatan penjualan sparepart & pelumas (bruto)', k.part, k.part], ['+', 'Pendapatan ongkos jasa servis (bruto)', k.jasa, k.jasa], ['−', 'Diskon penjualan', -k.diskon, -k.diskon], ['=', 'TOTAL OMZET PENJUALAN BERSIH', k.omzet, k.omzet], ['−', 'Harga pokok penjualan (HPP) suku cadang', -k.hpp, -k.hpp], ['=', 'LABA KOTOR OPERASIONAL', k.labaKotor, k.labaKotor], ['−', 'Bagi hasil & komisi mekanik', -k.komisi, -k.komisi], ['−', 'Beban operasional kas keluar', -k.beban, -k.beban], ['=', 'LABA BERSIH OPERASIONAL BENGKEL', k.labaBersih, k.labaBersih, 1]];
function lapStok(d) {
  const act = activeProducts(), adm = isAdm(), sold = {}; d.topParts.forEach(p => { sold[p.kode] = 1; });
  const nilai = act.reduce((a, p) => a + p.stok * num(p.hargaBeli), 0), habis = act.filter(p => p.stok <= 0), tipis = act.filter(p => p.stok > 0 && p.stok <= p.stokMin), lambat = act.filter(p => p.stok > 0 && !sold[p.kode]).sort((a, b) => b.stok * num(b.hargaBeli) - a.stok * num(a.hargaBeli)).slice(0, 12);
  const tbl = (t, rows) => '<div class="card flat"><div style="padding:14px 16px"><h3 style="font-size:16px;font-weight:700">' + t + ' <span class="badge b-mute">' + rows.length + '</span></h3></div>' + (rows.length ? '<div class="scroll-x"><table class="pnl" style="min-width:520px"><tbody>' + rows.slice(0, 30).map(p => '<tr><td style="text-align:left;font-family:var(--font)"><span class="tag">' + esc(p.kode) + '</span> ' + esc(p.nama) + '</td><td class="mono">' + fmt(p.stok) + ' ' + esc(p.satuan || '') + (p.stokMin ? ' <span class="muted">(min ' + p.stokMin + ')</span>' : '') + '</td><td class="mono">' + (adm ? rp(p.stok * num(p.hargaBeli)) : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">Tidak ada.</div>') + '</div>';
  return '<div class="kpis"><div class="card kpi"><span class="l">Nilai persediaan (HPP)</span><div class="v">' + rp(nilai) + '</div></div><div class="card kpi"><span class="l">Stok habis</span><div class="v">' + habis.length + '</div></div><div class="card kpi"><span class="l">Stok menipis</span><div class="v">' + tipis.length + '</div></div><div class="card kpi"><span class="l">Part tanpa penjualan (periode ini)</span><div class="v">' + act.filter(p => p.stok > 0 && !sold[p.kode]).length + '</div></div></div><div class="grid2">' + tbl('Stok habis', habis) + tbl('Stok menipis', tipis) + '</div><div style="margin-top:16px">' + tbl('Berpotensi menumpuk (nilai stok terbesar)', lambat) + '</div>';
}
function jurnalRows(d) { const q = LAP.jq.toLowerCase().trim(); return d.journal.filter(j => !q || (j.id + ' ' + j.plat + ' ' + j.pelanggan + ' ' + j.mekanik + ' ' + j.items.map(i => i[1]).join(' ')).toLowerCase().includes(q)); }
function lapJurnal(d) {
  const rows = jurnalRows(d), per = 20, pages = Math.max(1, Math.ceil(rows.length / per)); if (LAP.jp > pages) LAP.jp = pages;
  const sl = rows.slice((LAP.jp - 1) * per, LAP.jp * per);
  return '<div class="card flat"><div class="row between wrap" style="padding:14px 16px;gap:8px"><h3 style="font-size:16px;font-weight:700">Jurnal log transaksi &amp; audit penjualan <span class="badge b-mute">' + rows.length + '</span></h3><div class="inp-wrap" style="min-width:220px"><span data-ic="search"></span><input class="inp" data-inp="jr-q" placeholder="Cari nota, plat, pelanggan…" value="' + esc(LAP.jq) + '"></div></div><div class="scroll-x"><table class="pnl" style="min-width:860px"><thead><tr><th style="text-align:left">Waktu / nota</th><th style="text-align:left">Plat &amp; pelanggan</th><th style="text-align:left">Rincian</th><th>HPP</th><th>Omzet</th><th>Status</th></tr></thead><tbody>' + (sl.map(j => '<tr><td style="text-align:left;font-family:var(--mono)" class="sm"><b>' + esc(j.id) + '</b><br>' + esc(fmtDT(j.tanggal)) + '</td><td style="text-align:left;font-family:var(--font)"><span class="plate">' + esc(j.plat || '—') + '</span><div class="sm">' + esc(j.pelanggan) + '</div></td><td style="text-align:left;font-family:var(--font)" class="sm">' + esc(j.items.map(i => i[1] + (num(i[2]) > 1 ? ' ×' + i[2] : '')).join(', ')) + '<div class="muted">Mek: ' + esc(j.mekanik || '—') + ' · Kasir: ' + esc(j.kasir) + '</div></td><td>' + rp(j.hpp) + '</td><td>' + rp(j.omzet) + '</td><td style="font-family:var(--font)"><span class="badge ' + (j.status === 'Selesai' ? 'b-ok' : 'b-bad') + '">' + esc(j.status) + '</span></td></tr>').join('') || '<tr><td colspan="6" style="text-align:center;font-family:var(--font)">Tidak ada transaksi.</td></tr>') + '</tbody></table></div><div class="pager"><span class="sm muted">Halaman ' + LAP.jp + ' / ' + pages + '</span><div class="pg"><button data-act="jr-pg" data-p="' + (LAP.jp - 1) + '"' + (LAP.jp <= 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">' + ic('left', 16) + '</button><button data-act="jr-pg" data-p="' + (LAP.jp + 1) + '"' + (LAP.jp >= pages ? ' disabled' : '') + ' aria-label="Berikutnya">' + ic('right', 16) + '</button></div></div></div>';
}
INP['jr-q'] = debounce(el => { LAP.jq = el.value; LAP.jp = 1; const b = $('#lapBody'); if (b && LAP.data) { b.innerHTML = lapJurnal(LAP.data); hydrate(b); const i = $('[data-inp="jr-q"]', b); i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250);
ACT['jr-pg'] = el => { LAP.jp = Math.max(1, +el.dataset.p); const b = $('#lapBody'); b.innerHTML = lapJurnal(LAP.data); hydrate(b); };
let CH = {};
function renderCharts() {
  const d = LAP.data; if (!d || S.page !== 'laporan' || LAP.tab !== 'ringkas') return;
  lib('chart').then(() => {
    const cs = getComputedStyle(document.documentElement), tx = cs.getPropertyValue('--text-muted').trim(), gr = cs.getPropertyValue('--border').trim(), pr = cs.getPropertyValue('--primary').trim();
    Object.keys(CH).forEach(k => CH[k].destroy()); CH = {};
    const c1 = $('#chOmzet'), c2 = $('#chTop'), base = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: tx, maxRotation: 0, autoSkip: true }, grid: { color: gr } }, y: { ticks: { color: tx, callback: v => v >= 1e6 ? (v / 1e6) + ' jt' : v >= 1e3 ? (v / 1e3) + ' rb' : v }, grid: { color: gr }, beginAtZero: true } } };
    if (c1) CH.o = new Chart(c1, { type: 'line', data: { labels: d.series.map(s => s.date.slice(8) + '/' + s.date.slice(5, 7)), datasets: [{ label: 'Omzet', data: d.series.map(s => s.omzet), borderColor: pr, backgroundColor: pr + '26', fill: true, tension: .3, pointRadius: d.series.length > 40 ? 0 : 3, borderWidth: 2 }] }, options: Object.assign({}, base, { plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => 'Omzet: ' + rp(c.parsed.y), afterLabel: c => d.series[c.dataIndex].trx + ' transaksi' } } } }) });
    if (c2 && d.topParts.length) CH.t = new Chart(c2, { type: 'bar', data: { labels: d.topParts.map(p => p.nama.length > 26 ? p.nama.slice(0, 25) + '…' : p.nama), datasets: [{ label: 'Terjual', data: d.topParts.map(p => p.qty), backgroundColor: pr, borderRadius: 4 }] }, options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => c.parsed.x + ' terjual · ' + rp(d.topParts[c.dataIndex].omzet) } } }, scales: { x: { ticks: { color: tx }, grid: { color: gr }, beginAtZero: true }, y: { ticks: { color: tx }, grid: { display: false } } } } });
  }).catch(() => { const e = $('#chOmzet'); if (e) e.parentElement.innerHTML = '<div class="warn-banner">' + ic('alert', 16) + '<div>Grafik tidak dapat dimuat (periksa koneksi). Data tetap tersedia di tabel.</div></div>'; });
}
ACT['lap-xls'] = async el => {
  const d = LAP.data; if (!d) return toast('Data laporan belum siap.', 'warn');
  await busy(el, async () => { try { await lib('xlsx'); const k = d.kpi, wb = XLSX.utils.book_new(), add = (n, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), n);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([[S.cfg.NAMA_BENGKEL], ['Laporan Keuangan'], ['Periode', fmtD(d.from) + ' s/d ' + fmtD(d.to)], ['Dicetak', fmtDT(nowStr()) + ' oleh ' + S.user.nama], [], ['Pos', 'Nilai (Rp)']].concat(lrRows(k).map(r => [r[1], r[3]])).concat([['PPN terkumpul (informasi)', k.ppn], ['Jumlah transaksi', k.trx], ['Unit servis', k.unit]])), 'Laba Rugi');
    add('Jurnal', d.journal.map(j => ({ Waktu: j.tanggal, Nota: j.id, Plat: j.plat, Pelanggan: j.pelanggan, Mekanik: j.mekanik, Kasir: j.kasir, Metode: j.metode, Status: j.status, Omzet: j.omzet, HPP: j.hpp, Komisi: j.komisi, 'Total + PPN': j.total })));
    add('Rincian Item', d.journal.flatMap(j => j.items.map(i => ({ Nota: j.id, Waktu: j.tanggal, Tipe: i[0], Item: i[1], Qty: num(i[2]), Harga: num(i[3]), Subtotal: num(i[2]) * num(i[3]), Status: j.status }))));
    add('Produk Terlaris', d.topParts.map(p => ({ Kode: p.kode, Produk: p.nama, Terjual: p.qty, Omzet: p.omzet }))); add('Beban', d.expenses.map(e => ({ Tanggal: e.tanggal, Kategori: e.kategori, Keterangan: e.keterangan, Nominal: num(e.nominal) })));
    add('Mekanik', d.mech.map(m => ({ Mekanik: m.nama, Unit: m.unit, 'Omzet Jasa': m.jasa, Komisi: m.komisi })));
    XLSX.writeFile(wb, 'laporan-' + d.from + '_' + d.to + '.xlsx'); toast('Laporan Excel diunduh.', 'ok'); } catch (e) { toast(e.message, 'err'); } });
};
ACT['lap-pdf'] = async el => {
  const d = LAP.data; if (!d) return toast('Data laporan belum siap.', 'warn');
  await busy(el, async () => { try { await lib('jspdf'); const { jsPDF } = window.jspdf, doc = new jsPDF(), k = d.kpi, head = { fillColor: [31, 91, 181] };
    doc.setFontSize(15); doc.text(S.cfg.NAMA_BENGKEL || 'Bengkel', 14, 15); doc.setFontSize(11); doc.text('Laporan Keuangan & Penjualan', 14, 22); doc.setFontSize(9); doc.text('Periode: ' + fmtD(d.from) + ' s/d ' + fmtD(d.to) + '   |   Dicetak: ' + fmtDT(nowStr()) + ' oleh ' + S.user.nama, 14, 28);
    doc.autoTable({ startY: 33, head: [['Ringkasan', 'Nilai']], body: [['Total omzet (sebelum PPN)', rp(k.omzet)], ['Jumlah transaksi', String(k.trx)], ['Unit servis', String(k.unit)], ['PPN terkumpul', rp(k.ppn)]], headStyles: head, styles: { fontSize: 9 }, columnStyles: { 1: { halign: 'right' } } });
    doc.autoTable({ startY: doc.lastAutoTable.finalY + 6, head: [['Laba Rugi', 'Nilai (Rp)']], body: lrRows(k).map(r => [r[1], fmt(r[3])]), headStyles: head, styles: { fontSize: 9 }, columnStyles: { 1: { halign: 'right' } }, didParseCell: h => { if (h.section === 'body' && /^(TOTAL|LABA)/.test(String(h.row.raw[0]))) h.cell.styles.fontStyle = 'bold'; } });
    if (d.topParts.length) doc.autoTable({ startY: doc.lastAutoTable.finalY + 6, head: [['Produk terlaris', 'Terjual', 'Omzet']], body: d.topParts.map(p => [p.nama, p.qty, fmt(p.omzet)]), headStyles: head, styles: { fontSize: 8 }, columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } } });
    if (d.expByCat.length) doc.autoTable({ startY: doc.lastAutoTable.finalY + 6, head: [['Beban per kategori', 'Nominal']], body: d.expByCat.map(c => [c.kategori, fmt(c.total)]), headStyles: head, styles: { fontSize: 8 }, columnStyles: { 1: { halign: 'right' } } });
    doc.addPage(); doc.setFontSize(11); doc.text('Jurnal transaksi (' + Math.min(d.journal.length, 400) + ' terbaru dari ' + d.journal.length + ')', 14, 15);
    doc.autoTable({ startY: 20, head: [['Waktu', 'Nota', 'Plat', 'Pelanggan', 'Rincian', 'Omzet', 'Status']], body: d.journal.slice(0, 400).map(j => [fmtDT(j.tanggal), j.id, j.plat, j.pelanggan, j.items.map(i => i[1]).join(', ').slice(0, 60), fmt(j.omzet), j.status]), headStyles: head, styles: { fontSize: 7 }, columnStyles: { 5: { halign: 'right' } } });
    doc.save('laporan-' + d.from + '_' + d.to + '.pdf'); toast('Laporan PDF diunduh.', 'ok'); } catch (e) { toast(e.message, 'err'); } });
};


/* ==========================================================================
   PENGATURAN
   ========================================================================== */
PAGE_RENDER.pengaturan = renderSet;
const SET = { logo: null };
function renderSet() {
  const c = S.cfg, sup = isSuper(), dis = sup ? '' : ' disabled';
  SET.logo = null;
  $('#pg-pengaturan').innerHTML = '<div class="ph"><div><h2>Pengaturan</h2><p>Identitas bengkel, struk, pajak, dan master data.</p></div><button class="btn btn-primary" data-act="set-save">' + ic('check', 16) + 'Simpan Pengaturan</button></div><div class="grid2" style="align-items:start">' +
    '<div class="col" style="gap:16px"><div class="card"><div class="card-h"><h3>Profil bengkel</h3></div><div class="form-grid"><div class="row" style="gap:12px"><div class="brand-mark" id="setLogo" style="width:56px;height:56px"></div><label class="btn" style="cursor:pointer">' + ic('upload', 16) + 'Unggah logo<input type="file" accept="image/*" id="setLogoFile" class="sr"></label></div><div class="field"><label>Nama bengkel</label><input class="inp" id="sNama" maxlength="80" value="' + esc(c.NAMA_BENGKEL) + '"></div><div class="field"><label>Alamat</label><input class="inp" id="sAlamat" maxlength="200" value="' + esc(c.ALAMAT) + '"></div><div class="field"><label>Telepon / WhatsApp</label><input class="inp mono" id="sTelp" inputmode="tel" value="' + esc(c.TELP) + '"></div></div></div>' +
    '<div class="card"><div class="card-h"><h3>Struk &amp; pajak</h3></div><div class="form-grid c2"><div class="field"><label>Ukuran kertas thermal</label><select class="sel" id="sKertas"><option value="58"' + (num(c.KERTAS_STRUK, 58) === 58 ? ' selected' : '') + '>58 mm</option><option value="80"' + (num(c.KERTAS_STRUK, 58) === 80 ? ' selected' : '') + '>80 mm</option></select></div><div class="field"><label>Prefix nomor nota</label><input class="inp mono" id="sPrefix" maxlength="8" value="' + esc(c.PREFIX_TRX) + '"></div><div class="field span2"><label>Footer struk</label><input class="inp" id="sFooter" maxlength="200" value="' + esc(c.FOOTER_STRUK) + '"></div><label class="switch"><input type="checkbox" id="sPpnOn"' + (num(c.PPN_AKTIF, 1) ? ' checked' : '') + dis + '> PPN aktif</label><div class="field"><label>Tarif PPN (%)</label><input class="inp mono" id="sPpn" inputmode="decimal" value="' + num(c.PPN_PERSEN, 11) + '"' + dis + '></div></div>' + (sup ? '' : '<div class="sm muted" style="margin-top:6px">Pengaturan PPN hanya dapat diubah Super Admin.</div>') + '</div>' +
    (sup ? '<div class="card"><div class="card-h"><h3>Operasional &amp; keamanan</h3></div><div class="form-grid c2"><div class="field"><label>Jumlah bay / lift</label><input class="inp mono" id="sBay" inputmode="numeric" value="' + num(c.JUMLAH_BAY, 4) + '"></div><div class="field"><label>Sesi berakhir otomatis (menit)</label><input class="inp mono" id="sSesi" inputmode="numeric" value="' + num(c.SESSION_MENIT, 30) + '"></div><div class="field span2"><label>Email ringkasan stok menipis (harian 07.00, opsional)</label><input class="inp" id="sEmail" type="email" value="' + esc(c.EMAIL_STOK) + '" placeholder="pemilik@email.com"></div></div><button class="btn btn-sm" style="margin-top:8px" data-act="set-trig">' + ic('clock', 14) + 'Aktifkan pengiriman email harian</button></div>' : '') + '</div>' +
    '<div class="col" style="gap:16px"><div class="card"><div class="card-h"><h3>Master data</h3></div><div class="form-grid"><div class="field"><label>Kategori produk (pisahkan koma)</label><textarea class="txa" id="sKatP" style="min-height:64px">' + esc(c.KATEGORI_PRODUK) + '</textarea></div><div class="field"><label>Kategori pengeluaran</label><textarea class="txa" id="sKatB" style="min-height:64px">' + esc(c.KATEGORI_BIAYA) + '</textarea></div><div class="field"><label>Metode pembayaran (kata pertama = default)</label><input class="inp" id="sMet" value="' + esc(c.METODE_BAYAR) + '"></div><div class="field"><label>Satuan</label><input class="inp" id="sSat" value="' + esc(c.SATUAN) + '"></div></div></div>' +
    '<div class="card flat"><div class="row between" style="padding:14px 16px"><h3 style="font-size:16px;font-weight:700">Layanan jasa servis</h3><button class="btn btn-sm btn-primary" data-act="svc-new">' + ic('plus', 14) + 'Layanan</button></div><div id="svcList"></div></div></div></div>';
  brandMark($('#setLogo')); drawSvc(); hydrate($('#pg-pengaturan'));
  $('#setLogoFile').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { const d = await compressImage(f, 400); SET.logo = d; $('#setLogo').innerHTML = '<img src="' + d + '" alt="Logo">'; } catch (er) { toast(er.message, 'err'); } });
}
function drawSvc() { const l = $('#svcList'); if (!l) return; l.innerHTML = S.services.map(s => '<div class="trow" style="grid-template-columns:1fr auto auto"><div><div class="md b">' + esc(s.nama) + '</div><div class="sm muted">' + esc(s.kategori) + '</div></div><b class="mono">' + rp(s.tarif) + '</b><button class="btn btn-icon btn-sm" data-act="svc-edit" data-id="' + esc(s.id) + '" aria-label="Ubah">' + ic('pencil', 14) + '</button></div>').join('') || emptyState('wrench', 'Belum ada layanan', 'Tambahkan jasa servis agar bisa dipilih di kasir.'); hydrate(l); }
ACT['svc-new'] = () => svcForm(null); ACT['svc-edit'] = el => svcForm(S.services.find(s => s.id === el.dataset.id));
function svcForm(s) { openModal({ title: s ? 'Ubah layanan' : 'Layanan baru', staticBack: true, body: '<div class="form-grid"><div class="field"><label>Nama layanan *</label><input class="inp" id="svN" maxlength="100" value="' + esc(s ? s.nama : '') + '"></div><div class="field"><label>Kategori</label><input class="inp" id="svK" value="' + esc(s ? s.kategori : 'Servis') + '"></div><div class="field"><label>Tarif (Rp)</label><input class="inp mono" id="svT" inputmode="numeric" value="' + (s ? s.tarif : '') + '"></div></div>', foot: (s ? '<button class="btn btn-danger-soft" data-act="svc-off" data-id="' + esc(s.id) + '">Nonaktifkan</button>' : '') + '<button class="btn" data-act="modal-close">Batal</button><button class="btn btn-primary" data-act="svc-save" data-id="' + esc(s ? s.id : '') + '">' + ic('check', 16) + 'Simpan</button>' }); }
ACT['svc-save'] = async el => {
  if (!$('#svN').value.trim()) return fieldErr($('#svN'), 'Nama wajib diisi.');
  const r = await call('saveLayanan', { id: el.dataset.id || undefined, nama: $('#svN').value, kategori: $('#svK').value, tarif: num($('#svT').value) }, el); if (!r) return;
  const i = S.services.findIndex(x => x.id === r.id); if (i >= 0) S.services[i] = r; else S.services.push(r); closeAllModals(); drawSvc(); toast('Layanan disimpan.', 'ok');
};
ACT['svc-off'] = async el => { if (!(await confirmBox('Nonaktifkan layanan?', 'Layanan tidak akan tampil lagi di kasir.', { danger: true, ok: 'Nonaktifkan' }))) return; const s = S.services.find(x => x.id === el.dataset.id); const r = await call('saveLayanan', Object.assign({}, s, { aktif: 0 })); if (r) { S.services = S.services.filter(x => x.id !== s.id); closeAllModals(); drawSvc(); toast('Layanan dinonaktifkan.', 'ok'); } };
ACT['set-save'] = async el => {
  const kv = { NAMA_BENGKEL: $('#sNama').value.trim(), ALAMAT: $('#sAlamat').value.trim(), TELP: $('#sTelp').value.trim(), KERTAS_STRUK: num($('#sKertas').value, 58), PREFIX_TRX: ($('#sPrefix').value.trim() || 'INV').toUpperCase(), FOOTER_STRUK: $('#sFooter').value.trim(), KATEGORI_PRODUK: $('#sKatP').value, KATEGORI_BIAYA: $('#sKatB').value, METODE_BAYAR: $('#sMet').value, SATUAN: $('#sSat').value };
  if (!kv.NAMA_BENGKEL) return fieldErr($('#sNama'), 'Nama bengkel wajib diisi.');
  if (isSuper()) { Object.assign(kv, { PPN_AKTIF: $('#sPpnOn').checked ? 1 : 0, PPN_PERSEN: num($('#sPpn').value, 11), JUMLAH_BAY: Math.min(12, Math.max(1, Math.floor(num($('#sBay').value, 4)))), SESSION_MENIT: Math.min(360, Math.max(5, Math.floor(num($('#sSesi').value, 30)))), EMAIL_STOK: $('#sEmail').value.trim() }); }
  await busy(el, async () => {
    if (SET.logo) { const up = await call('uploadImage', { data: SET.logo, name: 'logo.jpg', mime: 'image/jpeg', kind: 'logo' }); if (!up) return; kv.LOGO = up.url; }
    const cfg = await call('saveSettings', { kv: kv }); if (!cfg) return;
    S.cfg = cfg; if (S.raw) { S.raw.cfg = cfg; saveCache(); } userUI(); toast('Pengaturan disimpan.', 'ok'); renderSet();
  });
};
ACT['set-trig'] = async el => { const r = await call('installTriggers', {}, el); if (r) toast('Pengiriman email harian diaktifkan (07.00). Simpan email tujuan terlebih dahulu.', 'ok', 5000); };

/* ==========================================================================
   KEAMANAN (pengguna, log aktivitas, sesi)
   ========================================================================== */
const SEC = { tab: 'user', users: null, log: null, lq: '' };
PAGE_RENDER.keamanan = renderSec;
function renderSec() {
  $('#pg-keamanan').innerHTML = '<div class="ph"><div><h2>Keamanan</h2><p>Akun pengguna, hak akses, dan jejak aktivitas.</p></div></div><div class="seg" style="margin-bottom:12px" id="secTabs">' + [['user', 'Pengguna'], ['log', 'Log Aktivitas'], ['sesi', 'Sesi & Keamanan']].map(t => '<button data-act="sec-tab" data-t="' + t[0] + '" class="' + (SEC.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div><div id="secBody"></div>';
  secBody();
}
ACT['sec-tab'] = el => { SEC.tab = el.dataset.t; $$('#secTabs button').forEach(b => b.classList.toggle('on', b === el)); secBody(); };
async function secBody() {
  const b = $('#secBody'); if (!b) return;
  if (SEC.tab === 'user') {
    const draw = () => { b.innerHTML = '<div class="card flat"><div class="row between" style="padding:14px 16px"><h3 style="font-size:16px;font-weight:700">Pengguna</h3>' + (isSuper() ? '<button class="btn btn-sm btn-primary" data-act="usr-new">' + ic('plus', 14) + 'Pengguna</button>' : '<span class="badge b-mute">Hanya lihat</span>') + '</div>' + (SEC.users ? SEC.users.map(u => '<div class="trow" style="grid-template-columns:auto 1fr auto"><div class="avatar">' + esc(initials(u.nama)) + '</div><div><b>' + esc(u.nama) + '</b><div class="sm muted mono">' + esc(u.username) + ' · masuk ' + (u.loginTerakhir ? esc(fmtDT(u.loginTerakhir)) : 'belum pernah') + '</div></div><div class="row"><span class="badge ' + (u.peran === 'superadmin' ? 'b-ink' : u.peran === 'admin' ? 'b-info' : 'b-mute') + '">' + roleLabel(u.peran) + '</span><span class="badge ' + (u.status === 'aktif' ? 'b-ok' : 'b-bad') + '">' + esc(u.status) + '</span>' + (isSuper() ? '<button class="btn btn-icon btn-sm" data-act="usr-edit" data-id="' + esc(u.id) + '" aria-label="Ubah">' + ic('pencil', 14) + '</button>' : '') + '</div></div>').join('') : '<div style="padding:16px">' + skelRows(3) + '</div>') + '</div>'; };
    draw(); try { SEC.users = await api('listUsers'); if (SEC.tab === 'user') draw(); } catch (e) { if (e.code !== 'AUTH') toast(e.message, 'err'); }
  } else if (SEC.tab === 'log') {
    const draw = () => { const q = SEC.lq.toLowerCase(), rows = (SEC.log || []).filter(r => !q || (r.user + r.aksi + r.modul + r.detail).toLowerCase().includes(q)); b.innerHTML = '<div class="card flat"><div class="row between wrap" style="padding:14px 16px;gap:8px"><h3 style="font-size:16px;font-weight:700">Log aktivitas (300 terakhir)</h3><div class="inp-wrap" style="min-width:220px"><span data-ic="search"></span><input class="inp" data-inp="log-q" placeholder="Cari pengguna / aksi…" value="' + esc(SEC.lq) + '"></div></div>' + (SEC.log ? '<div class="scroll-x"><table class="pnl" style="min-width:720px"><thead><tr><th style="text-align:left">Waktu</th><th style="text-align:left">Pengguna</th><th style="text-align:left">Aksi</th><th style="text-align:left">Modul</th><th style="text-align:left">Detail</th></tr></thead><tbody>' + rows.map(r => '<tr><td class="mono sm" style="text-align:left;font-family:var(--mono)">' + esc(fmtDT(r.waktu)) + '</td><td style="text-align:left;font-family:var(--font)">' + esc(r.user) + '</td><td style="text-align:left;font-family:var(--font)"><b>' + esc(r.aksi) + '</b></td><td style="text-align:left;font-family:var(--font)">' + esc(r.modul) + '</td><td class="sm" style="text-align:left;font-family:var(--font)">' + esc(r.detail) + '</td></tr>').join('') + '</tbody></table></div>' : '<div style="padding:16px">' + skelRows(5) + '</div>') + '</div>'; hydrate(b); };
    draw(); try { SEC.log = await api('listLog'); if (SEC.tab === 'log') { const v = $('[data-inp="log-q"]'); const had = v && document.activeElement === v; draw(); if (had) $('[data-inp="log-q"]').focus(); } } catch (e) { if (e.code !== 'AUTH') toast(e.message, 'err'); }
  } else {
    b.innerHTML = '<div class="grid2" style="align-items:start"><div class="card"><div class="card-h"><h3>' + ic('lock', 18) + ' Ubah kata sandi saya</h3></div><div class="form-grid"><div class="field"><label>Kata sandi lama</label><input class="inp" type="password" id="pwO" autocomplete="current-password"></div><div class="field"><label>Kata sandi baru (min. 6 karakter)</label><input class="inp" type="password" id="pwN" autocomplete="new-password"></div><div class="field"><label>Ulangi kata sandi baru</label><input class="inp" type="password" id="pwR" autocomplete="new-password"></div></div><button class="btn btn-primary" style="margin-top:12px" data-act="pw-save">Simpan kata sandi</button></div><div class="card"><div class="card-h"><h3>' + ic('shield', 18) + ' Sesi &amp; keamanan</h3></div><div class="col sm sub" style="gap:8px"><div class="row between"><span>Sesi berakhir otomatis</span><b class="mono">' + num(S.cfg.SESSION_MENIT, 30) + ' menit tidak aktif</b></div><div class="row between"><span>Penyimpanan kata sandi</span><b>HMAC-SHA256 + salt</b></div><div class="row between"><span>Hak akses</span><b>Divalidasi di server</b></div><div class="row between"><span>Percobaan login gagal</span><b>Maks. 5 / 10 menit</b></div></div></div></div>';
  }
}
INP['log-q'] = debounce(el => { SEC.lq = el.value; secBody(); }, 250);
ACT['pw-save'] = async el => {
  const o = $('#pwO').value, n = $('#pwN').value, r = $('#pwR').value;
  if (!o) return fieldErr($('#pwO'), 'Isi kata sandi lama.'); if (n.length < 6) return fieldErr($('#pwN'), 'Minimal 6 karakter.'); if (n !== r) return fieldErr($('#pwR'), 'Kata sandi tidak sama.');
  const ok = await call('changeMyPassword', { old: o, next: n }, el); if (ok) { toast('Kata sandi diperbarui.', 'ok'); ['pwO', 'pwN', 'pwR'].forEach(i => $('#' + i).value = ''); }
};
ACT['usr-new'] = () => usrForm(null); ACT['usr-edit'] = el => usrForm(SEC.users.find(u => u.id === el.dataset.id));
function usrForm(u) {
  openModal({ title: u ? 'Ubah pengguna' : 'Pengguna baru', staticBack: true, body: '<div class="form-grid"><div class="field"><label>Nama *</label><input class="inp" id="uN" maxlength="80" value="' + esc(u ? u.nama : '') + '"></div><div class="field"><label>Username *</label><input class="inp mono" id="uU" maxlength="40" autocapitalize="none" value="' + esc(u ? u.username : '') + '"' + (u ? ' disabled' : '') + '></div><div class="field"><label>Peran</label><select class="sel" id="uP">' + [['superadmin', 'Super Admin'], ['admin', 'Admin'], ['kasir', 'Kasir / Staf']].map(r => '<option value="' + r[0] + '"' + (u && u.peran === r[0] ? ' selected' : '') + '>' + r[1] + '</option>').join('') + '</select></div><div class="field"><label>Status</label><select class="sel" id="uS"><option value="aktif"' + (!u || u.status === 'aktif' ? ' selected' : '') + '>Aktif</option><option value="nonaktif"' + (u && u.status === 'nonaktif' ? ' selected' : '') + '>Nonaktif</option></select></div><div class="field"><label>' + (u ? 'Atur ulang kata sandi (kosongkan jika tidak diubah)' : 'Kata sandi * (min. 6 karakter)') + '</label><input class="inp" type="password" id="uW" autocomplete="new-password"></div></div>', foot: '<button class="btn" data-act="modal-close">Batal</button><button class="btn btn-primary" data-act="usr-save" data-id="' + esc(u ? u.id : '') + '">' + ic('check', 16) + 'Simpan</button>' });
}
ACT['usr-save'] = async el => {
  if (!$('#uN').value.trim()) return fieldErr($('#uN'), 'Nama wajib diisi.'); const id = el.dataset.id;
  if (!id && !$('#uU').value.trim()) return fieldErr($('#uU'), 'Username wajib diisi.'); if (!id && $('#uW').value.length < 6) return fieldErr($('#uW'), 'Minimal 6 karakter.');
  const r = await call('saveUser', { id: id || undefined, nama: $('#uN').value, username: $('#uU').value, peran: $('#uP').value, status: $('#uS').value, password: $('#uW').value }, el); if (r) { closeAllModals(); toast('Pengguna disimpan.', 'ok'); SEC.users = null; secBody(); }
};

/* ==========================================================================
   INISIALISASI
   ========================================================================== */
function bootApp() {
  hydrate(); setThemeIcons(); updateChips();
  $('#loginForm').addEventListener('submit', doLogin);
  $('#lgEye').addEventListener('click', () => { const p = $('#lgPass'), s = p.type === 'password'; p.type = s ? 'text' : 'password'; $('#lgEye').setAttribute('aria-label', s ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'); });
  $('#lgChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; $$('#lgChips .chip').forEach(c => c.classList.toggle('on', c === b)); $('#lgFloat').value = b.dataset.v; });
  $('#lgFloat').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, ''); $$('#lgChips .chip').forEach(c => c.classList.toggle('on', c.dataset.v === e.target.value)); });
  $('#lgTheme').addEventListener('click', ACT.theme);
  const cached = ls.get('kb_boot', null);
  if (S.token && cached && cached.user) { applyBoot(cached); S.user = cached.user; startApp(); refreshBoot(); }   // render instan dari cache, sinkron di latar belakang
  else { S.token = ''; ls.del('kb_token'); showLogin(''); }
}
document.addEventListener('DOMContentLoaded', bootApp); // setelah semua modul (defer) termuat
// simpan halaman terakhir agar kembali ke tempat yang sama saat dibuka lagi
setInterval(() => { if (S.page) ls.set('kb_page', S.page); }, 3000);
