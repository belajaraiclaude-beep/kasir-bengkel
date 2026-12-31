/* notif.js — halaman Notifikasi & CRM (gas-notifikasi-wa-crm) */
'use strict';
PAGES.notif = { title: 'Notifikasi & CRM', icon: 'bell', roles: ADM };
const NTF = { tab: 'atur', st: null, kontak: null, antre: null, q: '' };
PAGE_RENDER.notif = function () {
  $('#pg-notif').innerHTML = '<div class="ph"><div><h2>Notifikasi &amp; CRM</h2><p>WhatsApp (Fonnte), email, kontak pelanggan, dan pesan massal.</p></div></div><div class="seg" id="ntfTabs" style="margin-bottom:12px">' + [['atur', 'Pengaturan'], ['kontak', 'Kontak'], ['blast', 'Pesan massal'], ['antre', 'Antrean']].map(t => '<button data-act="ntf-tab" data-t="' + t[0] + '" class="' + (NTF.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div><div id="ntfBody"></div>';
  ntfBody();
};
ACT['ntf-tab'] = el => { NTF.tab = el.dataset.t; $$('#ntfTabs button').forEach(b => b.classList.toggle('on', b === el)); ntfBody(); };
async function ambil(kunci, aksi, gambar) {
  if (NTF[kunci]) gambar(); else $('#ntfBody').innerHTML = skelRows(4);
  const tab = NTF.tab;
  try { NTF[kunci] = await api(aksi); if (NTF.tab === tab && S.page === 'notif') gambar(); } catch (e) { if (e.code !== 'AUTH') toast(e.message, 'err'); }
}
function ntfBody() {
  if (NTF.tab === 'atur') return ambil('st', 'notif.status', gAtur);
  if (NTF.tab === 'kontak') return ambil('kontak', 'crm.list', gKontak);
  if (NTF.tab === 'antre') return ambil('antre', 'notif.antrean', gAntre);
  gBlast();
}
function gAtur() {
  const b = $('#ntfBody'), c = S.cfg, sup = isSuper(), tk = NTF.st.rahasia.FONNTE_TOKEN, dis = sup ? '' : ' disabled';
  b.innerHTML = '<div class="grid2" style="align-items:start"><div class="card col" style="gap:12px"><h3 style="font-size:16px">Kanal</h3><label class="switch"><input type="checkbox" id="nWa"' + (num(c.NOTIF_WA_AKTIF) ? ' checked' : '') + dis + '> Aktifkan WhatsApp</label><div class="field"><label>Token Fonnte ' + (tk.ada ? '<span class="badge b-ok">' + esc(tk.samar) + '</span>' : '<span class="badge b-warn">belum diisi</span>') + '</label><input class="inp mono" type="password" id="nTok" autocomplete="off" placeholder="Kosongkan bila tidak diubah"' + dis + '></div><div class="field"><label>No. WA pemilik</label><input class="inp mono" id="nOwn" inputmode="tel" value="' + esc(c.WA_OWNER) + '"' + dis + '></div><label class="switch"><input type="checkbox" id="nEm"' + (num(c.NOTIF_EMAIL_AKTIF) ? ' checked' : '') + dis + '> Aktifkan Email</label><div class="field"><label>Email pemilik</label><input class="inp" type="email" id="nMail" value="' + esc(c.EMAIL_OWNER) + '"' + dis + '></div>' + (sup ? '<div class="row wrap"><button class="btn btn-primary" data-act="ntf-simpan">Simpan</button><button class="btn" data-act="ntf-tes">Kirim tes WA ke pemilik</button></div><button class="btn btn-sm" data-act="set-trig">Aktifkan pemicu pengiriman (1 menit)</button>' : '<div class="sm muted">Hanya Super Admin yang dapat mengubah.</div>') + '</div>' +
    '<div class="card col" style="gap:12px"><h3 style="font-size:16px">Kejadian &amp; isi pesan</h3><div class="sm muted">Variabel: {nama} {bengkel} {nota} {plat} {total} {metode} {tautan} {oleh} {alasan} {daftar}</div>' + NTF.st.events.map(e => '<div class="col nev" data-k="' + e.kode + '" style="gap:4px;border-top:1px dashed var(--border);padding-top:8px"><b class="md">' + esc(e.label) + '</b><div class="row"><label class="switch"><input type="checkbox" data-c="wa"' + (num(e.wa) ? ' checked' : '') + dis + '> WA</label>' + (e.ke === 'pemilik' ? '<label class="switch"><input type="checkbox" data-c="email"' + (num(e.email) ? ' checked' : '') + dis + '> Email</label>' : '') + '</div><textarea class="txa" style="min-height:70px;font-size:13px" data-c="pesan"' + dis + '>' + esc(e.pesan) + '</textarea></div>').join('') + '</div></div>';
}
ACT['ntf-simpan'] = async el => {
  const m = {}; $$('.nev').forEach(n => { const em = $('[data-c=email]', n); m[n.dataset.k] = { wa: $('[data-c=wa]', n).checked ? 1 : 0, email: em && em.checked ? 1 : 0, pesan: $('[data-c=pesan]', n).value }; });
  await busy(el, async () => {
    if ($('#nTok').value.trim() && !(await call('rahasia.simpan', { FONNTE_TOKEN: $('#nTok').value.trim() }))) return;
    const cfg = await call('saveSettings', { kv: { NOTIF_WA_AKTIF: $('#nWa').checked ? 1 : 0, NOTIF_EMAIL_AKTIF: $('#nEm').checked ? 1 : 0, WA_OWNER: $('#nOwn').value.trim(), EMAIL_OWNER: $('#nMail').value.trim(), NOTIF_MATRIKS: JSON.stringify(m) } });
    if (!cfg) return; S.cfg = cfg; if (S.raw) { S.raw.cfg = cfg; saveCache(); } toast('Pengaturan notifikasi disimpan.', 'ok'); NTF.st = null; ntfBody();
  });
};
ACT['ntf-tes'] = async el => { const r = await call('notif.tes', { kanal: 'WA', tujuan: $('#nOwn').value }, el); if (r) toast(r.terkirim ? 'Pesan tes terkirim.' : 'Masuk antrean. Cek tab Antrean.', r.terkirim ? 'ok' : 'warn'); };
function gKontak() {
  const q = NTF.q.toLowerCase(), rows = NTF.kontak.filter(k => !q || (k.nama + k.hp + k.tag).toLowerCase().includes(q));
  $('#ntfBody').innerHTML = '<div class="card flat"><div class="row between wrap" style="padding:14px 16px"><div class="row wrap"><button class="btn btn-sm btn-primary" data-act="crm-sync">' + ic('refresh', 14) + 'Sinkron dari Pelanggan</button><button class="btn btn-sm" data-act="crm-cek">Cek nomor WA</button></div><input class="inp" style="max-width:240px" data-inp="crm-q" placeholder="Cari kontak / tag" value="' + esc(NTF.q) + '"></div><div id="crmList">' + crmRows(rows) + '</div></div>';
}
function crmRows(rows) { return rows.slice(0, 100).map(k => '<div class="trow" style="grid-template-columns:1fr auto"><div><b>' + esc(k.nama) + '</b> <span class="badge b-mute">' + esc(k.segmen) + '</span><div class="sm muted mono">' + esc(k.hp) + (k.statusWA ? ' · ' + esc(k.statusWA) : '') + (k.tag ? ' · #' + esc(k.tag) : '') + '</div></div><div class="row">' + (k.optOut === 'YA' ? '<span class="badge b-bad">Opt-out</span>' : '') + '<button class="btn btn-sm" data-act="crm-edit" data-id="' + esc(k.id) + '">Atur</button></div></div>').join('') || emptyState('users', 'Belum ada kontak', 'Tekan "Sinkron dari Pelanggan".'); }
INP['crm-q'] = debounce(el => { NTF.q = el.value; const q = el.value.toLowerCase(); $('#crmList').innerHTML = crmRows(NTF.kontak.filter(k => !q || (k.nama + k.hp + k.tag).toLowerCase().includes(q))); }, 180);
ACT['crm-sync'] = async el => { const r = await call('crm.sync', {}, el); if (r) { toast('Kontak baru ' + r.baru + ', diperbarui ' + r.diperbarui + '.', 'ok'); ambil('kontak', 'crm.list', gKontak); } };
ACT['crm-cek'] = async el => { const r = await call('crm.cekwa', {}, el); if (r) { toast(r.diperiksa + ' nomor diperiksa.', 'ok'); ambil('kontak', 'crm.list', gKontak); } };
ACT['crm-edit'] = el => { const k = NTF.kontak.find(x => x.id === el.dataset.id); openModal({ title: k.nama, body: '<div class="form-grid"><div class="field"><label>Tag / segmen</label><input class="inp" id="kTag" value="' + esc(k.tag) + '"></div><div class="field"><label>Catatan</label><input class="inp" id="kCat" value="' + esc(k.catatan) + '"></div><label class="switch"><input type="checkbox" id="kOpt"' + (k.optOut === 'YA' ? ' checked' : '') + '> Jangan kirimi pesan (opt-out)</label></div>', foot: '<button class="btn" data-act="modal-close">Batal</button><button class="btn btn-primary" data-act="crm-simpan" data-id="' + esc(k.id) + '">Simpan</button>' }); };
ACT['crm-simpan'] = async el => { const r = await call('crm.simpan', { id: el.dataset.id, tag: $('#kTag').value, catatan: $('#kCat').value, optOut: $('#kOpt').checked }, el); if (r) { closeAllModals(); ambil('kontak', 'crm.list', gKontak); } };
function gBlast() {
  $('#ntfBody').innerHTML = '<div class="card col" style="max-width:640px;gap:12px"><div class="field"><label>Judul kampanye</label><input class="inp" id="bJudul" maxlength="80"></div><div class="field"><label>Sasaran</label><select class="sel" id="bSeg"><option value="semua">Semua pelanggan</option><option value="rutin">Pelanggan rutin (≥3 kunjungan)</option><option value="tidak_aktif">Tidak datang &gt;90 hari</option><option value="tag">Berdasarkan tag…</option></select></div><div class="field"><label>Tag (bila sasaran = tag)</label><input class="inp" id="bTag"></div><div class="field"><label>Pesan ({nama}, {bengkel})</label><textarea class="txa" id="bPesan">Halo {nama}, {bengkel} punya promo servis bulan ini. Balas STOP bila tidak ingin menerima pesan.</textarea></div><button class="btn btn-primary" data-act="ntf-blast">' + ic('msg', 16) + 'Masukkan ke antrean</button><div class="sm muted">Dikirim bertahap (20 per menit, jeda acak). Kontak opt-out dan nomor tidak terdaftar dilewati.</div></div>';
}
ACT['ntf-blast'] = async el => {
  const seg = $('#bSeg').value === 'tag' ? 'tag:' + $('#bTag').value.trim() : $('#bSeg').value;
  if (!(await confirmBox('Kirim pesan massal?', 'Pesan akan dikirim ke semua kontak yang cocok. Pastikan mereka bersedia menerima.', { ok: 'Kirim' }))) return;
  const r = await call('notif.blast', { judul: $('#bJudul').value, pesan: $('#bPesan').value, sasaran: seg }, el); if (r) { toast(r.total + ' pesan masuk antrean.', 'ok'); NTF.antre = null; }
};
function gAntre() {
  $('#ntfBody').innerHTML = '<div class="card flat"><div class="row between" style="padding:14px 16px"><h3 style="font-size:16px">150 pesan terakhir</h3><button class="btn btn-sm" data-act="ntf-kuras">' + ic('refresh', 14) + 'Proses sekarang</button></div>' + (NTF.antre.map(a => '<div class="trow" style="grid-template-columns:1fr auto"><div><b class="md">' + esc(a.nama || a.tujuan) + '</b> <span class="tag">' + esc(a.kanal) + '</span><div class="sm muted">' + esc(fmtDT(a.dibuat)) + ' · ' + esc(a.event) + (a.respon ? ' · ' + esc(a.respon) : '') + '</div></div><span class="badge ' + (a.status === 'Terkirim' ? 'b-ok' : a.status === 'Gagal' ? 'b-bad' : 'b-warn') + '">' + esc(a.status) + '</span></div>').join('') || emptyState('bell', 'Antrean kosong', '')) + '</div>';
}
ACT['ntf-kuras'] = async el => { const r = await call('notif.kuras', {}, el); if (r) { toast('Terkirim ' + r.terkirim + ', gagal ' + r.gagal + '.', 'info'); ambil('antre', 'notif.antrean', gAntre); } };
