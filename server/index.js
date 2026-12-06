import express from 'express';
import nodemailer from 'nodemailer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const PORT = Number(process.env.API_PORT || 3001);

export const ROLE_PERMISSIONS = {
  admin: [
    'browse',
    'watchlist',
    'subscriptions',
    'ai',
    'admin:users',
    'admin:reset_password',
    'admin:send_email',
    'admin:send_sms',
    'admin:messaging_config',
  ],
  moderator: ['browse', 'watchlist', 'subscriptions', 'ai', 'catalog:audit'],
  member: ['browse', 'watchlist', 'subscriptions', 'ai'],
};

export const CARRIER_GATEWAYS = {
  verizon: { label: 'Verizon (vtext.com)', domain: 'vtext.com' },
  tmobile: { label: 'T-Mobile (tmomail.net)', domain: 'tmomail.net' },
  att: { label: 'AT&T (txt.att.net)', domain: 'txt.att.net' },
  mint: { label: 'Mint Mobile (tmomail.net)', domain: 'tmomail.net' },
  cricket: { label: 'Cricket (sms.cricketwireless.net)', domain: 'sms.cricketwireless.net' },
  googlefi: { label: 'Google Fi (msg.fi.google.com)', domain: 'msg.fi.google.com' },
  boost: { label: 'Boost Mobile (sms.myboostmobile.com)', domain: 'sms.myboostmobile.com' },
  metro: { label: 'Metro by T-Mobile (mymetropcs.com)', domain: 'mymetropcs.com' },
  uscellular: { label: 'US Cellular (email.uscc.net)', domain: 'email.uscc.net' },
};

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, keyHex] = stored.split(':');
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(String(password), salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input) {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/') + pad;
  return Buffer.from(normalized, 'base64').toString('utf8');
}

