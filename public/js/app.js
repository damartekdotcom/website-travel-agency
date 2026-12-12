(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const PREVIEW = !!window.ADA_PREVIEW;
  const asset = (name) => (window.ADA_ASSETS && window.ADA_ASSETS[name]) || 'img/' + name;

  const VIEWS = ['beranda', 'paket', 'fasilitas', 'galeri', 'kontak'];
  const TITLES = { beranda: 'Nama Travel', paket: 'Paket perjalanan', fasilitas: 'Fasilitas', galeri: 'Dokumentasi', kontak: 'Pesan dan kontak' };
  const CATS = { outdoor: 'Outdoor learning', rekreasi: 'Rekreasi' };
  const TONES = ['sea', 'coral', 'sun', 'pink'];

  let C = null;
  const state = { filter: 'semua', pkg: '', galTab: 'foto', csrf: '' };

  const ICECREAM = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5a5 5 0 0 1 4.9 4.1A3.3 3.3 0 0 1 16.5 13h-9a3.3 3.3 0 0 1-.4-6.4A5 5 0 0 1 12 2.5z"/><path d="M7.6 14.5h8.8L12.9 21.7a1 1 0 0 1-1.8 0z" opacity=".75"/></svg>';
  const icon = (name) => {
    const n = String(name || '');
    if (n === 'icecream') return ICECREAM;
    return /^[a-z0-9-]+$/.test(n) ? `<i class="bi bi-${n}" aria-hidden="true"></i>` : '';
  };
  const tone = (t) => (TONES.includes(t) ? t : 'sea');

  // ---------- Views ----------
  function viewBeranda() {
    const s = C.site;
    const featured = C.packages.map(pkgCard).join('');
    const docs = C.gallery.slice(0, 6).map((g, i) => tile(g, i)).join('');
    const testi = C.testimonials.length
      ? `<section class="sec"><div class="sec-head"><h2>Kata sekolah</h2></div><div class="rail">${C.testimonials
          .map((t) => `<figure class="card m-0"><blockquote class="m-0">${esc(t.text)}</blockquote><figcaption class="mt-2"><b>${esc(t.name)}</b><br><small>${esc(t.school)}</small></figcaption></figure>`)
          .join('')}</div></section>`
      : '';
    return `
      ${heroSlider()}
      <section class="sec quick">
        <nav class="icons" aria-label="Menu cepat">${C.quickMenu
          .map((m) => `<a href="#${esc(m.go)}" ${m.filter ? `data-filter="${esc(m.filter)}"` : ''}><span class="ico t-${tone(m.tone)}">${icon(m.icon)}</span>${esc(m.label)}</a>`)
          .join('')}</nav>
      </section>
      <section class="sec">
        <div class="sec-head"><h2>Kenapa sekolah memilih ${esc(s.name)}</h2></div>
        <div class="trust">${C.trust
          .map((t, i) => `<article><span class="ico t-${TONES[i % 4]}">${icon(t.icon)}</span><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></article>`)
          .join('')}</div>
      </section>
      <section class="sec">
        <div class="sec-head"><h2>Cara memesan</h2></div>
        <ol class="steps">${C.steps.map((st) => `<li><b>${esc(st.title)}</b>${esc(st.text)}</li>`).join('')}</ol>
      </section>
      <section class="sec">
        <div class="sec-head"><h2>Paket pilihan</h2><a href="#paket">Semua paket <i class="bi bi-arrow-right"></i></a></div>
        <div class="rail">${featured}</div>
      </section>
      <section class="sec">
        <div class="sec-head"><h2>Dokumentasi kegiatan</h2><a href="#galeri">Lihat galeri <i class="bi bi-arrow-right"></i></a></div>
        <div class="rail small">${docs}</div>
        ${s.isPlaceholder ? '<p class="note">Foto di atas masih kotak contoh. Ganti dengan foto kegiatan asli.</p>' : ''}
      </section>
      ${testi}
      <section class="sec">
        <div class="sec-head"><h2>Kantor kami</h2></div>
        ${officeCard()}
      </section>
      ${footer()}`;
  }

  function heroSlider() {
    const ph = C.site.isPlaceholder;
    const slides = C.slides
      .map((sl, i) => {
        const src = sl.src ? sl.src : asset(sl.art);
        const cta = sl.cta || { label: 'Lihat paket', go: 'paket' };
        const tag = !sl.src && ph ? '<span class="ph-tag"><i class="bi bi-image"></i> Gambar contoh</span>' : '';
        return `<article class="slide" role="group" aria-roledescription="slide" aria-label="${i + 1} dari ${C.slides.length}">
          <img src="${esc(src)}" alt="" ${i ? 'loading="lazy"' : ''} width="600" height="520">
          <div class="slide-text">
            <h1>${esc(sl.title)}</h1>
            <p>${esc(sl.text)}</p>
            <a class="btn-utama" href="#${esc(cta.go)}" ${cta.filter ? `data-filter="${esc(cta.filter)}"` : ''}>${esc(cta.label)} <i class="bi bi-arrow-right"></i></a>
          </div>${tag}
        </article>`;
      })
      .join('');
    const dots = C.slides.map((_, i) => `<button type="button" data-dot="${i}" aria-label="Gambar ${i + 1}"${i ? '' : ' aria-current="true"'}></button>`).join('');
    return `<section class="slider" aria-roledescription="carousel" aria-label="Sorotan ${esc(C.site.name)}">
      <div class="slides" id="slides" tabindex="0">${slides}</div>
      <button type="button" class="snav prev" data-snav="-1" aria-label="Gambar sebelumnya"><i class="bi bi-chevron-left"></i></button>
      <button type="button" class="snav next" data-snav="1" aria-label="Gambar berikutnya"><i class="bi bi-chevron-right"></i></button>
      <div class="dots">${dots}</div>
    </section>`;
  }

  let slideTimer = 0;
  function setupSlider() {
    clearInterval(slideTimer);
    const box = $('#slides');
    if (!box) return;
    const n = box.children.length;
    const idx = () => Math.round(box.scrollLeft / Math.max(1, box.clientWidth));
    const go = (i) => box.scrollTo({ left: ((i + n) % n) * box.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    let raf = 0;
    box.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const k = idx();
        document.querySelectorAll('.dots button').forEach((d, j) => (j === k ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
      });
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); }
    });
    const slider = box.parentElement;
    slider.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-snav]');
      const dot = e.target.closest('[data-dot]');
      if (nav) go(idx() + Number(nav.dataset.snav));
      if (dot) go(Number(dot.dataset.dot));
    });
    // Geser otomatis tiap 5 detik, berhenti saat disentuh atau saat pengguna memilih tanpa animasi.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let paused = false;
    ['pointerdown', 'focusin', 'mouseenter', 'touchstart'].forEach((ev) => slider.addEventListener(ev, () => (paused = true), { passive: true }));
    slider.addEventListener('mouseleave', () => (paused = false));
    slideTimer = setInterval(() => {
      if (!paused && !document.hidden && document.body.contains(box)) go(idx() + 1);
    }, 5000);
  }

  function pkgCard(p) {
    const price = p.price ? esc(p.price) : 'Tanya harga<small>disesuaikan jumlah siswa</small>';
    return `<article class="pkg" data-cat="${esc(p.category)}">
      <div class="pkg-top t-${tone(p.tone)}">${icon(p.icon)}<span class="chip">${esc(CATS[p.category] || p.category)}</span></div>
      <div class="pkg-body">
        <h3>${esc(p.name)}</h3>
        <p class="meta"><span><i class="bi bi-clock"></i> ${esc(p.duration)}</span><span><i class="bi bi-mortarboard"></i> ${esc(p.level)}</span></p>
        <ul class="inc">${p.includes.map((x) => `<li><i class="bi bi-check2-circle"></i><span>${esc(x)}</span></li>`).join('')}</ul>
        <div class="pkg-foot"><span class="price">${price}</span><a class="btn-utama" href="#kontak" data-pkg="${esc(p.id)}">Pesan</a></div>
      </div></article>`;
  }

  function viewPaket() {
    const list = C.packages.filter((p) => state.filter === 'semua' || p.category === state.filter);
    const chip = (k, label) => `<button type="button" data-chip="${k}" aria-pressed="${state.filter === k}">${label}</button>`;
    return `<section class="sec">
      <p class="lead">Semua paket sudah termasuk pendamping rombongan dan dokumentasi kegiatan.</p>
      <div class="chips" role="group" aria-label="Saring paket">${chip('semua', 'Semua')}${chip('outdoor', 'Outdoor learning')}${chip('rekreasi', 'Rekreasi')}</div>
      <div class="pkgs">${list.map(pkgCard).join('')}</div>
      ${C.site.isPlaceholder ? '<p class="note">Paket di atas contoh. Ganti nama, isi, dan harganya di data/content.js.</p>' : ''}
    </section>${footer()}`;
  }

  function viewFasilitas() {
    return `<section class="sec">
      <p class="lead">Yang didapat setiap peserta selama perjalanan, sesuai paket.</p>
      <div class="fac">${C.facilities
        .map((f) => `<article><span class="ico t-${tone(f.tone)}">${icon(f.icon)}</span><h3>${esc(f.name)}</h3><p>${esc(f.text)}</p></article>`)
        .join('')}</div>
    </section>
    <section class="sec">
      <div class="escort"><h2><i class="bi bi-signpost-split"></i> Pendampingan supaya tidak tersesat</h2>
        <ol>${C.escort.map((e) => `<li><span>${esc(e)}</span></li>`).join('')}</ol>
      </div>
    </section>${footer()}`;
  }

  function tile(g, i, attrs = '') {
    const ph = !g.src;
    const tag = g.type === 'video' ? '<span class="tag"><i class="bi bi-play-fill"></i> Video</span>' : '';
    const media = ph
      ? `<i class="bi ${g.type === 'video' ? 'bi-camera-reels' : 'bi-image'} big" aria-hidden="true"></i>`
      : g.type === 'video'
        ? `<video src="${esc(g.src)}" muted preload="metadata"></video>`
        : `<img src="${esc(g.src)}" alt="" loading="lazy">`;
    const label = ph ? `${esc(g.title)}<br><small>${g.type === 'video' ? 'Video' : 'Foto'} contoh</small>` : esc(g.title);
    return `<button type="button" class="tile ${ph ? 'ph' + (i % 4) : 'has-img'}" data-gal="${C.gallery.indexOf(g)}" ${attrs}>${media}${tag}<span class="cap">${label}</span></button>`;
  }

  function viewGaleri() {
    const items = C.gallery.filter((g) => g.type === state.galTab);
    const chip = (k, label) => `<button type="button" data-gtab="${k}" aria-pressed="${state.galTab === k}">${label}</button>`;
    return `<section class="sec">
      <p class="lead">Foto dan video dari kegiatan bersama sekolah.</p>
      <div class="chips" role="group" aria-label="Jenis dokumentasi">${chip('foto', '<i class="bi bi-image"></i> Foto')}${chip('video', '<i class="bi bi-camera-reels"></i> Video')}</div>
      <div class="grid">${items.map((g, i) => tile(g, i)).join('') || '<p class="empty">Belum ada dokumentasi.</p>'}</div>
      ${C.site.isPlaceholder ? '<p class="note">Kotak berwarna adalah tempat foto dan video asli. Taruh file di public/img/galeri lalu isi di data/content.js.</p>' : ''}
    </section>${footer()}`;
  }

  function officeCard() {
    const s = C.site;
    const v = (val, hint) => (val ? esc(val) : `<span class="empty">${hint}</span>`);
    const maps = s.mapsUrl && /^https:\/\//.test(s.mapsUrl) ? `<a class="btn-line mt-3" href="${esc(s.mapsUrl)}" target="_blank" rel="noopener noreferrer"><i class="bi bi-map"></i> Buka di Google Maps</a>` : '';
    return `<div class="card"><dl class="info">
      <div><dt><i class="bi bi-geo-alt"></i></dt><dd><small>Alamat kantor</small>${v(s.address, 'Alamat kantor belum diisi')}</dd></div>
      <div><dt><i class="bi bi-clock"></i></dt><dd><small>Jam buka</small>${v(s.hours, 'Jam buka belum diisi')}</dd></div>
      <div><dt><i class="bi bi-telephone"></i></dt><dd><small>Telepon / WhatsApp</small>${v(s.phone, 'Nomor belum diisi')}</dd></div>
      <div><dt><i class="bi bi-envelope"></i></dt><dd><small>Email</small>${v(s.email, 'Email belum diisi')}</dd></div>
    </dl>${maps}</div>`;
  }

  function waLink(text) {
    const n = String(C.site.whatsapp || '').replace(/\D/g, '');
    return n.length >= 9 ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : '';
  }

  function viewKontak() {
    const opts = C.packages.map((p) => `<option value="${esc(p.id)}" ${state.pkg === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('');
    const d = new Date();
    const pad = (x) => String(x).padStart(2, '0');
    const today = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const wa = waLink(`Halo ${C.site.name}, saya ingin bertanya tentang paket perjalanan sekolah.`);
    const field = (id, label, input) => `<div class="mb-3"><label class="form-label" for="f-${id}">${label}</label>${input}<div class="invalid-feedback" id="e-${id}"></div></div>`;
    return `<section class="sec">
      <a class="btn-wa" ${wa ? `href="${esc(wa)}" target="_blank" rel="noopener noreferrer"` : 'aria-disabled="true"'}><i class="bi bi-whatsapp"></i> ${wa ? 'Chat lewat WhatsApp' : 'Nomor WhatsApp belum diisi'}</a>
    </section>
    <section class="sec">
      <div class="sec-head"><h2>Formulir pemesanan</h2></div>
      <p class="lead">Isi data sekolah, kami hubungi untuk menyusun jadwal dan harga.</p>
      <form class="card" id="enquiry" novalidate>
        ${field('sekolah', 'Nama sekolah', '<input class="form-control" id="f-sekolah" name="sekolah" required maxlength="120" autocomplete="organization">')}
        ${field('kontak', 'Nama penanggung jawab', '<input class="form-control" id="f-kontak" name="kontak" required maxlength="80" autocomplete="name">')}
        ${field('telepon', 'Nomor HP / WhatsApp', '<input class="form-control" id="f-telepon" name="telepon" required inputmode="tel" maxlength="20" autocomplete="tel" placeholder="08xx xxxx xxxx">')}
        ${field('email', 'Email (boleh dikosongkan)', '<input class="form-control" id="f-email" name="email" type="email" maxlength="120" autocomplete="email">')}
        <div class="row g-2">
          <div class="col-6">${field('peserta', 'Jumlah peserta', '<input class="form-control" id="f-peserta" name="peserta" type="number" min="1" max="2000" required inputmode="numeric">')}</div>
          <div class="col-6">${field('tanggal', 'Tanggal rencana', `<input class="form-control" id="f-tanggal" name="tanggal" type="date" min="${today}" required>`)}</div>
        </div>
        ${field('paket', 'Paket', `<select class="form-select" id="f-paket" name="paket" required><option value="">Pilih paket</option>${opts}<option value="lainnya" ${state.pkg === 'lainnya' ? 'selected' : ''}>Lainnya / belum tahu</option></select>`)}
        ${field('pesan', 'Pesan (boleh dikosongkan)', '<textarea class="form-control" id="f-pesan" name="pesan" rows="3" maxlength="1000" placeholder="Tujuan, kelas, atau kebutuhan khusus"></textarea>')}
        <div class="hp" aria-hidden="true"><label for="f-website">Website</label><input id="f-website" name="website" tabindex="-1" autocomplete="off"></div>
        <button class="btn-utama w-100 justify-content-center" type="submit" id="send"><i class="bi bi-send"></i> Kirim permintaan</button>
        <p class="status" id="status" role="status" aria-live="polite"></p>
      </form>
    </section>
    <section class="sec">
      <div class="sec-head"><h2>Kantor kami</h2></div>
      ${officeCard()}
    </section>${footer()}`;
  }

  function footer() {
    return `<footer class="footer">© ${new Date().getFullYear()} ${esc(C.site.name)} · ${esc(C.site.tagline)}</footer>`;
  }

  // ---------- Router ----------
  const renderers = { beranda: viewBeranda, paket: viewPaket, fasilitas: viewFasilitas, galeri: viewGaleri, kontak: viewKontak };

  function current() {
    const h = location.hash.replace('#', '');
    return VIEWS.includes(h) ? h : 'beranda';
  }

  function render(keepScroll) {
    const v = current();
    const main = $('#main');
    main.innerHTML = `<div class="view" data-view="${v}">${renderers[v]()}</div>`;
    $('#barTitle').textContent = TITLES[v];
    document.title = v === 'beranda' ? `${C.site.name} · Outdoor learning dan rekreasi sekolah` : `${TITLES[v]} · ${C.site.name}`;
    document.querySelectorAll('.tabbar a').forEach((a) => (a.dataset.tab === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    if (!keepScroll) window.scrollTo(0, 0);
    if (v === 'kontak') setupForm();
    if (v === 'beranda') setupSlider();
    else clearInterval(slideTimer);
  }

  // ---------- Form ----------
  async function getCsrf() {
    if (PREVIEW) return '';
    const r = await fetch('/api/csrf', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error('csrf');
    return (await r.json()).token;
  }

  function setupForm() {
    const form = $('#enquiry');
    if (!form) return;
    if (!PREVIEW) getCsrf().then((t) => (state.csrf = t)).catch(() => {});
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const status = $('#status');
      const btn = $('#send');
      form.querySelectorAll('.invalid-feedback').forEach((e) => (e.textContent = ''));
      form.querySelectorAll('.is-invalid').forEach((e) => e.classList.remove('is-invalid'));
      status.className = 'status';
      status.textContent = '';
      if (!form.checkValidity()) {
        form.querySelectorAll(':invalid').forEach((el) => {
          el.classList.add('is-invalid');
          const e = $('#e-' + el.name);
          if (e) e.textContent = 'Mohon diisi dengan benar.';
        });
        form.querySelector(':invalid')?.focus();
        return;
      }
      const data = Object.fromEntries(new FormData(form).entries());
      if (PREVIEW) {
        status.classList.add('ok');
        status.textContent = 'Ini pratinjau, jadi permintaan tidak dikirim. Di website asli, data masuk ke server Anda.';
        return;
      }
      btn.disabled = true;
      try {
        if (!state.csrf) state.csrf = await getCsrf();
        const r = await fetch('/api/enquiry', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-Token': state.csrf },
          body: JSON.stringify(data)
        });
        const res = await r.json().catch(() => ({}));
        if (r.ok && res.ok) {
          form.reset();
          status.classList.add('ok');
          status.textContent = 'Terima kasih, permintaan Anda sudah kami terima. Kami akan menghubungi Anda.';
          state.csrf = '';
          getCsrf().then((t) => (state.csrf = t)).catch(() => {});
        } else {
          const errs = res.errors || {};
          Object.entries(errs).forEach(([k, msg]) => {
            const el = form.elements[k];
            const e = $('#e-' + k);
            if (el && e) {
              el.classList.add('is-invalid');
              e.textContent = msg;
            }
          });
          status.classList.add('err');
          status.textContent = errs.form || (r.status === 429 ? 'Terlalu banyak permintaan. Coba lagi nanti.' : 'Periksa kembali isian yang ditandai.');
          if (r.status === 403) state.csrf = '';
        }
      } catch {
        status.classList.add('err');
        status.textContent = 'Koneksi gagal. Coba lagi.';
      } finally {
        btn.disabled = false;
      }
    });
  }

  // ---------- Lightbox ----------
  function openGallery(i) {
    const g = C.gallery[i];
    if (!g) return;
    const lb = $('#lightbox');
    let media;
    if (!g.src) media = tile(g, i, 'tabindex="-1" disabled');
    else if (g.type === 'video') media = `<video src="${esc(g.src)}" controls playsinline preload="metadata"></video>`;
    else media = `<img src="${esc(g.src)}" alt="${esc(g.title)}">`;
    $('#lbBody').innerHTML = `${media}<div class="lb-text"><h3>${esc(g.title)}</h3><p>${g.src ? (g.type === 'video' ? 'Video kegiatan' : 'Foto kegiatan') : 'Tempat untuk ' + (g.type === 'video' ? 'video' : 'foto') + ' asli kegiatan.'}</p></div>`;
    if (typeof lb.showModal === 'function') lb.showModal();
    else lb.setAttribute('open', '');
  }

  // ---------- Events ----------
  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-filter],[data-pkg],[data-chip],[data-gtab],[data-gal]');
    if (!t) return;
    if (t.dataset.filter) state.filter = t.dataset.filter;
    if (t.dataset.pkg) state.pkg = t.dataset.pkg;
    if (t.dataset.chip) {
      state.filter = t.dataset.chip;
      render(true);
    }
    if (t.dataset.gtab) {
      state.galTab = t.dataset.gtab;
      render(true);
    }
    if (t.dataset.gal !== undefined && !t.closest('#lightbox')) openGallery(Number(t.dataset.gal));
  });

  $('#lbClose').addEventListener('click', () => {
    const lb = $('#lightbox');
    $('#lbBody').querySelector('video')?.pause();
    lb.close ? lb.close() : lb.removeAttribute('open');
  });
  $('#lightbox').addEventListener('click', (ev) => {
    if (ev.target.id === 'lightbox') $('#lbClose').click();
  });

  window.addEventListener('hashchange', () => render(false));

  // ---------- Start ----------
  (window.ADA_CONTENT ? Promise.resolve(window.ADA_CONTENT) : fetch('/api/content', { headers: { Accept: 'application/json' } }).then((r) => (r.ok ? r.json() : Promise.reject(r))))
    .then((data) => {
      C = data;
      const wa = waLink(`Halo ${C.site.name}, saya ingin bertanya tentang paket perjalanan sekolah.`);
      const waBtn = $('#waFloat');
      if (wa) {
        waBtn.href = wa;
        waBtn.target = '_blank';
        waBtn.rel = 'noopener noreferrer';
      }
      if (!location.hash) history.replaceState(null, '', '#beranda');
      render(false);
    })
    .catch(() => {
      $('#main').innerHTML = '<p class="loading">Gagal memuat. Periksa koneksi lalu muat ulang.</p>';
    });
})();
