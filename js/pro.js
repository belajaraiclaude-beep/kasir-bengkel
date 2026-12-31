/* pro.js — prefetch, polling adaptif, PWA (gas-scale-turbo2 + gas-pwa-github) */
'use strict';
/* ---------- Prefetch data halaman saat idle: menu pertama kali dibuka langsung terisi ---------- */
let sudahPrefetch = 0;
function prefetchData() {
  if (!S.token || !S.online || Date.now() - sudahPrefetch < 60000) return;
  sudahPrefetch = Date.now();
  const simpan = (cache, r) => data => { cache[r.from + '|' + r.to] = data; };
  const hari = periodRange('hari'), bulan = periodRange('bulan');
  api('listTrx', hari).then(simpan(RIW.cache, hari)).catch(() => {});
  if (isAdm()) {
    api('report', bulan).then(d => { simpan(LAP.cache, bulan)(d); simpan(MEK.cache, bulan)(d); }).catch(() => {});
    api('listExpenses', bulan).then(simpan(EXP.cache, bulan)).catch(() => {});
  }
}
const saatIdle = f => ('requestIdleCallback' in window) ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 900);
/* niat: kursor/jari menyentuh menu → ambil sebelum diklik */
['pointerover', 'touchstart', 'focusin'].forEach(ev => document.addEventListener(ev, e => {
  const a = e.target.closest && e.target.closest('[data-go]');
  if (a && /riwayat|laporan|mekanik|pengeluaran/.test(a.dataset.go)) prefetchData();
}, { passive: true }));

/* ---------- Polling adaptif: hanya saat tab terlihat ---------- */
let aktifT = Date.now(), pulseT = Date.now();
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { aktifT = Date.now(); }, { passive: true }));
function pulseAdaptif() {
  if (document.hidden) return;
  const diam = Date.now() - aktifT > 120000, cepat = S.page === 'home' || S.page === 'kasir';
  if (Date.now() - pulseT >= (diam ? 180000 : cepat ? 30000 : 60000)) { pulseT = Date.now(); pulse(); }
}
const mulaiAwal = startApp;
startApp = function () { mulaiAwal(); saatIdle(prefetchData); };

/* ---------- PWA ---------- */
let promptPasang = null;
const terpasang = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const tombolPasang = tampil => $$('[data-act="pwa-install"]').forEach(b => b.classList.toggle('hide', !tampil));
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptPasang = e; tombolPasang(true); });
window.addEventListener('appinstalled', () => { tombolPasang(false); toast('Aplikasi terpasang di perangkat.', 'ok'); });
ACT['pwa-install'] = async () => {
  if (promptPasang) { promptPasang.prompt(); await promptPasang.userChoice; promptPasang = null; tombolPasang(false); }
  else openModal({ title: 'Pasang di HP', body: '<p><b>Android (Chrome):</b> menu ⋮ → <b>Tambahkan ke layar utama</b>.</p><p style="margin-top:8px"><b>iPhone (Safari):</b> tombol Bagikan → <b>Tambah ke Layar Utama</b>.</p>' });
};
if (/iphone|ipad/i.test(navigator.userAgent) && !terpasang()) document.addEventListener('DOMContentLoaded', () => tombolPasang(true));
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').then(reg => {
    reg.addEventListener('updatefound', () => { const sw = reg.installing; sw.addEventListener('statechange', () => { if (sw.state === 'installed' && navigator.serviceWorker.controller) toast('Versi baru tersedia. Tutup lalu buka lagi aplikasi untuk memperbarui.', 'info', 7000); }); });
  }).catch(() => {}));
}
document.addEventListener('DOMContentLoaded', hangatkan);