function signToken(payload, secret, ttlSeconds = 60 * 60 * 24) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const body = base64UrlEncode(JSON.stringify({ ...payload, iat: now, exp: now + ttlSeconds }));
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${header}.${body}.${sig}`;
}

function verifyToken(token, secret) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`${header}.${body}`)
      .digest('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(base64UrlDecode(body));
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function createInitialStore() {
  const now = new Date().toISOString();
  return {
    authSecret: process.env.AUTH_SECRET || crypto.randomBytes(32).toString('hex'),
    users: [
      {
        id: 'usr-admin',
        username: 'admin',
        displayName: 'Streamallfy Admin',
        email: 'admin@streamallfy.app',
        phone: '+15550100001',
        carrier: 'verizon',
        role: 'admin',
        status: 'active',
        passwordHash: hashPassword('Streamallfy#Admin2026'),
        mustChangePassword: false,
        createdAt: now,
        lastLoginAt: null,
      },
      {
        id: 'usr-maya',
        username: 'maya.lin',
        displayName: 'Maya Lin',
        email: 'maya.lin@streamallfy.app',
        phone: '+15550100002',
        carrier: 'tmobile',
        role: 'moderator',
        status: 'active',
        passwordHash: hashPassword('Streamallfy#Mod2026'),
        mustChangePassword: false,
        createdAt: now,
        lastLoginAt: null,
      },
      {
        id: 'usr-alex',
        username: 'alex.mercer',
        displayName: 'Alex Mercer',
        email: 'alex.mercer@streamallfy.app',
        phone: '+15550100003',
        carrier: 'att',
        role: 'member',
        status: 'active',
        passwordHash: hashPassword('Streamallfy#User2026'),
        mustChangePassword: false,
        createdAt: now,
        lastLoginAt: null,
      },
      {
        id: 'usr-jordan',
        username: 'jordan.hale',
        displayName: 'Jordan Hale',
        email: 'jordan.hale@streamallfy.app',
        phone: '+15550100004',
        carrier: 'googlefi',
        role: 'member',
        status: 'active',
        passwordHash: hashPassword('Streamallfy#User2026'),
        mustChangePassword: false,
        createdAt: now,
        lastLoginAt: null,
      },
    ],
    messaging: {
      smtp: {
        mode: process.env.SMTP_HOST ? 'custom' : 'unconfigured',
        host: process.env.SMTP_HOST || '',
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || '',
        from: process.env.SMTP_FROM || 'Streamallfy Admin <no-reply@streamallfy.app>',
      },
      sms: {
        defaultProvider: 'carrier_gateway',
        textbeltUrl: process.env.TEXTBELT_URL || 'https://textbelt.com/text',
        textbeltKey: process.env.TEXTBELT_KEY || 'textbelt',
      },
    },
    messageLogs: [],
  };
}

function loadStore() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  let store;
  if (!fs.existsSync(STORE_PATH)) {
    store = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
  } else {
    try {
      store = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    } catch {
      store = createInitialStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
    }
  }
  if (
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    store.messaging?.smtp?.mode !== 'custom'
  ) {
    store.messaging = store.messaging || {};
    store.messaging.smtp = {
      mode: 'custom',
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
      from: process.env.SMTP_FROM || `Streamallfy Admin <${process.env.SMTP_USER}>`,
    };
  }
  return store;
}

function saveStore(store) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function sanitizeUser(user) {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    email: user.email,
    phone: user.phone || '',
    carrier: user.carrier || 'verizon',
    role: user.role,
    permissions: ROLE_PERMISSIONS[user.role] || ROLE_PERMISSIONS.member,
    status: user.status,
    mustChangePassword: Boolean(user.mustChangePassword),
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

function appendMessageLog(store, entry) {
  store.messageLogs = [
    { id: `msg-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`, ts: new Date().toISOString(), ...entry },
    ...(store.messageLogs || []).slice(0, 49),
  ];
}

async function getTransporter(store) {
  const smtp = store.messaging?.smtp || {};
  if (!smtp.host || !smtp.user || !smtp.pass) {
    // Auto-provision a real external freeware SMTP mailbox via Ethereal
    const testAcct = await nodemailer.createTestAccount();
    store.messaging.smtp = {
      mode: 'ethereal',
      host: testAcct.smtp.host,
      port: testAcct.smtp.port,
      secure: testAcct.smtp.secure,
      user: testAcct.user,
      pass: testAcct.pass,
      from: `Streamallfy Admin <${testAcct.user}>`,
    };
    saveStore(store);
  }
  const active = store.messaging.smtp;
  const transporter = nodemailer.createTransport({
    host: active.host,
    port: Number(active.port) || 587,
    secure: Boolean(active.secure),
    auth: {
      user: active.user,
      pass: active.pass,
    },
  });
  return { transporter, smtp: active };
}

async function sendExternalEmail(store, { to, subject, text, html, plainTextOnly = false }) {
  const { transporter, smtp } = await getTransporter(store);
  const mailOptions = {
    from: smtp.from || smtp.user,
    to,
    subject,
    text,
  };
  if (!plainTextOnly) {
    mailOptions.html =
      html || `<p style="font-family:sans-serif;line-height:1.5">${String(text).replace(/\n/g, '<br/>')}</p>`;
  }
  const info = await transporter.sendMail(mailOptions);
  const previewUrl = nodemailer.getTestMessageUrl(info) || null;
  return {
    messageId: info.messageId,
    accepted: info.accepted || [],
    rejected: info.rejected || [],
    smtpMode: smtp.mode,
    smtpHost: smtp.host,
    isSandbox: smtp.mode === 'ethereal',
    previewUrl,
  };
}

function normalizeUsTenDigits(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) return digits.slice(1);
  if (digits.length >= 10) return digits.slice(-10);
  return '';
}

async function sendFreeSms(store, { phone, carrier, message, method, ntfyTopic }) {
  const smsCfg = store.messaging?.sms || {};
  const mode = method || smsCfg.defaultProvider || 'carrier_gateway';

  if (mode === 'ntfy') {
    const tenDigits = normalizeUsTenDigits(phone) || 'alerts';
    const rawTopic = String(ntfyTopic || smsCfg.ntfyTopic || `streamallfy-${tenDigits}`).trim();
    const safeTopic = rawTopic.replace(/[^a-zA-Z0-9_-]/g, '-');
    const resp = await fetch(`https://ntfy.sh/${encodeURIComponent(safeTopic)}`, {
      method: 'POST',
      headers: {
        Title: 'Streamallfy Alert',
      },
      body: String(message || '').trim(),
    });
    if (!resp.ok) {
      throw new Error(`ntfy.sh returned ${resp.status}`);
    }
    const data = await resp.json().catch(() => ({}));
    return {
      method: 'ntfy',
      providerLabel: 'ntfy.sh (Open-Source Free Phone Push)',
      ntfyTopic: safeTopic,
      ntfyUrl: `https://ntfy.sh/${safeTopic}`,
      textId: data.id || safeTopic,
    };
  }

  if (mode === 'textbelt') {
    const url = smsCfg.textbeltUrl || 'https://textbelt.com/text';
    const key = smsCfg.textbeltKey || 'textbelt';
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: String(phone || '').trim(), message: String(message || '').trim(), key }),
    });
    const data = await resp.json();
    if (!data.success) {
      throw new Error(data.error || 'Textbelt SMS API rejected the request');
    }
    return {
      method: 'textbelt',
      providerLabel: 'Textbelt API',
      textId: data.textId,
      quotaRemaining: data.quotaRemaining,
    };
  }

  // Default: Free US Carrier Email-to-SMS gateway via external SMTP
  const tenDigits = normalizeUsTenDigits(phone);
  if (!tenDigits) {
    throw new Error('A valid 10-digit US phone number is required for free carrier Email-to-SMS.');
  }
  const gw = CARRIER_GATEWAYS[carrier] || CARRIER_GATEWAYS.verizon;
  const gatewayAddress = `${tenDigits}@${gw.domain}`;
  const mailResult = await sendExternalEmail(store, {
    to: gatewayAddress,
    subject: 'Streamallfy',
    text: String(message || '').slice(0, 160),
    plainTextOnly: true,
  });

  return {
    method: 'carrier_gateway',
    providerLabel: `Free Carrier Gateway (${gw.label})`,
    gatewayAddress,
    messageId: mailResult.messageId,
    smtpMode: mailResult.smtpMode,
    smtpHost: mailResult.smtpHost,
    isSandbox: mailResult.isSandbox,
    previewUrl: mailResult.previewUrl,
  };
}

