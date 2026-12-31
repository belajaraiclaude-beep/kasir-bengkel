/* api.js — transport REST pengganti google.script.run (gas-pro-api + gas-scale-turbo2)
   POST text/plain (tanpa preflight) · batch baca per tik · dedupe · ulang otomatis · token bergeser */
'use strict';
const CFG = window.CONFIG || {};
const AKSI_BACA = new Set(['boot', 'pulse', 'listTrx', 'getTrx', 'report', 'listExpenses', 'listMutasi', 'customerHistory', 'listUsers', 'listLog', 'rahasia.status', 'notif.status', 'notif.antrean', 'crm.list', 'struk.list', 'verifikasi']);
const inflight = {};
let antre = null;
const jeda = ms => new Promise(r => setTimeout(r, ms));
const galat = (msg, code) => { const e = new Error(msg); e.code = code; return e; };

async function kirim(body, bolehUlang, coba) {
  coba = coba || 0;
  const ctrl = new AbortController(), batas = setTimeout(() => ctrl.abort(), 45000);
  try {
    if (!/^https?:\/\//.test(CFG.GAS_API_URL || '')) throw galat('Alamat server belum diisi di js/config.js.', 'CONFIG');
    const r = await fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow', signal: ctrl.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const res = JSON.parse(await r.text());
    if (!res.success && res.code === 'SERVER_BUSY' && coba < 2) { await jeda(700 * (coba + 1)); return kirim(body, bolehUlang, coba + 1); }
    return res;
  } catch (e) {
    if (e.code === 'CONFIG') throw e;
    if (bolehUlang && coba < 2 && navigator.onLine) { await jeda(600 * (coba + 1)); return kirim(body, bolehUlang, coba + 1); }
    throw galat(e.name === 'AbortError' ? 'Server tidak merespons (batas waktu).' : 'Koneksi ke server gagal.', 'NET');
  } finally { clearTimeout(batas); }
}
let kurasT = 0;
function olah(res) {
  if (res.tokenBaru && S.token) { S.token = res.tokenBaru; ls.set('kb_token', res.tokenBaru); }
  if (res.nq) { clearTimeout(kurasT); kurasT = setTimeout(() => api('notif.kuras').catch(() => {}), 600); } // kirim notifikasi di latar
  if (res.success) return res.data;
  if (res.code === 'AUTH') authExpired();
  throw galat(res.message || 'Terjadi kesalahan.', res.code || 'ERR');
}
async function kirimAntre() {
  const q = antre; antre = null;
  while (q.length) {
    const paket = q.splice(0, 10);
    try {
      if (paket.length === 1) { const j = paket[0]; j.ok(await kirim({ token: S.token, action: j.a, payload: j.p }, true)); continue; }
      const res = await kirim({ token: S.token, action: 'batch', payload: { calls: paket.map(j => ({ action: j.a, payload: j.p })) } }, true);
      if (res.tokenBaru && S.token) { S.token = res.tokenBaru; ls.set('kb_token', res.tokenBaru); }
      paket.forEach((j, i) => j.ok(res.success ? res.data[i] : res));
    } catch (e) { paket.forEach(j => j.gagal(e)); }
  }
}
/** Sama dengan api() versi lama: mengembalikan data, melempar Error ber-`code`. */
function api(action, payload) {
  const p = payload || {};
  if (!AKSI_BACA.has(action)) return kirim({ token: S.token, action: action, payload: p }, false).then(olah); // TULIS: tidak diulang saat jaringan putus
  const key = action + '|' + JSON.stringify(p) + '|' + S.token;
  if (inflight[key]) return inflight[key];
  const pr = new Promise((ok, gagal) => {
    if (!antre) { antre = []; setTimeout(kirimAntre, 0); }
    antre.push({ a: action, p: p, ok: ok, gagal: gagal });
  }).then(olah);
  inflight[key] = pr;
  pr.then(() => delete inflight[key], () => delete inflight[key]);
  return pr;
}
function hangatkan() {
  try { if (Date.now() - (+sessionStorage.getItem('warm') || 0) < 240000 || !CFG.GAS_API_URL) return; sessionStorage.setItem('warm', Date.now()); fetch(CFG.GAS_API_URL + '?w=1', { mode: 'no-cors' }).catch(() => {}); } catch (e) {}
}
