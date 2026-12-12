'use strict';

// Hapus karakter kontrol (kecuali baris baru di pesan) dan rapikan spasi.
function clean(value, { multiline = false, max = 200 } = {}) {
  if (typeof value !== 'string') return '';
  let v = value.normalize('NFC');
  v = multiline
    ? v.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').replace(/\n{3,}/g, '\n\n')
    : v.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ');
  return v.trim().slice(0, max + 1);
}

function todayLocal() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * Validasi formulir pemesanan. Hanya field yang dikenal yang diambil.
 * @returns {{ ok: true, data: object } | { ok: false, errors: object }}
 */
function validateEnquiry(body, packageIds) {
  const errors = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, errors: { form: 'Data tidak valid.' } };
  }

  // Honeypot: kolom tersembunyi yang hanya diisi bot.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return { ok: false, errors: { form: 'Data tidak valid.' }, bot: true };
  }

  const data = {
    sekolah: clean(body.sekolah, { max: 120 }),
    kontak: clean(body.kontak, { max: 80 }),
    telepon: clean(body.telepon, { max: 20 }),
    email: clean(body.email, { max: 120 }).toLowerCase(),
    peserta: Number.parseInt(String(body.peserta ?? ''), 10),
    tanggal: clean(body.tanggal, { max: 10 }),
    paket: clean(body.paket, { max: 40 }),
    pesan: clean(body.pesan, { multiline: true, max: 1000 })
  };

  if (data.sekolah.length < 3 || data.sekolah.length > 120) errors.sekolah = 'Isi nama sekolah (3 sampai 120 huruf).';
  if (data.kontak.length < 2 || data.kontak.length > 80) errors.kontak = 'Isi nama penanggung jawab.';
  if (!/^\+?[0-9][0-9\s\-()]{7,18}$/.test(data.telepon)) errors.telepon = 'Nomor HP tidak valid.';
  if (data.email && (data.email.length > 120 || !/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(data.email))) errors.email = 'Email tidak valid.';
  if (!Number.isInteger(data.peserta) || data.peserta < 1 || data.peserta > 2000) errors.peserta = 'Jumlah peserta 1 sampai 2000.';

  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.tanggal)) {
    errors.tanggal = 'Pilih tanggal rencana.';
  } else {
    const [y, m, d] = data.tanggal.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const today = todayLocal();
    const maxDate = new Date(today.getFullYear() + 2, today.getMonth(), today.getDate());
    if (date.getMonth() !== m - 1 || date < today || date > maxDate) errors.tanggal = 'Tanggal harus hari ini sampai 2 tahun ke depan.';
  }

  if (!packageIds.includes(data.paket) && data.paket !== 'lainnya') errors.paket = 'Pilih paket.';
  if (data.pesan.length > 1000) errors.pesan = 'Pesan maksimal 1000 huruf.';

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

module.exports = { validateEnquiry, clean };