const app = express();
app.use(express.json({ limit: '256kb' }));

function requireAuth(req, res, next) {
  const store = loadStore();
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const payload = verifyToken(token, store.authSecret);
  if (!payload) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const user = store.users.find((u) => u.id === payload.sub);
  if (!user || user.status === 'locked') {
    return res.status(401).json({ error: 'Account unavailable or locked' });
  }
  req.store = store;
  req.authUser = user;
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.authUser || !roles.includes(req.authUser.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient role permissions' });
    }
    next();
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'streamallfy-api' });
});

app.post('/api/auth/login', (req, res) => {
  const store = loadStore();
  const identifier = String(req.body?.identifier || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Username/email and password are required.' });
  }

  const user = store.users.find(
    (u) => u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier
  );
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }
  if (user.status === 'locked') {
    return res.status(403).json({ error: 'This account has been locked by an administrator.' });
  }

  user.lastLoginAt = new Date().toISOString();
  saveStore(store);

  const token = signToken({ sub: user.id, role: user.role }, store.authSecret);
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/register', (req, res) => {
  const store = loadStore();
  const username = String(req.body?.username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  const displayName = String(req.body?.displayName || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const phone = String(req.body?.phone || '').trim();
  const carrier = CARRIER_GATEWAYS[req.body?.carrier] ? req.body.carrier : 'verizon';
  const password = String(req.body?.password || '');

  if (!username || username.length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters (letters, numbers, . _ -).' });
  }
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }
  if (store.users.some((u) => u.username.toLowerCase() === username || u.email.toLowerCase() === email)) {
    return res.status(409).json({ error: 'Username or email is already registered.' });
  }

  const created = {
    id: `usr-${Date.now()}`,
    username,
    displayName: displayName || username,
    email,
    phone,
    carrier,
    role: 'member', // Self-registration is always lowest-privilege member
    status: 'active',
    passwordHash: hashPassword(password),
    mustChangePassword: false,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };
  store.users.push(created);
  saveStore(store);

  const token = signToken({ sub: created.id, role: created.role }, store.authSecret);
  res.status(201).json({ token, user: sanitizeUser(created) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.authUser) });
});

