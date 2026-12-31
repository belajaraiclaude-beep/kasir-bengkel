/* struk.js — printer 58/80mm: browser · Bluetooth ESC/POS · RawBT, template & QR (gas-struk-resi-printer).
   Tanpa template kustom, tampilan struk SAMA dengan versi lama. */
'use strict';
const TPL_AWAL = '[C][B][2]{{TOKO}}\n[C]{{ALAMAT}}\n{{?TELP}}[C]{{TELP}}\n{{/TELP}}[-]\n[LR]No||{{NOTA}}\n[LR]Tgl||{{TANGGAL}}\n{{?PLAT}}[LR]Plat||{{PLAT}}\n{{/PLAT}}[LR]Kasir||{{KASIR}}\n[-]\n{{#ITEM}}[L]{{NAMA}}\n[LR]  {{QTY}} x {{HARGA|angka}}||{{SUBTOTAL|angka}}\n{{/ITEM}}[-]\n{{?DISKON}}[LR]Diskon||-{{DISKON|angka}}\n{{/DISKON}}{{?PPN}}[LR]PPN||{{PPN|angka}}\n{{/PPN}}[B][LR]TOTAL||{{TOTAL|rp}}\n[LR]{{METODE}}||{{BAYAR|angka}}\n{{?KEMBALI}}[LR]Kembali||{{KEMBALI|angka}}\n{{/KEMBALI}}[-]\n{{?URL}}[QR]{{URL}}\n[C]Pindai untuk cek keaslian\n{{/URL}}[C]{{FOOTER}}\n[CUT]';
const dataStruk = t => ({ TOKO: S.cfg.NAMA_BENGKEL || '', ALAMAT: S.cfg.ALAMAT || '', TELP: S.cfg.TELP || '', NOTA: t.id, TANGGAL: fmtDT(t.tanggal), PLAT: t.plat || '', PELANGGAN: t.pelanggan || '', MEKANIK: t.mekanik || '', KASIR: t.kasir || '', DISKON: num(t.diskon), PPN: num(t.ppn), TOTAL: num(t.total), METODE: String(t.metode || 'Tunai').toUpperCase(), BAYAR: num(t.dibayar), KEMBALI: num(t.kembalian), URL: num(S.cfg.STRUK_QR) ? (t.verifUrl || '') : '', FOOTER: S.cfg.FOOTER_STRUK || '' });
const isiVar = (s, d) => s.replace(/\{\{(\w+)(?:\|(rp|angka))?\}\}/g, (m, k, f) => d[k] === undefined ? '' : f === 'rp' ? rp(d[k]) : f === 'angka' ? fmt(d[k]) : String(d[k]));
function barisStruk(t, tpl) {
  const d = dataStruk(t);
  let s = String(tpl || S.cfg.STRUK_TEMPLATE || TPL_AWAL).replace(/\{\{#ITEM\}\}([\s\S]*?)\{\{\/ITEM\}\}/g, (m, b) => trxItems(t).map(i => isiVar(b, { NAMA: i.nama, QTY: num(i.qty), HARGA: num(i.harga), SUBTOTAL: num(i.qty) * num(i.harga) })).join(''));
  s = s.replace(/\{\{\?(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (m, k, b) => d[k] ? b : '');
  return isiVar(s, d).split('\n').filter(l => l.trim() !== '').map(l => {
    const o = { t: 'text', al: 'L' }; let m;
    while ((m = l.match(/^\[(C|L|R|B|H|2|LR|-|=|QR|BAR|FEED|CUT|BOX|LOGO)\]/))) {
      const g = m[1]; l = l.slice(m[0].length);
      if (g === 'C' || g === 'R' || g === 'L') o.al = g; else if (g === 'B' || g === 'H' || g === 'BOX') o.b = 1; else if (g === '2') o.big = 1; else if (g === '-' || g === '=') { o.t = 'hr'; o.c = g; } else o.t = g.toLowerCase();
    }
    if (o.t === 'lr') { const p = l.split('||'); o.a = p[0]; o.z = p[1] || ''; } else o.v = l;
    return o;
  });
}
const qrSVG = v => { if (!window.qrcode) return '<div class="qr" data-v="' + esc(v) + '"></div>'; const q = qrcode(0, 'M'); q.addData(v); q.make(); return '<div style="width:110px;margin:6px auto">' + q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }) + '</div>'; };
function keHTML(ops) {
  return ops.map(o => {
    const st = (o.b ? 'font-weight:700;' : '') + (o.big ? 'font-size:15px;' : '');
    if (o.t === 'hr') return '<hr>';
    if (o.t === 'lr') return '<div class="ln" style="' + st + '"><span>' + esc(o.a) + '</span><span>' + esc(o.z) + '</span></div>';
    if (o.t === 'qr') return qrSVG(o.v);
    if (o.t === 'bar') return '<svg class="bc" data-v="' + esc(o.v) + '"></svg>';
    if (o.t === 'logo') return S.cfg.LOGO ? '<div class="c"><img src="' + esc(S.cfg.LOGO) + '" alt="" style="max-width:80px" referrerpolicy="no-referrer"></div>' : '';
    if (o.t === 'feed') return '<br>';
    if (o.t === 'cut') return '';
    return '<div style="text-align:' + { L: 'left', C: 'center', R: 'right' }[o.al] + ';' + st + '">' + esc(o.v) + '</div>';
  }).join('');
}
function keESC(ops, lebar) {
  const out = [], enc = s => String(s).replace(/×/g, 'x').replace(/[^\x20-\x7e]/g, '?').split('').map(c => c.charCodeAt(0));
  const tulis = s => out.push(...enc(s), 10);
  out.push(27, 64);
  ops.forEach(o => {
    const w = o.big ? Math.floor(lebar / 2) : lebar;
    out.push(27, 97, o.al === 'C' || o.t === 'qr' || o.t === 'bar' ? 1 : o.al === 'R' ? 2 : 0, 27, 69, o.b ? 1 : 0, 29, 33, o.big ? 17 : 0);
    if (o.t === 'hr') tulis(o.c.repeat(lebar));
    else if (o.t === 'lr') { const sp = w - o.a.length - o.z.length; if (sp >= 1) tulis(o.a + ' '.repeat(sp) + o.z); else { tulis(o.a); tulis(' '.repeat(Math.max(0, w - o.z.length)) + o.z); } }
    else if (o.t === 'qr') { const d = enc(o.v), n = d.length + 3; out.push(29, 40, 107, 4, 0, 49, 65, 50, 0, 29, 40, 107, 3, 0, 49, 67, lebar > 32 ? 6 : 5, 29, 40, 107, 3, 0, 49, 69, 49, 29, 40, 107, n & 255, n >> 8, 49, 80, 48, ...d, 29, 40, 107, 3, 0, 49, 81, 48, 10); }
    else if (o.t === 'bar') { const d = [123, 66, ...enc(o.v)]; out.push(29, 104, 60, 29, 119, 2, 29, 107, 73, d.length, ...d, 10); }
    else if (o.t === 'feed') out.push(10);
    else if (o.t === 'text') (o.v.match(new RegExp('.{1,' + w + '}', 'g')) || ['']).forEach(tulis);
  });
  out.push(29, 33, 0, 10, 10, 10, 29, 86, 66, 0);
  return new Uint8Array(out);
}
/* ---------- Metode cetak per perangkat ---------- */
const PRN = () => Object.assign({ metode: 'browser' }, ls.get('kb_printer', {}));
let btChar = null;
const BT_SVC = [0x18f0, 0xff00, '49535343-fe7d-4ae5-8fa9-9fafd205e455', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2'];
async function hubungkanBT() {
  if (btChar && btChar.service.device.gatt.connected) return btChar;
  if (!navigator.bluetooth) throw new Error('Browser ini tidak mendukung Web Bluetooth. Gunakan Chrome Android, atau metode RawBT.');
  const dev = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: BT_SVC });
  const srv = await dev.gatt.connect();
  for (const s of await srv.getPrimaryServices()) { const c = (await s.getCharacteristics()).find(x => x.properties.write || x.properties.writeWithoutResponse); if (c) return (btChar = c); }
  throw new Error('Printer tidak menyediakan kanal tulis.');
}
async function kirimBT(bytes) {
  const c = await hubungkanBT();
  for (let i = 0; i < bytes.length; i += 180) { const p = bytes.slice(i, i + 180); if (c.properties.writeWithoutResponse) { await c.writeValueWithoutResponse(p); await jeda(20); } else await c.writeValue(p); }
}
function kirimRawBT(bytes) { let s = ''; bytes.forEach(b => { s += String.fromCharCode(b); }); const a = document.createElement('a'); a.href = 'rawbt:base64,' + btoa(s); document.body.appendChild(a); a.click(); a.remove(); }

const receiptAsli = receiptInner, printAsli = printReceipt, barcodeAsli = drawBarcodes;
receiptInner = function (t) {
  if (S.cfg.STRUK_TEMPLATE) return keHTML(barisStruk(t));
  return receiptAsli(t) + (num(S.cfg.STRUK_QR) && t.verifUrl ? qrSVG(t.verifUrl) + '<div class="c">Pindai untuk cek keaslian</div>' : '');
};
drawBarcodes = function (root) {
  if ($$('.qr[data-v]', root).length) lib('qr').then(() => $$('.qr[data-v]', root).forEach(e => { e.outerHTML = qrSVG(e.dataset.v); })).catch(() => {});
  return barcodeAsli(root);
};
printReceipt = async function (t) {
  if (num(S.cfg.STRUK_QR)) {
    const cari = () => S.localTrx.find(x => x.id === t.id && x.verifUrl);
    for (let i = 0; i < 16 && !t.verifUrl && S.online && S.outbox.some(p => p.id === t.id); i++) await jeda(250);
    if (!t.verifUrl && cari()) t = Object.assign({}, t, { verifUrl: cari().verifUrl });
    await lib('qr').catch(() => {});
  }
  const m = PRN().metode;
  if (m === 'browser') return printAsli(t);
  try {
    const bytes = keESC(barisStruk(t), num(S.cfg.KERTAS_STRUK, 58) >= 80 ? 48 : 32);
    if (m === 'rawbt') kirimRawBT(bytes); else { await kirimBT(bytes); toast('Struk dikirim ke printer.', 'ok'); }
  } catch (e) { toast(e.message + ' Beralih ke dialog cetak.', 'warn', 5000); printAsli(t); }
};

/* ---------- Kartu pengaturan printer & template (ditambahkan ke halaman Pengaturan) ---------- */
const contohTrx = () => ({ id: (S.cfg.PREFIX_TRX || 'INV') + '-CONTOH', tanggal: nowStr(), plat: 'D 5912 ABK', kasir: S.user.nama, items: [{ tipe: 'jasa', nama: 'Servis CVT', qty: 1, harga: 65000 }, { tipe: 'produk', nama: 'Motul 10W-40', qty: 1, harga: 68000 }], subtotalJasa: 65000, subtotalPart: 68000, ppn: 14630, total: 147630, metode: 'Tunai', dibayar: 150000, kembalian: 2370, verifUrl: 'https://contoh.github.io/verifikasi.html' });
const setAsli = PAGE_RENDER.pengaturan;
PAGE_RENDER.pengaturan = function () {
  setAsli();
  const el = $('#pg-pengaturan'), sup = isSuper();
  el.insertAdjacentHTML('beforeend', '<div class="card" style="margin-top:16px"><div class="card-h"><h3>' + ic('printer', 18) + ' Printer struk</h3></div><div class="grid2" style="align-items:start"><div class="col" style="gap:12px"><div class="field"><label>Metode cetak (khusus perangkat ini)</label><select class="sel" data-chg="prn-metode">' + [['browser', 'Dialog cetak browser'], ['bluetooth', 'Bluetooth ESC/POS (Chrome Android/PC)'], ['rawbt', 'Aplikasi RawBT (Android)']].map(o => '<option value="' + o[0] + '"' + (PRN().metode === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div><div class="row wrap"><button class="btn" data-act="prn-bt">' + ic('scan', 16) + 'Hubungkan printer</button><button class="btn" data-act="prn-tes">' + ic('printer', 16) + 'Cetak uji</button></div>' +
    (sup ? '<div class="field"><label>Alamat aplikasi (GitHub Pages) untuk tautan verifikasi</label><input class="inp mono" id="stUrl" placeholder="https://nama.github.io/repo/" value="' + esc(S.cfg.APP_URL || '') + '"></div><label class="switch"><input type="checkbox" id="stQr"' + (num(S.cfg.STRUK_QR) ? ' checked' : '') + '> Cetak QR verifikasi keaslian</label><div class="field"><label>Template struk (kosongkan = desain bawaan)</label><textarea class="txa mono" id="stTpl" style="min-height:220px;font-size:12px" data-inp="st-tpl">' + esc(S.cfg.STRUK_TEMPLATE || '') + '</textarea></div><div class="row wrap"><button class="btn btn-sm" data-act="st-contoh">Muat contoh template</button><button class="btn btn-sm btn-primary" data-act="st-simpan">Simpan struk</button></div>' : '') +
    '</div><div class="receipt" id="stPrev" style="max-width:300px"></div></div></div>');
  stPratinjau();
};
function stPratinjau() { const b = $('#stPrev'); if (!b) return; const tpl = $('#stTpl') ? $('#stTpl').value : S.cfg.STRUK_TEMPLATE; b.innerHTML = tpl ? keHTML(barisStruk(contohTrx(), tpl)) : receiptAsli(contohTrx()); drawBarcodes(b); }
INP['st-tpl'] = debounce(stPratinjau, 200);
CHG['prn-metode'] = el => { ls.set('kb_printer', { metode: el.value }); toast('Metode cetak disimpan di perangkat ini.', 'ok'); };
ACT['prn-bt'] = () => hubungkanBT().then(() => toast('Printer terhubung.', 'ok')).catch(e => toast(e.message, 'err'));
ACT['prn-tes'] = () => printReceipt(contohTrx());
ACT['st-contoh'] = () => { $('#stTpl').value = TPL_AWAL; stPratinjau(); };
ACT['st-simpan'] = async el => {
  const url = $('#stUrl').value.trim(); if (url && !/^https:\/\//.test(url)) return fieldErr($('#stUrl'), 'Harus diawali https://');
  await busy(el, async () => {
    if (!(await call('saveSettings', { kv: { APP_URL: url, STRUK_QR: $('#stQr').checked ? 1 : 0 } }))) return;
    const cfg = await call('struk.simpan', { isi: $('#stTpl').value }); if (!cfg) return;
    S.cfg = cfg; if (S.raw) { S.raw.cfg = cfg; saveCache(); } toast('Pengaturan struk disimpan.', 'ok');
  });
};
