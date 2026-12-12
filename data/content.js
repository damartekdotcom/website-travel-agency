'use strict';
/*
 * Semua isi website ada di file ini. Ubah teks di sini, lalu jalankan ulang server.
 * Data yang masih CONTOH ditandai dengan komentar "ISI" dan site.isPlaceholder = true.
 * Setelah semua data asli terisi, ubah isPlaceholder menjadi false supaya
 * catatan "contoh" tidak tampil lagi di website.
 */
module.exports = {
  site: {
    name: 'Nama Travel',
    tagline: 'Pendamping outdoor learning dan rekreasi sekolah',
    isPlaceholder: true,
    // ISI: nomor WhatsApp format internasional tanpa + dan spasi, contoh 6281234567890
    whatsapp: '',
    // ISI: nomor telepon yang ditampilkan, contoh 0812-3456-7890
    phone: '',
    // ISI: email resmi
    email: '',
    // ISI: alamat kantor lengkap
    address: '',
    // ISI: link Google Maps kantor (https://maps.app.goo.gl/...)
    mapsUrl: '',
    // ISI: jam operasional
    hours: ''
  },

  // Slider di bagian atas beranda (bisa digeser kanan kiri).
  // Untuk memakai foto asli: taruh file di public/img/ lalu isi src, contoh src: 'img/slide-1.jpg'.
  // Jika src kosong, gambar ilustrasi (art) yang dipakai dan diberi label "Gambar contoh".
  slides: [
    {
      art: 'hero.svg', src: '',
      title: 'Perjalanan sekolah yang didampingi dari berangkat sampai pulang',
      text: 'Pendamping rombongan, konsumsi, P3K, dan dokumentasi foto serta video.',
      cta: { label: 'Lihat paket', go: 'paket' }
    },
    {
      art: 'slide-kebun.svg', src: '',
      title: 'Outdoor learning: siswa belajar langsung di alam',
      text: 'Materi belajar di lapangan dipandu, bukan sekadar jalan-jalan.',
      cta: { label: 'Paket outdoor learning', go: 'paket', filter: 'outdoor' }
    },
    {
      art: 'slide-budaya.svg', src: '',
      title: 'Wisata sejarah dan budaya untuk sekolah',
      text: 'Rombongan berjalan tertib dengan pendamping di depan dan belakang.',
      cta: { label: 'Lihat paket', go: 'paket', filter: 'outdoor' }
    },
    {
      art: 'slide-rekreasi.svg', src: '',
      title: 'Rekreasi seru, snack dan es krim sudah termasuk',
      text: 'Air minum dan obat-obatan dasar juga selalu dibawa.',
      cta: { label: 'Paket rekreasi', go: 'paket', filter: 'rekreasi' }
    }
  ],

  quickMenu: [
    { icon: 'tree', label: 'Outdoor learning', go: 'paket', filter: 'outdoor', tone: 'sea' },
    { icon: 'bus-front', label: 'Rekreasi', go: 'paket', filter: 'rekreasi', tone: 'coral' },
    { icon: 'camera', label: 'Dokumentasi', go: 'galeri', tone: 'sun' },
    { icon: 'icecream', label: 'Es krim & snack', go: 'fasilitas', tone: 'pink' },
    { icon: 'bandaid', label: 'P3K & obat', go: 'fasilitas', tone: 'coral' },
    { icon: 'people', label: 'Pendamping', go: 'fasilitas', tone: 'sea' },
    { icon: 'geo-alt', label: 'Alamat kantor', go: 'kontak', tone: 'sun' },
    { icon: 'chat-dots', label: 'Konsultasi', go: 'kontak', tone: 'pink' }
  ],

  trust: [
    { icon: 'person-check', title: 'Rombongan selalu didampingi', text: 'Pendamping menjaga barisan dan menghitung peserta di setiap titik, supaya tidak ada siswa yang tertinggal atau tersesat.' },
    { icon: 'camera-reels', title: 'Dokumentasi foto dan video', text: 'Setiap kegiatan didokumentasikan dan hasilnya diserahkan ke sekolah setelah perjalanan.' },
    { icon: 'heart-pulse', title: 'P3K dan obat-obatan dibawa', text: 'Kotak P3K dan obat-obatan dasar selalu ikut dalam rombongan.' },
    { icon: 'basket2', title: 'Konsumsi sudah termasuk', text: 'Snack, es krim, dan air minum untuk peserta, sesuai paket yang dipilih.' },
    { icon: 'geo-alt', title: 'Kantor dengan alamat jelas', text: 'Sekolah dapat datang langsung ke kantor kami untuk berdiskusi sebelum memesan.' }
  ],

  steps: [
    { title: 'Konsultasi', text: 'Ceritakan tujuan, jumlah siswa, dan tanggal rencana.' },
    { title: 'Pilih paket', text: 'Kami sesuaikan rute, materi belajar, dan fasilitas.' },
    { title: 'Hari kegiatan', text: 'Rombongan didampingi dari berangkat sampai pulang.' },
    { title: 'Dokumentasi', text: 'Foto dan video kegiatan dikirim ke sekolah.' }
  ],

  // CONTOH paket: ganti nama, isi, dan harga dengan paket asli Anda.
  // price: null akan tampil sebagai "Tanya harga". Contoh angka: price: 'Rp 150.000 / siswa'
  packages: [
    {
      id: 'outdoor-alam', category: 'outdoor', icon: 'tree', tone: 'sea',
      name: 'Outdoor learning alam dan kebun', duration: '1 hari', level: 'TK sampai SD',
      includes: ['Pemandu materi belajar di lapangan', 'Pendamping rombongan', 'Snack, es krim, dan air minum', 'P3K dan obat-obatan dasar', 'Dokumentasi foto dan video'],
      price: null
    },
    {
      id: 'outdoor-budaya', category: 'outdoor', icon: 'bank', tone: 'sun',
      name: 'Outdoor learning sejarah dan budaya', duration: '1 hari', level: 'SD sampai SMP',
      includes: ['Kunjungan ke tempat bersejarah', 'Lembar tugas belajar', 'Pendamping rombongan', 'Snack dan air minum', 'Dokumentasi foto dan video'],
      price: null
    },
    {
      id: 'rekreasi-1hari', category: 'rekreasi', icon: 'bus-front', tone: 'coral',
      name: 'Rekreasi sekolah 1 hari', duration: '1 hari', level: 'SD sampai SMA',
      includes: ['Transportasi rombongan', 'Tiket masuk tempat wisata', 'Pendamping rombongan', 'Snack, es krim, dan air minum', 'Dokumentasi foto dan video'],
      price: null
    },
    {
      id: 'study-tour', category: 'rekreasi', icon: 'suitcase', tone: 'pink',
      name: 'Study tour 2 hari 1 malam', duration: '2 hari 1 malam', level: 'SMP sampai SMA',
      includes: ['Transportasi dan penginapan', 'Kunjungan edukasi', 'Pendamping rombongan', 'Konsumsi dan air minum', 'P3K dan obat-obatan dasar', 'Video kenangan perjalanan'],
      price: null
    }
  ],

  facilities: [
    { icon: 'icecream', name: 'Es krim', text: 'Penyegar untuk peserta di tengah kegiatan.', tone: 'pink' },
    { icon: 'cookie', name: 'Snack', text: 'Camilan untuk perjalanan dan istirahat.', tone: 'sun' },
    { icon: 'droplet', name: 'Air minum', text: 'Air minum cukup untuk seluruh peserta.', tone: 'sea' },
    { icon: 'capsule', name: 'Obat-obatan', text: 'Obat-obatan dasar selama perjalanan.', tone: 'coral' },
    { icon: 'bandaid', name: 'Kotak P3K', text: 'Pertolongan pertama bila ada yang cedera ringan.', tone: 'coral' },
    { icon: 'people', name: 'Pendamping', text: 'Menjaga rombongan supaya tidak ada yang tersesat.', tone: 'sea' },
    { icon: 'camera', name: 'Foto kegiatan', text: 'Dokumentasi foto selama kegiatan berlangsung.', tone: 'sun' },
    { icon: 'camera-reels', name: 'Video kenangan', text: 'Video kegiatan untuk sekolah dan orang tua.', tone: 'pink' }
  ],

  escort: [
    'Peserta dibagi ke kelompok kecil, masing-masing dipegang satu pendamping.',
    'Peserta dihitung saat naik kendaraan, di setiap lokasi, dan sebelum pulang.',
    'Pendamping memegang daftar peserta dan nomor kontak guru penanggung jawab.',
    'Titik kumpul dijelaskan kepada peserta di setiap lokasi.'
  ],

  // Galeri: taruh file foto/video di public/img/galeri/ lalu isi src, contoh 'img/galeri/kebun-1.jpg'.
  // src kosong ditampilkan sebagai kotak contoh.
  gallery: [
    { type: 'foto', title: 'Belajar menanam di kebun', src: '' },
    { type: 'foto', title: 'Kunjungan museum', src: '' },
    { type: 'foto', title: 'Foto bersama rombongan', src: '' },
    { type: 'foto', title: 'Istirahat dan pembagian snack', src: '' },
    { type: 'foto', title: 'Permainan kelompok di lapangan', src: '' },
    { type: 'foto', title: 'Berangkat dari sekolah', src: '' },
    { type: 'video', title: 'Video kegiatan outdoor learning', src: '' },
    { type: 'video', title: 'Video kenangan study tour', src: '' }
  ],

  // Testimoni asli dari sekolah. Biarkan kosong sampai ada izin dari sekolah.
  // Contoh: { name: 'Nama guru', school: 'Nama sekolah', text: 'Isi testimoni' }
  testimonials: []
};