app.patch('/api/auth/me', requireAuth, (req, res) => {
  const { displayName, email, phone, carrier } = req.body || {};
  if (typeof displayName === 'string' && displayName.trim()) {
    req.authUser.displayName = displayName.trim();
  }
  if (typeof email === 'string') {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (
      req.store.users.some(
        (u) => u.id !== req.authUser.id && u.email.toLowerCase() === cleanEmail
      )
    ) {
      return res.status(409).json({ error: 'That email address is already used by another account.' });
    }
    req.authUser.email = cleanEmail;
  }
  if (typeof phone === 'string') req.authUser.phone = phone.trim();
  if (carrier && CARRIER_GATEWAYS[carrier]) req.authUser.carrier = carrier;

  saveStore(req.store);
  res.json({ user: sanitizeUser(req.authUser) });
});

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  if (!verifyPassword(currentPassword, req.authUser.passwordHash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }
  req.authUser.passwordHash = hashPassword(newPassword);
  req.authUser.mustChangePassword = false;
  saveStore(req.store);
  res.json({ ok: true, user: sanitizeUser(req.authUser) });
});

// ── RBAC Admin Routes (Strictly role === 'admin') ────────────────────────────
app.get('/api/admin/users', requireAuth, requireRole('admin'), (req, res) => {
  res.json({
    users: req.store.users.map(sanitizeUser),
    roles: Object.keys(ROLE_PERMISSIONS),
    carriers: CARRIER_GATEWAYS,
  });
});

