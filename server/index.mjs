import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

// Ensure required runtime directories exist
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const PORT = Number(process.env.PORT || 3001);
const IS_PROD = process.env.NODE_ENV === 'production';
// Bind strictly to loopback in production so Express is only reachable via an HTTPS reverse proxy (Nginx)
const HOST = process.env.HOST || '127.0.0.1';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

if (!ADMIN_PASSWORD) {
  console.warn(
    '[WARN] ADMIN_PASSWORD is not set in .env — admin login will be disabled until you set it.'
  );
}
if (!process.env.SESSION_SECRET) {
  console.warn(
    '[WARN] SESSION_SECRET is not set in .env — using an ephemeral secret (sessions reset on restart).'
  );
}

// ---------- Brute-force protection (per IP: 3 wrong attempts -> 10 min lockout) ----------
const MAX_ATTEMPTS = 3;
const LOCKOUT_MS = 10 * 60 * 1000;
const COOKIE_NAME = 'fouad_admin_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

/** @type {Map<string, { attempts: number; lockUntil: number }>} */
const loginTracker = new Map();

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function getLockState(ip) {
  const entry = loginTracker.get(ip);
  if (!entry) return { attempts: 0, locked: false, remainingSeconds: 0 };
  const now = Date.now();
  if (entry.lockUntil > 0 && entry.lockUntil <= now) {
    loginTracker.delete(ip);
    return { attempts: 0, locked: false, remainingSeconds: 0 };
  }
  if (entry.lockUntil > now) {
    return {
      attempts: entry.attempts,
      locked: true,
      remainingSeconds: Math.ceil((entry.lockUntil - now) / 1000),
    };
  }
  return { attempts: entry.attempts, locked: false, remainingSeconds: 0 };
}

function sha256(str) {
  return crypto.createHash('sha256').update(String(str)).digest();
}

function timingSafePasswordMatch(input, expected) {
  if (!expected) return false;
  return crypto.timingSafeEqual(sha256(input), sha256(expected));
}

function signSessionToken() {
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + SESSION_TTL_MS, nonce: crypto.randomBytes(8).toString('hex') })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (!crypto.timingSafeEqual(sha256(sig), sha256(expectedSig))) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!verifySessionToken(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// ---------- Atomic JSON storage ----------
function readConfig() {
  try {
    if (!fs.existsSync(CONFIG_FILE)) return null;
    const raw = fs.readFileSync(CONFIG_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[ERROR] Failed reading config.json:', err);
    return null;
  }
}

function writeConfig(data) {
  const tmpFile = `${CONFIG_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, CONFIG_FILE);
}

// ---------- Safe Image Upload (Multer) ----------
const ALLOWED_MIME = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = ALLOWED_MIME.get(file.mimetype) || '.jpg';
      const name = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
      cb(null, name);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB max per image
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPG, PNG, WEBP, GIF) are allowed'));
    }
  },
});

// ---------- Express App ----------
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Enforce HTTPS in production (behind trusted TLS-terminating reverse proxy)
if (IS_PROD) {
  app.use((req, res, next) => {
    const proto = String(req.headers['x-forwarded-proto'] || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const isHttps = req.secure || proto === 'https';
    if (!isHttps) {
      const host = req.headers.host || '';
      if (host) {
        return res.redirect(301, `https://${host}${req.originalUrl}`);
      }
      return res.status(403).json({ error: 'HTTPS is required in production.' });
    }
    next();
  });
}

// Security headers (including HSTS in production)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (IS_PROD) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  next();
});

app.use(express.json({ limit: '6mb' }));
app.use(cookieParser());

// Serve uploaded images statically
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    maxAge: '30d',
    dotfiles: 'deny',
  })
);

// ---------- Auth Routes ----------
app.get('/api/auth/status', (req, res) => {
  const ip = getClientIp(req);
  const authenticated = verifySessionToken(req.cookies?.[COOKIE_NAME]);
  const state = getLockState(ip);
  res.json({
    authenticated,
    configured: Boolean(ADMIN_PASSWORD),
    locked: state.locked,
    attempts: state.attempts,
    maxAttempts: MAX_ATTEMPTS,
    remainingSeconds: state.remainingSeconds,
  });
});

app.post('/api/auth/login', (req, res) => {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({
      error: 'لم يتم تعيين كلمة السر ADMIN_PASSWORD في ملف .env على السيرفر.',
    });
  }

  const ip = getClientIp(req);
  const state = getLockState(ip);
  if (state.locked) {
    return res.status(429).json({
      error: 'تم إيقاف المحاولات مؤقتاً لمدة 10 دقائق.',
      locked: true,
      attempts: state.attempts,
      remainingSeconds: state.remainingSeconds,
    });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (timingSafePasswordMatch(password, ADMIN_PASSWORD)) {
    loginTracker.delete(ip);
    const token = signSessionToken();
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: IS_PROD,
      maxAge: SESSION_TTL_MS,
      path: '/',
    });
    return res.json({ authenticated: true });
  }

  const nextAttempts = state.attempts + 1;
  if (nextAttempts >= MAX_ATTEMPTS) {
    const lockUntil = Date.now() + LOCKOUT_MS;
    loginTracker.set(ip, { attempts: nextAttempts, lockUntil });
    return res.status(429).json({
      error: 'تم إيقاف المحاولات لمدة 10 دقائق بسبب 3 محاولات خاطئة.',
      locked: true,
      attempts: nextAttempts,
      remainingSeconds: Math.ceil(LOCKOUT_MS / 1000),
    });
  }

  loginTracker.set(ip, { attempts: nextAttempts, lockUntil: 0 });
  const left = MAX_ATTEMPTS - nextAttempts;
  return res.status(401).json({
    error: `كلمة السر غير صحيحة — متبقي لك ${left} ${left === 1 ? 'محاولة' : 'محاولات'}.`,
    locked: false,
    attempts: nextAttempts,
    remainingSeconds: 0,
  });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_PROD,
    path: '/',
  });
  res.json({ ok: true });
});

// ---------- Config Routes ----------
app.get('/api/config', (_req, res) => {
  const cfg = readConfig();
  res.json({ config: cfg });
});

app.put('/api/config', requireAdmin, (req, res) => {
  const next = req.body?.config;
  if (!next || typeof next !== 'object' || Array.isArray(next)) {
    return res.status(400).json({ error: 'Invalid config payload' });
  }
  try {
    writeConfig(next);
    return res.json({ ok: true, config: next });
  } catch (err) {
    console.error('[ERROR] Failed writing config.json:', err);
    return res.status(500).json({ error: 'Failed to save configuration' });
  }
});

// ---------- Image Upload Route ----------
app.post('/api/upload', requireAdmin, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }
    return res.json({ url: `/uploads/${req.file.filename}` });
  });
});

// ---------- Serve Frontend dist/ in production ----------
if (fs.existsSync(DIST_DIR)) {
  // Hashed Vite bundles (/assets/*) can be cached permanently
  app.use(
    '/assets',
    express.static(path.join(DIST_DIR, 'assets'), {
      maxAge: '1y',
      immutable: true,
    })
  );

  // Media files (/images/*) cached in browser for 30 days for instant repeat visits
  app.use(
    '/images',
    express.static(path.join(DIST_DIR, 'images'), {
      maxAge: '30d',
    })
  );

  app.use(
    express.static(DIST_DIR, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=86400');
        }
      },
    })
  );

  app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, HOST, () => {
  console.log(`[SERVER] Fouad Coaching API running on http://${HOST}:${PORT} (${IS_PROD ? 'production' : 'development'})`);
});
