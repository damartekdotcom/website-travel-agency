'use strict';
// Membuat satu file HTML pratinjau (tanpa server) di preview/index.html.
// Bootstrap dan ikon diambil dari CDN, isi dan gambar ditanam langsung.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const content = require('../data/content');

const svgData = (p) => 'data:image/svg+xml;base64,' + Buffer.from(read(p)).toString('base64');
const assets = Object.fromEntries(
  fs.readdirSync(path.join(root, 'public/img')).filter((f) => f.endsWith('.svg')).map((f) => [f, svgData('public/img/' + f)])
);
const safeJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

let html = read('public/index.html');
const cdn = [
  '<meta name="claude:search" content="Pratinjau website agensi wisata sekolah Nama Travel bergaya aplikasi HP. Pengunjung melihat paket outdoor learning dan rekreasi, fasilitas seperti snack, es krim dan P3K, galeri dokumentasi, lalu mengisi formulir pemesanan. Tampilan teal dengan ikon aplikasi, menu bawah melayang, dan tombol WhatsApp.">',
  '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.3/css/bootstrap.min.css">',
  '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">',
  '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap">'
].join('\n');
html = html.replace(/<!--vendor:start-->[\s\S]*?<!--vendor:end-->/, cdn);
html = html.replace(/<title>[^<]*<\/title>/, '<title>Nama Travel pratinjau</title>');
html = html.replace('<link rel="manifest" href="manifest.webmanifest">\n', '');
html = html.replace('href="img/logo.svg"', `href="${assets['logo.svg']}"`);
html = html.replace('src="img/logo.svg"', `src="${assets['logo.svg']}"`);
html = html.replace('<link rel="stylesheet" href="css/app.css">', `<style>\n${read('public/css/app.css')}\n</style>`);
html = html.replace(
  '<script src="js/app.js" defer></script>',
  `<script>window.ADA_PREVIEW=true;window.ADA_CONTENT=${safeJson(content)};window.ADA_ASSETS=${safeJson(assets)};</script>\n<script>\n${read('public/js/app.js')}\n</script>`
);

fs.mkdirSync(path.join(root, 'preview'), { recursive: true });
fs.writeFileSync(path.join(root, 'preview', 'index.html'), html);
console.log('preview/index.html dibuat (' + Math.round(html.length / 1024) + ' KB)');