app.post('/api/admin/users', requireAuth, requireRole('admin'), (req, res) => {
  const store = req.store;
  const username = String(req.body?.username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  const displayName = String(req.body?.displayName || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const phone = String(req.body?.phone || '').trim();
  const carrier = CARRIER_GATEWAYS[req.body?.carrier] ? req.body.carrier : 'verizon';
  const role = ROLE_PERMISSIONS[req.body?.role] ? req.body.role : 'member';
  const password = String(req.body?.password || '') || crypto.randomBytes(8).toString('base64url');

  if (!username || username.length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters.' });
  }
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email address is required.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }
  if (store.users.some((u) => u.username.toLowerCase() === username || u.email.toLowerCase() === email)) {
    return res.status(409).json({ error: 'Username or email already exists.' });
  }

  const created = {
    id: `usr-${Date.now()}`,
    username,
    displayName: displayName || username,
    email,
    phone,
    carrier,
    role,
    status: 'active',
    passwordHash: hashPassword(password),
    mustChangePassword: false,
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
  };
  store.users.push(created);
  saveStore(store);
  res.status(201).json({ user: sanitizeUser(created) });
});

app.patch('/api/admin/users/:id', requireAuth, requireRole('admin'), (req, res) => {
  const store = req.store;
  const target = store.users.find((u) => u.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found' });

  const { role, status, phone, carrier, displayName, email } = req.body || {};

  if (role && ROLE_PERMISSIONS[role]) {
    if (target.id === req.authUser.id && role !== 'admin') {
      return res.status(400).json({ error: 'You cannot demote your own active admin account.' });
    }
    target.role = role;
  }
  if (status && ['active', 'locked'].includes(status)) {
    if (target.id === req.authUser.id && status === 'locked') {
      return res.status(400).json({ error: 'You cannot lock your own active admin account.' });
    }
    target.status = status;
  }
  if (typeof displayName === 'string' && displayName.trim()) target.displayName = displayName.trim();
  if (typeof email === 'string') {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (store.users.some((u) => u.id !== target.id && u.email.toLowerCase() === cleanEmail)) {
      return res.status(409).json({ error: 'That email address is already used by another user.' });
    }
    target.email = cleanEmail;
  }
  if (typeof phone === 'string') target.phone = phone.trim();
  if (carrier && CARRIER_GATEWAYS[carrier]) target.carrier = carrier;

  saveStore(store);
  res.json({ user: sanitizeUser(target) });
});

app.post('/api/admin/users/:id/reset-password', requireAuth, requireRole('admin'), async (req, res) => {
  const store = req.store;
  const target = store.users.find((u) => u.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found' });

  const provided = String(req.body?.newPassword || '').trim();
  const newPassword = provided || `Stm!${crypto.randomBytes(6).toString('base64url')}`;
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  target.passwordHash = hashPassword(newPassword);
  target.mustChangePassword = true;
  saveStore(store);

  const sendEmail = Boolean(req.body?.sendEmail);
  const sendSms = Boolean(req.body?.sendSms);
  const smsMethod = req.body?.smsMethod || 'carrier_gateway';
  const deliveries = {};

  if (sendEmail) {
    try {
      const emailRes = await sendExternalEmail(store, {
        to: target.email,
        subject: 'Streamallfy — Your Password Has Been Reset',
        text: `Hello ${target.displayName},\n\nAn administrator reset your Streamallfy password.\n\nUsername: ${target.username}\nTemporary Password: ${newPassword}\n\nPlease sign in and change your password right away.`,
      });
      deliveries.email = { ok: true, ...emailRes };
      appendMessageLog(store, {
        channel: 'email',
        to: target.email,
        subject: 'Streamallfy — Password Reset',
        status: 'sent',
        provider: `${emailRes.smtpMode} (${emailRes.smtpHost})`,
        previewUrl: emailRes.previewUrl,
      });
    } catch (err) {
      deliveries.email = { ok: false, error: err?.message || 'Failed to send reset email' };
      appendMessageLog(store, {
        channel: 'email',
        to: target.email,
        subject: 'Streamallfy — Password Reset',
        status: 'failed',
        error: deliveries.email.error,
      });
    }
  }

  if (sendSms) {
    try {
      const smsRes = await sendFreeSms(store, {
        phone: target.phone,
        carrier: target.carrier,
        method: smsMethod,
        message: `Streamallfy reset for ${target.username}: temp password ${newPassword}`,
      });
      deliveries.sms = { ok: true, ...smsRes };
      appendMessageLog(store, {
        channel: 'sms',
        to: smsRes.gatewayAddress || target.phone,
        subject: 'Password Reset SMS',
        status: 'sent',
        provider: smsRes.providerLabel,
        previewUrl: smsRes.previewUrl || null,
      });
    } catch (err) {
      deliveries.sms = { ok: false, error: err?.message || 'Failed to send reset SMS' };
      appendMessageLog(store, {
        channel: 'sms',
        to: target.phone,
        subject: 'Password Reset SMS',
        status: 'failed',
        error: deliveries.sms.error,
      });
    }
  }

  saveStore(store);
  res.json({
    ok: true,
    user: sanitizeUser(target),
    temporaryPassword: newPassword,
    deliveries,
  });
});

app.post('/api/admin/users/:id/email', requireAuth, requireRole('admin'), async (req, res) => {
  const store = req.store;
  const target = store.users.find((u) => u.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found' });

  const toEmail = String(req.body?.to || target.email || '').trim();
  const subject = String(req.body?.subject || '').trim();
  const message = String(req.body?.message || '').trim();
  if (!toEmail || !toEmail.includes('@')) {
    return res.status(400).json({ error: 'A valid recipient email address is required.' });
  }
  if (!subject || !message) {
    return res.status(400).json({ error: 'Email subject and message are required.' });
  }

  try {
    const result = await sendExternalEmail(store, {
      to: toEmail,
      subject,
      text: message,
    });
    appendMessageLog(store, {
      channel: 'email',
      to: toEmail,
      subject,
      status: 'sent',
      provider: `${result.smtpMode} (${result.smtpHost})`,
      previewUrl: result.previewUrl,
    });
    saveStore(store);
    res.json({ ok: true, delivery: result });
  } catch (err) {
    appendMessageLog(store, {
      channel: 'email',
      to: toEmail,
      subject,
      status: 'failed',
      error: err?.message || 'SMTP delivery failed',
    });
    saveStore(store);
    res.status(502).json({ error: err?.message || 'External SMTP delivery failed' });
  }
});

app.post('/api/admin/users/:id/sms', requireAuth, requireRole('admin'), async (req, res) => {
  const store = req.store;
  const target = store.users.find((u) => u.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found' });

  const phone = String(req.body?.phone ?? target.phone ?? '').trim();
  const carrier = CARRIER_GATEWAYS[req.body?.carrier] ? req.body.carrier : target.carrier || 'verizon';
  const method = req.body?.method || 'carrier_gateway';
  const ntfyTopic = req.body?.ntfyTopic;
  const message = String(req.body?.message || '').trim();

  if (!phone && method !== 'ntfy') return res.status(400).json({ error: 'Phone number is required.' });
  if (!message) return res.status(400).json({ error: 'SMS text message cannot be empty.' });

  try {
    const result = await sendFreeSms(store, { phone, carrier, message, method, ntfyTopic });
    appendMessageLog(store, {
      channel: 'sms',
      to: result.gatewayAddress || result.ntfyUrl || phone,
      subject: message.slice(0, 60),
      status: 'sent',
      provider: result.providerLabel,
      previewUrl: result.previewUrl || result.ntfyUrl || null,
    });
    saveStore(store);
    res.json({ ok: true, delivery: result });
  } catch (err) {
    appendMessageLog(store, {
      channel: 'sms',
      to: phone,
      subject: message.slice(0, 60),
      status: 'failed',
      error: err?.message || 'SMS delivery failed',
    });
    saveStore(store);
    res.status(502).json({ error: err?.message || 'SMS delivery failed' });
  }
});

app.get('/api/admin/messaging', requireAuth, requireRole('admin'), (req, res) => {
  const smtp = req.store.messaging?.smtp || {};
  const sms = req.store.messaging?.sms || {};
  res.json({
    smtp: {
      mode: smtp.mode || 'unconfigured',
      host: smtp.host || '',
      port: smtp.port || 587,
      secure: Boolean(smtp.secure),
      user: smtp.user || '',
      hasPassword: Boolean(smtp.pass),
      from: smtp.from || '',
    },
    sms: {
      defaultProvider: sms.defaultProvider || 'carrier_gateway',
      textbeltUrl: sms.textbeltUrl || 'https://textbelt.com/text',
      textbeltKey: sms.textbeltKey || 'textbelt',
    },
    carriers: CARRIER_GATEWAYS,
    logs: req.store.messageLogs || [],
  });
});

app.put('/api/admin/messaging', requireAuth, requireRole('admin'), (req, res) => {
  const store = req.store;
  const nextSmtp = req.body?.smtp || {};
  const nextSms = req.body?.sms || {};
  const prevSmtp = store.messaging?.smtp || {};

  if (typeof nextSmtp.host === 'string') {
    const cleanHost = nextSmtp.host.trim();
    const cleanUser = String(nextSmtp.user || '').trim();
    const rawFrom = String(nextSmtp.from || '').trim();
    const cleanFrom =
      rawFrom && !rawFrom.includes('@ethereal.email')
        ? rawFrom
        : cleanUser
        ? `Streamallfy Admin <${cleanUser}>`
        : '';

    store.messaging.smtp = {
      mode: cleanHost ? 'custom' : 'unconfigured',
      host: cleanHost,
      port: Number(nextSmtp.port || 587),
      secure: Boolean(nextSmtp.secure),
      user: cleanUser,
      pass: nextSmtp.pass ? String(nextSmtp.pass) : prevSmtp.pass || '',
      from: cleanFrom,
    };
  }

  if (nextSms && typeof nextSms === 'object') {
    store.messaging.sms = {
      defaultProvider: nextSms.defaultProvider === 'textbelt' ? 'textbelt' : 'carrier_gateway',
      textbeltUrl: String(nextSms.textbeltUrl || 'https://textbelt.com/text').trim(),
      textbeltKey: String(nextSms.textbeltKey || 'textbelt').trim(),
    };
  }

  saveStore(store);
  res.json({ ok: true });
});

app.post('/api/admin/messaging/provision-ethereal', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const testAcct = await nodemailer.createTestAccount();
    req.store.messaging.smtp = {
      mode: 'ethereal',
      host: testAcct.smtp.host,
      port: testAcct.smtp.port,
      secure: testAcct.smtp.secure,
      user: testAcct.user,
      pass: testAcct.pass,
      from: `Streamallfy Admin <${testAcct.user}>`,
    };
    saveStore(req.store);
    res.json({
      ok: true,
      smtp: {
        mode: 'ethereal',
        host: testAcct.smtp.host,
        port: testAcct.smtp.port,
        secure: testAcct.smtp.secure,
        user: testAcct.user,
        hasPassword: true,
        from: req.store.messaging.smtp.from,
      },
    });
  } catch (err) {
    res.status(502).json({ error: err?.message || 'Could not provision free Ethereal SMTP account' });
  }
});

app.post('/api/admin/messaging/verify', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { transporter, smtp } = await getTransporter(req.store);
    await transporter.verify();
    res.json({ ok: true, host: smtp.host, port: smtp.port, mode: smtp.mode });
  } catch (err) {
    res.status(502).json({ error: err?.message || 'SMTP verification failed' });
  }
});

app.listen(PORT, '127.0.0.1', () => {
  loadStore();
  console.log(`Streamallfy RBAC & Messaging API listening on http://127.0.0.1:${PORT}`);
});
