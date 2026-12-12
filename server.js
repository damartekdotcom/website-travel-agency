'use strict';
require('dotenv').config();

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

const content = require('./data/content');
const { validateEnquiry } = require('./lib/validate');

const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';

// Rahasia untuk menandatangani cookie. Wajib diisi di produksi (lihat .env.example).
let cookieSecret = process.env.COOKIE_SECRET || '';
if (cookieSecret.length < 32) {
  if (isProd) {
    console.error('COOKIE_SECRET wajib diisi minimal 32 karakter di file .env');
    process.exit(1);
  }
  cookieSecret = crypto.randomBytes(32).toString('hex');
  console.warn('[dev] COOKIE_SECRET belum diisi, memakai rahasia sementara.');
}

const CSRF_COOKIE = isProd ? '__Host-ada_csrf' : 'ada_csrf';
const ENQUIRY_FILE = path.resolve(process.env.ENQUIRY_FILE || path.join(__dirname, 'data', 'enquiries.jsonl'));
const PACKAGE_IDS = content.packages.map((p) => p.id);

const app = express();
app.disable('x-powered-by');
app.set('etag', 'strong');
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);

// ---------- Header keamanan ----------
const csp = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'"],
  styleSrc: ["'self'"],
  imgSrc: ["'self'", 'data:'],
  fontSrc: ["'self'"],
  mediaSrc: ["'self'"],
  connectSrc: ["'self'"],
  objectSrc: ["'none'"],
  frameSrc: ["'none'"],
  baseUri: ["'self'"],
  formAction: ["'self'"],
  frameAncestors: ["'none'"]
};
if (isProd) csp.upgradeInsecureRequests = [];

app.use(
  helmet({
    contentSecurityPolicy: { useDefaults: false, directives: csp },
    crossOriginEmbedderPolicy: false,
    strictTransportSecurity: isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
  })
);
app.use((req, res, next) => {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  next();
});

// ---------- Pembatas jumlah permintaan ----------
app.use(
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 400, standardHeaders: 'draft-7', legacyHeaders: false })
);
const enquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { ok: false, errors: { form: 'Terlalu banyak permintaan. Coba lagi nanti.' } }
});

app.use(cookieParser(cookieSecret));

// ---------- File statis ----------
const staticOpts = { maxAge: isProd ? '7d' : 0, index: false, dotfiles: 'deny' };
const nm = (p) => path.join(__dirname, 'node_modules', p);
app.use('/vendor/bootstrap', express.static(nm('bootstrap/dist/css'), staticOpts));
app.use('/vendor/icons', express.static(nm('bootstrap-icons/font'), staticOpts));
app.use('/vendor/font', express.static(nm('@fontsource/plus-jakarta-sans'), staticOpts));
app.use(express.static(path.join(__dirname, 'public'), { ...staticOpts, maxAge: isProd ? '1h' : 0 }));

// ---------- API ----------
app.get('/api/content', (req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.json(content);
});

// Token CSRF (pola double-submit dengan cookie bertanda tangan, httpOnly, SameSite=Strict).
app.get('/api/csrf', (req, res) => {
  const token = crypto.randomBytes(32).toString('base64url');
  res.cookie(CSRF_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    signed: true,
    path: '/',
    maxAge: 2 * 60 * 60 * 1000
  });
  res.set('Cache-Control', 'no-store');
  res.json({ token });
});

function sameOrigin(req) {
  const origin = req.get('origin');
  if (!origin) return true; // beberapa browser tidak mengirim Origin pada same-origin
  try {
    return new URL(origin).host === req.get('host');
  } catch {
    return false;
  }
}

function verifyCsrf(req, res, next) {
  const cookieToken = req.signedCookies[CSRF_COOKIE];
  const headerToken = req.get('x-csrf-token') || '';
  const a = Buffer.from(String(cookieToken || ''));
  const b = Buffer.from(String(headerToken));
  if (!sameOrigin(req) || !cookieToken || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(403).json({ ok: false, errors: { form: 'Sesi formulir kedaluwarsa. Muat ulang halaman.' } });
  }
  next();
}

app.post(
  '/api/enquiry',
  enquiryLimiter,
  (req, res, next) => (req.is('application/json') ? next() : res.status(415).json({ ok: false })),
  express.json({ limit: '10kb', strict: true }),
  verifyCsrf,
  async (req, res, next) => {
    const result = validateEnquiry(req.body, PACKAGE_IDS);
    if (!result.ok) return res.status(result.bot ? 400 : 422).json({ ok: false, errors: result.errors });

    const record = { id: crypto.randomUUID(), receivedAt: new Date().toISOString(), ...result.data };
    try {
      await fs.promises.mkdir(path.dirname(ENQUIRY_FILE), { recursive: true });
      await fs.promises.appendFile(ENQUIRY_FILE, JSON.stringify(record) + '\n', { mode: 0o600 });
    } catch (err) {
      return next(err);
    }
    res.clearCookie(CSRF_COOKIE, { path: '/', secure: isProd, sameSite: 'strict', httpOnly: true, signed: true });
    res.status(201).json({ ok: true, id: record.id });
  }
);

// ---------- Halaman ----------
app.get('/', (req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use('/api', (req, res) => res.status(404).json({ ok: false }));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, 'public', 'index.html')));

// Jangan pernah tampilkan detail error ke pengunjung.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status >= 400 && status < 600 ? status : 500).json({ ok: false, errors: { form: 'Terjadi kesalahan. Coba lagi.' } });
});

app.listen(PORT, HOST, () => {
  console.log(`Nama Travel berjalan di http://${HOST}:${PORT}`);
});
