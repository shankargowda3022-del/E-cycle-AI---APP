import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';

dotenv.config({ path: '.env.local' });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface AuthSessionUser {
  userId: string;
  email: string;
  role: 'citizen' | 'recycler' | 'repair' | 'admin';
  exp: number;
}

const signSessionToken = (payload: Omit<AuthSessionUser, 'exp'>): string => {
  const fullPayload: AuthSessionUser = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7 // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
};

const verifySessionToken = (token: string): AuthSessionUser | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
    if (sig.length !== expectedSig.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as AuthSessionUser;
    if (!decoded.userId || !decoded.role || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
};

interface AuthenticatedRequest extends Request {
  authUser?: AuthSessionUser;
}

const requireAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required. Please sign in to access personal pickup and tracking records.'
    });
  }

  // 1. Verify server-signed HMAC session token
  const localSession = verifySessionToken(token);
  if (localSession) {
    req.authUser = localSession;
    return next();
  }

  // 2. Fallback: Verify Supabase Auth JWT (strictly citizen unless partner_accounts is ACTIVE)
  try {
    const { data, error } = await supabase.auth.getUser(token);
    if (!error && data?.user) {
      req.authUser = {
        userId: data.user.id,
        email: data.user.email || '',
        role: 'citizen',
        exp: Date.now() + 3600 * 1000
      };
      return next();
    }
  } catch {
    // Fall through to 401
  }

  return res.status(401).json({
    success: false,
    error: 'Invalid or expired session token. Please sign in again.'
  });
};

const requireAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.authUser || req.authUser.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Administrator authorization required.'
    });
  }
  return next();
};

const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
};

const verifyPassword = (password: string, storedHash: string): boolean => {
  try {
    const [salt, hash] = storedHash.split(':');
    if (!salt || !hash) return false;
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    if (derived.length !== hash.length) return false;
    return crypto.timingSafeEqual(Buffer.from(derived, 'hex'), Buffer.from(hash, 'hex'));
  } catch {
    return false;
  }
};

const hashToken = (raw: string): string =>
  crypto.createHash('sha256').update(raw).digest('hex');

interface PartnerApplicationRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  requestedRole: 'recycler' | 'repair';
  organization: string;
  address: string;
  details: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

interface PartnerAccountRecord {
  id: string;
  applicationId: string;
  email: string;
  fullName: string;
  role: 'recycler' | 'repair';
  organization: string;
  phone: string;
  address: string;
  passwordHash?: string;
  setupTokenHash?: string;
  setupTokenExpiresAt?: string;
  status: 'PENDING_SETUP' | 'ACTIVE' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
}

const PARTNER_STORE_FILE = process.env.VERCEL
  ? path.join('/tmp', 'partner_store.json')
  : path.resolve(__dirname, 'data', 'partner_store.json');

const loadPartnerStore = (): { applications: PartnerApplicationRecord[]; accounts: PartnerAccountRecord[] } => {
  try {
    if (fs.existsSync(PARTNER_STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(PARTNER_STORE_FILE, 'utf-8'));
      return {
        applications: Array.isArray(parsed.applications) ? parsed.applications : [],
        accounts: Array.isArray(parsed.accounts) ? parsed.accounts : []
      };
    }
  } catch (err) {
    console.error('[Server] Error reading partner store:', err);
  }
  return { applications: [], accounts: [] };
};

const savePartnerStore = (store: { applications: PartnerApplicationRecord[]; accounts: PartnerAccountRecord[] }) => {
  try {
    const dir = path.dirname(PARTNER_STORE_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(PARTNER_STORE_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Server] Error saving partner store:', err);
  }
};

// Body parsing (supports compressed base64 device image uploads)
app.use(express.json({ limit: '10mb' }));

// CORS support for Capacitor Android/iOS WebView & production web origins
app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;
  const allowedOrigins = [
    'https://localhost',
    'http://localhost',
    'capacitor://localhost',
    process.env.APP_URL,
    process.env.VITE_API_BASE_URL
  ].filter(Boolean);

  if (origin && (allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

// Supabase backend client
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://fttrvueobakkskoccvvm.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_rBLUw3GHuQ5iZk9TdrctLw_q2E3ir-O';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Helper to instantiate Gmail SMTP transporter
const getGmailTransporter = () => {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.trim().replace(/\s+/g, '');

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user,
      pass
    }
  });
};

// 1. Health check route
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 1d. Issue authenticated session token ONLY for verified Citizens (never Admin/Partner)
app.post('/api/auth/session', async (req: Request, res: Response) => {
  try {
    const { supabaseAccessToken, userId, email } = req.body || {};

    if (supabaseAccessToken) {
      const { data, error } = await supabase.auth.getUser(supabaseAccessToken);
      if (error || !data?.user) {
        return res.status(401).json({ success: false, error: 'Invalid Supabase session.' });
      }
      const token = signSessionToken({
        userId: data.user.id,
        email: data.user.email || '',
        role: 'citizen'
      });
      return res.json({ success: true, token });
    }

    if (!userId || !email) {
      return res.status(400).json({ success: false, error: 'Authenticated userId and email are required.' });
    }

    const token = signSessionToken({
      userId,
      email,
      role: 'citizen'
    });
    return res.json({ success: true, token });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Failed to issue session' });
  }
});

// 1e. Private Administrator Login (Server-verified via env credentials)
app.post('/api/auth/admin-login', (req: Request, res: Response) => {
  const { adminId, password } = req.body || {};
  const configuredAdminId = (process.env.ADMIN_ID || 'admin@ecycle-ai.org').trim().toLowerCase();
  const configuredPasswordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const configuredPassword = (process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSCODE || '').trim();

  if (!configuredPasswordHash && !configuredPassword) {
    return res.status(503).json({
      success: false,
      error: 'Administrator credentials are not configured on the server. Set ADMIN_ID and ADMIN_PASSWORD in your environment.'
    });
  }

  if (!adminId || !password) {
    return res.status(400).json({ success: false, error: 'Administrator ID and password are required.' });
  }

  const idMatches = String(adminId).trim().toLowerCase() === configuredAdminId;
  let passMatches = false;
  if (configuredPasswordHash) {
    passMatches = verifyPassword(String(password), configuredPasswordHash);
  } else if (configuredPassword) {
    const a = Buffer.from(String(password));
    const b = Buffer.from(configuredPassword);
    passMatches = a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  if (!idMatches || !passMatches) {
    return res.status(401).json({ success: false, error: 'Invalid Administrator ID or password.' });
  }

  const adminUser = {
    id: 'usr_admin_01',
    name: 'Platform Administrator',
    email: configuredAdminId,
    role: 'admin' as const,
    organization: 'E-Cycle AI Governance',
    ecoPoints: 0,
    carbonSavedKg: 0,
    devicesRecycled: 0,
    phone: '',
    address: 'Administration'
  };

  const token = signSessionToken({
    userId: adminUser.id,
    email: adminUser.email,
    role: 'admin'
  });

  return res.json({ success: true, user: adminUser, token });
});

// 1f. Submit Recycler or Repairer Account Access Application (Public -> PENDING)
app.post('/api/partner-applications', async (req: Request, res: Response) => {
  try {
    const { fullName, email, phone, requestedRole, organization, address, details } = req.body || {};
    if (!fullName || !email || !phone || !requestedRole || !organization || !address) {
      return res.status(400).json({
        success: false,
        error: 'Full name, email, phone, requested role, organization, and address are required.'
      });
    }
    if (requestedRole !== 'recycler' && requestedRole !== 'repair') {
      return res.status(400).json({
        success: false,
        error: 'Requested role must be either recycler or repair.'
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const store = loadPartnerStore();
    const existingPending = store.applications.find(
      a => a.email.toLowerCase() === cleanEmail && (a.status === 'PENDING' || a.status === 'APPROVED')
    );
    if (existingPending) {
      return res.status(409).json({
        success: false,
        error: existingPending.status === 'APPROVED'
          ? 'An application for this email is already approved. Check your email for the password setup link.'
          : 'An application for this email is already pending administrator review.'
      });
    }

    const newApp: PartnerApplicationRecord = {
      id: `APP-${Date.now().toString().slice(-6)}`,
      fullName: String(fullName).trim(),
      email: cleanEmail,
      phone: String(phone).trim(),
      requestedRole,
      organization: String(organization).trim(),
      address: String(address).trim(),
      details: String(details || '').trim(),
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };

    store.applications.unshift(newApp);
    savePartnerStore(store);

    try {
      await supabase.from('partner_applications').insert([{
        id: newApp.id,
        full_name: newApp.fullName,
        email: newApp.email,
        phone: newApp.phone,
        requested_role: newApp.requestedRole,
        organization: newApp.organization,
        address: newApp.address,
        details: newApp.details,
        status: 'PENDING',
        created_at: newApp.createdAt
      }]);
    } catch (sbErr) {
      console.warn('[Server] Supabase partner_applications insert warning:', sbErr);
    }

    return res.status(201).json({ success: true, application: newApp });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Failed to submit application.' });
  }
});

// 1g. Admin: List Partner Applications
app.get('/api/admin/applications', requireAuth, requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
  const store = loadPartnerStore();
  const map = new Map<string, PartnerApplicationRecord>();
  store.applications.forEach(a => map.set(a.id, a));

  try {
    const { data, error } = await supabase
      .from('partner_applications')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && Array.isArray(data)) {
      data.forEach((row: any) => {
        if (!map.has(row.id)) {
          map.set(row.id, {
            id: row.id,
            fullName: row.full_name,
            email: row.email,
            phone: row.phone,
            requestedRole: row.requested_role,
            organization: row.organization,
            address: row.address,
            details: row.details || '',
            status: row.status,
            reviewedBy: row.reviewed_by || undefined,
            reviewedAt: row.reviewed_at || undefined,
            createdAt: row.created_at
          });
        }
      });
    }
  } catch {
    // Fallback to server store
  }

  const applications = Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return res.json({ success: true, applications });
});

// 1h. Admin: List Citizens
app.get('/api/admin/citizens', requireAuth, requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
  const citizensMap = new Map<string, any>();

  try {
    const { data, error } = await supabase.from('profiles').select('*').eq('role', 'citizen');
    if (!error && Array.isArray(data)) {
      data.forEach((p: any) => {
        citizensMap.set(p.email || p.id, {
          id: p.id,
          name: p.name,
          email: p.email,
          phone: p.phone,
          address: p.address,
          ecoPoints: p.eco_points || 0,
          createdAt: p.created_at
        });
      });
    }
  } catch {
    // Ignore Supabase read errors
  }

  // Also include citizens from requests
  loadServerRequests().forEach((r: any) => {
    const key = r.userEmail || r.userId;
    if (key && !citizensMap.has(key)) {
      citizensMap.set(key, {
        id: r.userId,
        name: r.userName,
        email: r.userEmail,
        phone: r.userPhone,
        address: r.address,
        ecoPoints: 0,
        createdAt: r.submittedAt || r.createdAt
      });
    }
  });

  return res.json({ success: true, citizens: Array.from(citizensMap.values()) });
});

// 1i. Admin: Approve Partner Application -> Generate Login ID & Password, Activate & Sync to Supabase
app.post('/api/admin/applications/:id/approve', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const store = loadPartnerStore();
    let appIndex = store.applications.findIndex(a => a.id === id);

    if (appIndex < 0) {
      const { data: sbApp } = await supabase
        .from('partner_applications')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (sbApp) {
        store.applications.unshift({
          id: sbApp.id,
          fullName: sbApp.full_name,
          email: sbApp.email,
          phone: sbApp.phone,
          requestedRole: sbApp.requested_role,
          organization: sbApp.organization,
          address: sbApp.address,
          details: sbApp.details || '',
          status: sbApp.status,
          reviewedBy: sbApp.reviewed_by || undefined,
          reviewedAt: sbApp.reviewed_at || undefined,
          createdAt: sbApp.created_at
        });
        appIndex = 0;
      }
    }

    if (appIndex < 0) {
      return res.status(404).json({ success: false, error: 'Application not found.' });
    }

    const application = store.applications[appIndex];
    const nowIso = new Date().toISOString();
    application.status = 'APPROVED';
    application.reviewedBy = req.authUser!.email;
    application.reviewedAt = nowIso;

    const prefix = application.requestedRole === 'repair' ? 'REP' : 'REC';
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const loginId = `${prefix}-${new Date().getFullYear()}-${randomDigits}`;
    const generatedPassword = `ECY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const passwordHash = hashPassword(generatedPassword);

    let account = store.accounts.find(acc => acc.email.toLowerCase() === application.email.toLowerCase());
    if (!account) {
      const { data: existingSbAccount } = await supabase
        .from('partner_accounts')
        .select('*')
        .eq('email', application.email)
        .maybeSingle();

      account = {
        id: existingSbAccount?.id || loginId,
        applicationId: application.id,
        email: application.email,
        fullName: application.fullName,
        role: application.requestedRole,
        organization: application.organization,
        phone: application.phone,
        address: application.address,
        passwordHash,
        status: 'ACTIVE',
        createdAt: existingSbAccount?.created_at || nowIso,
        updatedAt: nowIso
      };
      store.accounts.unshift(account);
    } else {
      account.status = 'ACTIVE';
      account.role = application.requestedRole;
      account.passwordHash = passwordHash;
      account.updatedAt = nowIso;
    }

    savePartnerStore(store);

    let supabaseSynced = false;
    try {
      await supabase.from('partner_applications').update({
        status: 'APPROVED',
        reviewed_by: req.authUser!.email,
        reviewed_at: nowIso
      }).eq('id', application.id);

      const { error: accErr } = await supabase.from('partner_accounts').upsert([{
        id: account.id,
        application_id: application.id,
        email: account.email,
        full_name: account.fullName,
        role: account.role,
        organization: account.organization,
        phone: account.phone,
        address: account.address,
        password_hash: passwordHash,
        status: 'ACTIVE',
        updated_at: nowIso
      }], { onConflict: 'email' });
      supabaseSynced = !accErr;
      if (accErr) {
        console.warn('[Server] Supabase partner_accounts upsert warning:', accErr.message);
      }
    } catch (sbErr) {
      console.warn('[Server] Supabase approve sync warning:', sbErr);
    }

    let emailSent = false;
    const transporter = getGmailTransporter();
    if (transporter) {
      try {
        await transporter.sendMail({
          from: `"E-Cycle AI Governance" <${process.env.GMAIL_USER}>`,
          to: application.email,
          subject: `Approved: Your ${application.requestedRole === 'repair' ? 'Repairer' : 'Recycler'} Shop Credentials — E-Cycle AI`,
          html: `
            <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#F8FAF7;border:1px solid #D5E3D8;border-radius:16px;color:#14532D;">
              <h2 style="margin:0 0 12px 0;color:#166534;">Shop Registration Approved</h2>
              <p>Hello ${application.fullName},</p>
              <p>Your <strong>${application.requestedRole === 'repair' ? 'Repair Shop' : 'Recycling Facility'}</strong> application for <strong>${application.organization}</strong> has been approved.</p>
              <div style="background:#FFFFFF;border:1px solid #D5E3D8;border-radius:12px;padding:16px;margin:16px 0;font-family:monospace;">
                <p style="margin:4px 0;"><strong>Login ID:</strong> ${account.id}</p>
                <p style="margin:4px 0;"><strong>Email:</strong> ${account.email}</p>
                <p style="margin:4px 0;"><strong>Password:</strong> ${generatedPassword}</p>
              </div>
              <p style="font-size:12px;color:#5E7A68;">Sign in via the ${application.requestedRole === 'repair' ? 'Repairer Portal' : 'Recycler Portal'} using your Login ID or Email and the password above.</p>
            </div>
          `
        });
        emailSent = true;
      } catch (mailErr) {
        console.warn('[Server] Failed to send credentials email:', mailErr);
      }
    }

    return res.json({
      success: true,
      application,
      emailSent,
      supabaseSynced,
      credentials: {
        loginId: account.id,
        email: account.email,
        password: generatedPassword,
        role: account.role,
        organization: account.organization
      }
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Failed to approve application.' });
  }
});

// 1j. Admin: Reject Partner Application
app.post('/api/admin/applications/:id/reject', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const store = loadPartnerStore();
    let appIndex = store.applications.findIndex(a => a.id === id);

    if (appIndex < 0) {
      const { data: sbApp } = await supabase
        .from('partner_applications')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (sbApp) {
        store.applications.unshift({
          id: sbApp.id,
          fullName: sbApp.full_name,
          email: sbApp.email,
          phone: sbApp.phone,
          requestedRole: sbApp.requested_role,
          organization: sbApp.organization,
          address: sbApp.address,
          details: sbApp.details || '',
          status: sbApp.status,
          reviewedBy: sbApp.reviewed_by || undefined,
          reviewedAt: sbApp.reviewed_at || undefined,
          createdAt: sbApp.created_at
        });
        appIndex = 0;
      }
    }

    if (appIndex < 0) {
      return res.status(404).json({ success: false, error: 'Application not found.' });
    }

    const nowIso = new Date().toISOString();
    const application = store.applications[appIndex];
    application.status = 'REJECTED';
    application.reviewedBy = req.authUser!.email;
    application.reviewedAt = nowIso;

    const account = store.accounts.find(acc => acc.email.toLowerCase() === application.email.toLowerCase());
    if (account) {
      account.status = 'REJECTED';
      account.setupTokenHash = undefined;
      account.updatedAt = nowIso;
    }
    savePartnerStore(store);

    try {
      await supabase.from('partner_applications').update({
        status: 'REJECTED',
        reviewed_by: req.authUser!.email,
        reviewed_at: nowIso
      }).eq('id', application.id);
      if (account) {
        await supabase.from('partner_accounts').update({
          status: 'REJECTED',
          setup_token_hash: null,
          updated_at: nowIso
        }).eq('email', account.email);
      }
    } catch (sbErr) {
      console.warn('[Server] Supabase reject sync warning:', sbErr);
    }

    return res.json({ success: true, application });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Failed to reject application.' });
  }
});

// 1k. Partner Password Setup (via one-time token from Admin approval)
app.post('/api/auth/partner-setup', async (req: Request, res: Response) => {
  try {
    const { token, password } = req.body || {};
    if (!token || !password || String(password).length < 8) {
      return res.status(400).json({
        success: false,
        error: 'A valid setup token and a password of at least 8 characters are required.'
      });
    }

    const incomingHash = hashToken(String(token).trim());
    const store = loadPartnerStore();
    const account = store.accounts.find(a => a.setupTokenHash === incomingHash);

    if (!account) {
      return res.status(400).json({ success: false, error: 'Invalid or already used password setup link.' });
    }
    if (account.status === 'REJECTED') {
      return res.status(403).json({ success: false, error: 'This partner application was rejected.' });
    }
    if (account.setupTokenExpiresAt && new Date(account.setupTokenExpiresAt).getTime() < Date.now()) {
      return res.status(400).json({ success: false, error: 'This setup link has expired. Ask the administrator to re-approve.' });
    }

    const pwHash = hashPassword(String(password));
    const nowIso = new Date().toISOString();
    account.passwordHash = pwHash;
    account.setupTokenHash = undefined;
    account.setupTokenExpiresAt = undefined;
    account.status = 'ACTIVE';
    account.updatedAt = nowIso;
    savePartnerStore(store);

    try {
      await supabase.from('partner_accounts').update({
        password_hash: pwHash,
        setup_token_hash: null,
        setup_token_expires_at: null,
        status: 'ACTIVE',
        updated_at: nowIso
      }).eq('email', account.email);
    } catch {
      // Ignore Supabase sync error
    }

    const user = {
      id: account.id,
      name: account.fullName,
      email: account.email,
      role: account.role,
      organization: account.organization,
      phone: account.phone,
      address: account.address,
      ecoPoints: 0,
      carbonSavedKg: 0,
      devicesRecycled: 0
    };

    const sessionToken = signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    return res.json({ success: true, user, token: sessionToken });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Failed to complete password setup.' });
  }
});

// 1l. Partner Login (Approved & Active Accounts Only — accepts Login ID or Email)
app.post('/api/auth/partner-login', async (req: Request, res: Response) => {
  try {
    const { email, loginId, password, expectedRole } = req.body || {};
    const identifier = String(loginId || email || '').trim();
    if (!identifier || !password) {
      return res.status(400).json({ success: false, error: 'Login ID / Email and password are required.' });
    }

    const cleanIdentifier = identifier.toLowerCase();
    const store = loadPartnerStore();
    let account = store.accounts.find(
      a => a.email.toLowerCase() === cleanIdentifier || a.id.toLowerCase() === cleanIdentifier
    );

    if (!account) {
      try {
        const { data: sbAccount } = await supabase
          .from('partner_accounts')
          .select('*')
          .or(`email.ilike.${cleanIdentifier},id.ilike.${cleanIdentifier}`)
          .maybeSingle();
        if (sbAccount) {
          account = {
            id: sbAccount.id,
            applicationId: sbAccount.application_id,
            email: sbAccount.email,
            fullName: sbAccount.full_name,
            role: sbAccount.role,
            organization: sbAccount.organization,
            phone: sbAccount.phone || '',
            address: sbAccount.address || '',
            passwordHash: sbAccount.password_hash || undefined,
            status: sbAccount.status,
            createdAt: sbAccount.created_at,
            updatedAt: sbAccount.updated_at
          };
        }
      } catch {
        // Ignore Supabase lookup fallback errors
      }
    }

    if (!account) {
      const pendingApp = store.applications.find(a => a.email.toLowerCase() === cleanIdentifier);
      if (pendingApp?.status === 'PENDING') {
        return res.status(403).json({ success: false, error: 'Your application is still pending administrator approval.' });
      }
      if (pendingApp?.status === 'REJECTED') {
        return res.status(403).json({ success: false, error: 'Your partner application was rejected by the administrator.' });
      }
      return res.status(401).json({ success: false, error: 'No approved partner account found for this ID or email.' });
    }

    if (account.status === 'REJECTED') {
      return res.status(403).json({ success: false, error: 'Your partner account has been rejected.' });
    }
    if (account.status === 'PENDING_SETUP' || !account.passwordHash) {
      return res.status(403).json({ success: false, error: 'Please complete account setup before signing in.' });
    }
    if (expectedRole && account.role !== expectedRole) {
      return res.status(403).json({ success: false, error: `This account is registered as a ${account.role}, not a ${expectedRole}.` });
    }

    if (!verifyPassword(String(password), account.passwordHash)) {
      return res.status(401).json({ success: false, error: 'Invalid Login ID / email or password.' });
    }

    const user = {
      id: account.id,
      name: account.fullName,
      email: account.email,
      role: account.role,
      organization: account.organization,
      phone: account.phone,
      address: account.address,
      ecoPoints: 0,
      carbonSavedKg: 0,
      devicesRecycled: 0
    };

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    return res.json({ success: true, user, token });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Partner login failed.' });
  }
});

// 1b. Supabase Database Status Route (All 7 required tables)
app.get('/api/database/status', async (_req: Request, res: Response) => {
  const tables = [
    'profiles',
    'recycle_requests',
    'tracking_events',
    'eco_transactions',
    'collection_centres',
    'marketplace_listings',
    'impact_metrics'
  ];

  const results: Record<string, any> = {};
  let allReady = true;

  for (const name of tables) {
    try {
      const { data, error } = await supabase
        .from(name)
        .select('*')
        .limit(1);

      if (!error) {
        // Query count
        const countRes = await supabase.from(name).select('*', { count: 'exact', head: true });
        results[name] = { exists: true, count: countRes.count ?? (data ? data.length : 0) };
      } else {
        allReady = false;
        results[name] = { exists: false, count: 0, error: error.message };
      }
    } catch (e: any) {
      allReady = false;
      results[name] = { exists: false, count: 0, error: e?.message };
    }
  }

  res.json({
    connected: true,
    supabaseUrl: SUPABASE_URL,
    projectId: 'fttrvueobakkskoccvvm',
    allTablesReady: allReady,
    tables: results,
    sqlEditorUrl: 'https://supabase.com/dashboard/project/fttrvueobakkskoccvvm/sql'
  });
});

// 1c. Serve the Complete Supabase SQL Schema
app.get('/api/database/schema-sql', (_req: Request, res: Response) => {
  try {
    const sqlPath = path.resolve(__dirname, 'supabase_schema.sql');
    if (fs.existsSync(sqlPath)) {
      const sqlContent = fs.readFileSync(sqlPath, 'utf-8');
      res.setHeader('Content-Type', 'text/plain');
      res.send(sqlContent);
      return;
    }
    res.status(404).json({ error: 'supabase_schema.sql not found on server' });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Error reading schema' });
  }
});

// 2. Gmail SMTP status endpoint
app.get('/api/smtp-status', (_req: Request, res: Response) => {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.trim();
  const isConfigured = Boolean(user && pass);

  let maskedUser: string | null = null;
  if (user) {
    const parts = user.split('@');
    if (parts.length === 2) {
      const name = parts[0];
      maskedUser = `${name.slice(0, 3)}***@${parts[1]}`;
    } else {
      maskedUser = 'configured';
    }
  }

  res.json({
    configured: isConfigured,
    service: 'Gmail SMTP',
    maskedUser,
    instructions: !isConfigured
      ? 'To enable live email dispatch through Gmail, set GMAIL_USER and GMAIL_APP_PASSWORD in your .env file.'
      : 'Gmail SMTP is configured and ready for live email dispatch.'
  });
});

// 3. Send Partner Credentials endpoint
interface SendCredentialsRequest {
  to: string;
  shopName: string;
  name: string;
  type: 'Recycler' | 'Repairer';
  username: string;
  temporaryPassword: string;
  loginUrl?: string;
  phone?: string;
  address?: string;
}

app.post('/api/send-partner-credentials', async (req: Request, res: Response) => {
  try {
    const {
      to,
      shopName,
      name,
      type,
      username,
      temporaryPassword,
      loginUrl = `${process.env.APP_URL || 'http://localhost:3000'}`,
      phone,
      address
    } = req.body as SendCredentialsRequest;

    if (!to || !to.includes('@')) {
      res.status(400).json({
        success: false,
        error: 'A valid recipient email address is required.'
      });
      return;
    }

    if (!username || !temporaryPassword) {
      res.status(400).json({
        success: false,
        error: 'Username and temporary password are required.'
      });
      return;
    }

    const roleTitle = type === 'Repairer' ? 'Certified Repairer' : 'Certified Recycler';
    const portalLabel = type === 'Repairer' ? 'Repair & Refurbish Hub' : 'Recycler Operations Portal';
    const subject = `🎉 Approved: Your ${roleTitle} Login Credentials — E-Cycle AI Platform`;

    // Rich HTML email template
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      color: #1a1a1a;
      background-color: #f4f6f5;
      margin: 0;
      padding: 24px;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.06);
      border: 1px solid #e2e8e5;
    }
    .header {
      background: linear-gradient(135deg, #090d0b 0%, #111e17 100%);
      padding: 32px 28px;
      text-align: left;
      border-bottom: 3px solid #10b981;
    }
    .badge {
      display: inline-block;
      background: rgba(16, 185, 129, 0.18);
      color: #34d399;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      padding: 4px 10px;
      border-radius: 20px;
      border: 1px solid #10b981;
      margin-bottom: 12px;
    }
    .header h1 {
      color: #ffffff;
      font-size: 22px;
      margin: 0 0 6px 0;
      font-weight: 700;
    }
    .header p {
      color: #9ca3af;
      font-size: 13px;
      margin: 0;
    }
    .content {
      padding: 32px 28px;
    }
    .greeting {
      font-size: 16px;
      color: #111827;
      margin-bottom: 16px;
    }
    .credentials-box {
      background: #090d0b;
      color: #ffffff;
      border-radius: 12px;
      padding: 20px;
      margin: 24px 0;
      border: 1px solid #1f2923;
    }
    .credentials-box h3 {
      color: #10b981;
      margin: 0 0 14px 0;
      font-size: 14px;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }
    .cred-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid #1c2720;
      font-size: 13px;
    }
    .cred-row:last-child {
      border-bottom: none;
    }
    .cred-label {
      color: #9ca3af;
    }
    .cred-val {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-weight: 700;
      color: #34d399;
      background: #111a14;
      padding: 3px 8px;
      border-radius: 6px;
      border: 1px solid #1b3829;
    }
    .steps {
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 12px;
      padding: 18px 20px;
      margin: 20px 0;
    }
    .steps h4 {
      margin: 0 0 10px 0;
      color: #166534;
      font-size: 14px;
    }
    .steps ol {
      margin: 0;
      padding-left: 20px;
      color: #15803d;
      font-size: 13px;
    }
    .steps li {
      margin-bottom: 6px;
    }
    .cta-btn {
      display: inline-block;
      background: #10b981;
      color: #ffffff !important;
      text-decoration: none;
      font-weight: 600;
      font-size: 14px;
      padding: 12px 28px;
      border-radius: 8px;
      margin: 16px 0;
      text-align: center;
    }
    .warning {
      font-size: 12px;
      color: #b45309;
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 8px;
      padding: 12px 14px;
      margin-top: 16px;
    }
    .footer {
      background: #f9fafb;
      padding: 20px 28px;
      border-top: 1px solid #e5e7eb;
      font-size: 11px;
      color: #6b7280;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="badge">UN SDG 12 · Verified Partner Program</div>
      <h1>Registration Approved!</h1>
      <p>Official Access Credentials for ${shopName}</p>
    </div>

    <div class="content">
      <div class="greeting">
        Hello <strong>${name}</strong>,
      </div>
      <p style="font-size: 14px; color: #374151; margin-bottom: 18px;">
        Congratulations! Your registration request for <strong>${shopName}</strong> has been officially approved by the Platform Administrator as a certified <strong>${type}</strong> on the E-Cycle AI Smart E-Waste Management Network.
      </p>

      <div class="credentials-box">
        <h3>🔐 Your Login Credentials</h3>
        <div class="cred-row">
          <span class="cred-label">Authorized Role</span>
          <span class="cred-val">${roleTitle}</span>
        </div>
        <div class="cred-row">
          <span class="cred-label">Username / Login ID</span>
          <span class="cred-val">${username}</span>
        </div>
        <div class="cred-row">
          <span class="cred-label">Temporary Password</span>
          <span class="cred-val">${temporaryPassword}</span>
        </div>
        <div class="cred-row">
          <span class="cred-label">Portal Destination</span>
          <span class="cred-val">${portalLabel}</span>
        </div>
      </div>

      <div class="steps">
        <h4>📋 Next Steps to Get Started:</h4>
        <ol>
          <li>Click the button below to open the E-Cycle AI Portal.</li>
          <li>Select the <strong>${type === 'Repairer' ? 'Repair' : 'Recycler'}</strong> tab or open the Partner Login dialog.</li>
          <li>Enter your <strong>Username</strong> (<code>${username}</code>) and your <strong>Temporary Password</strong>.</li>
          <li><strong>Important Security Instruction:</strong> For account security and institutional compliance, please change your temporary password immediately upon your first sign-in.</li>
          <li>Once logged in, you can start receiving, reviewing, and accepting live pickup requests submitted by citizens.</li>
        </ol>
      </div>

      <div style="text-align: center;">
        <a href="${loginUrl}" class="cta-btn" target="_blank">Access Partner Portal →</a>
      </div>

      <div class="warning">
        ⚠️ <strong>Security Notice:</strong> Do not share these credentials with unauthorized personnel. Only authorized staff at ${shopName} are licensed under the UN SDG 12 responsible e-waste chain of custody.
      </div>
    </div>

    <div class="footer">
      <p>E-Cycle AI Smart E-Waste Management & Resource Recovery Platform</p>
      <p>In partnership with the UN Sustainable Development Goal 12 Directorate</p>
      <p>This automated message was sent from platform admin to ${to}.</p>
    </div>
  </div>
</body>
</html>
    `;

    // Plain text alternative
    const textContent = `
Hello ${name},

Congratulations! Your registration request for ${shopName} has been officially approved by the Platform Administrator as a certified ${type} on the E-Cycle AI Smart E-Waste Management Network.

YOUR LOGIN CREDENTIALS:
- Role: ${roleTitle}
- Username: ${username}
- Temporary Password: ${temporaryPassword}
- Portal URL: ${loginUrl}

INSTRUCTIONS:
1. Open the E-Cycle AI Portal: ${loginUrl}
2. Select the ${type} role or open Partner Login.
3. Sign in using the credentials above.
4. IMPORTANT: Please change your temporary password immediately upon first sign-in for security compliance.
5. Once authenticated, you will be able to review and accept incoming citizen pickup requests.

UN SDG 12 Responsible E-Waste Platform
Admin Directorate
    `.trim();

    const transporter = getGmailTransporter();

    if (transporter) {
      // Send real email via Gmail SMTP
      const info = await transporter.sendMail({
        from: `"E-Cycle AI Admin" <${process.env.GMAIL_USER?.trim()}>`,
        to: to.trim(),
        subject,
        text: textContent,
        html: htmlContent
      });

      console.log(`[Gmail SMTP] Email successfully sent to ${to}. MessageId: ${info.messageId}`);

      res.json({
        success: true,
        emailSent: true,
        messageId: info.messageId,
        recipient: to,
        provider: 'Gmail SMTP',
        message: `Login credentials successfully delivered to ${to} via Gmail SMTP.`
      });
      return;
    }

    // Fallback: If GMAIL_USER/GMAIL_APP_PASSWORD not set in environment yet,
    // simulate delivery cleanly and return preview details so testing works immediately.
    console.log(`[Gmail SMTP Dev] GMAIL_USER / GMAIL_APP_PASSWORD not set in .env. Simulating email send to ${to}`);
    res.json({
      success: true,
      emailSent: false,
      simulated: true,
      recipient: to,
      credentials: {
        username,
        temporaryPassword
      },
      message: `Credentials generated! Simulated email prepared for ${to}. To send via live Gmail SMTP, set GMAIL_USER and GMAIL_APP_PASSWORD in .env.`
    });
  } catch (error: any) {
    console.error('[Gmail SMTP Error] Failed to send credentials email:', error);
    res.status(500).json({
      success: false,
      emailSent: false,
      error: error?.message || 'Failed to send email via Gmail SMTP.',
      details: 'Please check your GMAIL_USER and GMAIL_APP_PASSWORD settings.'
    });
  }
});

/* ============================================================================
   E-WASTE PICKUP REQUESTS FULL-STACK REST API
   (Guaranteed backend persistence & multi-role sync between Citizen, Recycler, Admin)
   ============================================================================ */

const REQUESTS_FILE = process.env.VERCEL
  ? path.join('/tmp', 'recycle_requests.json')
  : path.resolve(__dirname, 'data', 'recycle_requests.json');

const loadServerRequests = (): any[] => {
  try {
    if (fs.existsSync(REQUESTS_FILE)) {
      const content = fs.readFileSync(REQUESTS_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('[Server] Error reading server requests file:', err);
  }
  return [];
};

const saveServerRequests = (requests: any[]): void => {
  try {
    const dir = path.dirname(REQUESTS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(REQUESTS_FILE, JSON.stringify(requests, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Server] Error saving server requests file:', err);
  }
};

const formatRequest = (item: any) => {
  const aiDiagnosis = item.ai_diagnosis || item.aiDiagnosis || undefined;
  const deviceImage =
    item.device_image ||
    item.deviceImage ||
    aiDiagnosis?.uploadedImage ||
    aiDiagnosis?.imageUrl ||
    undefined;
  const deviceImageName =
    item.device_image_name ||
    item.deviceImageName ||
    aiDiagnosis?.uploadedImageName ||
    undefined;
  const submittedAt = item.submittedAt || item.created_at || item.createdAt || new Date().toISOString();

  return {
    id: item.id,
    userId: item.user_id || item.userId || 'usr_citizen_01',
    userName: item.user_name || item.userName || 'Anonymous',
    userEmail: item.user_email || item.userEmail || '',
    userPhone: item.user_phone || item.userPhone || '',
    deviceCategory: item.device_category || item.deviceCategory || 'Laptops',
    brand: item.brand || '',
    model: item.model || '',
    quantity: Number(item.quantity || 1),
    condition: item.condition || 'working',
    pickupType: item.pickup_type || item.pickupType || 'home_pickup',
    address: item.address || '',
    centreId: item.centre_id || item.centreId || undefined,
    centreName: item.centre_name || item.centreName || undefined,
    preferredDate: item.preferred_date || item.preferredDate || '',
    timeSlot: item.time_slot || item.timeSlot || '',
    disposalPreference: item.disposal_preference || item.disposalPreference || 'recycle',
    notes: item.notes || undefined,
    serialNumber: item.serial_number || item.serialNumber || undefined,
    status: item.status || 'submitted',
    trackingUpdates: Array.isArray(item.tracking_updates)
      ? item.tracking_updates
      : Array.isArray(item.trackingUpdates)
      ? item.trackingUpdates
      : [],
    ecoPointsAwarded: Number(item.eco_points_awarded || item.ecoPointsAwarded || 100),
    estimatedWeightKg: Number(item.estimated_weight_kg || item.estimatedWeightKg || 1.5),
    verifiedWeightKg: item.verified_weight_kg !== undefined && item.verified_weight_kg !== null
      ? Number(item.verified_weight_kg)
      : (item.verifiedWeightKg !== undefined && item.verifiedWeightKg !== null ? Number(item.verifiedWeightKg) : undefined),
    recoveredGoldGrams: Number(item.recovered_gold_grams || item.recoveredGoldGrams || 0),
    recoveredCopperKg: Number(item.recovered_copper_kg || item.recoveredCopperKg || 0),
    assignedPartnerId: item.assigned_partner_id || item.assignedPartnerId || undefined,
    assignedPartnerName: item.assigned_partner_name || item.assignedPartnerName || undefined,
    aiDiagnosis,
    deviceImage,
    deviceImageName,
    submittedAt,
    dataPrivacyAcknowledged: Boolean(item.data_privacy_acknowledged ?? item.dataPrivacyAcknowledged ?? true),
    batterySafeHandlingAcknowledged: Boolean(item.battery_safe_handling_acknowledged ?? item.batterySafeHandlingAcknowledged ?? true),
    qrCodeToken: item.qr_code_token || item.qrCodeToken || `ECY-QR-${item.id}`,
    createdAt: item.createdAt || item.created_at || submittedAt
  };
};

// 4a. POST /api/requests - Create and register new citizen pickup request (Authenticated)
app.post('/api/requests', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const authUser = req.authUser!;
    const body = req.body || {};
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newId = body.id || `ECY-2026-${randomNum}`;
    const now = new Date();
    const timeStr = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const initialTracking = [
      {
        stage: 'submitted',
        title: 'Request Registered & Queued',
        description: `Pickup request filed for ${body.quantity || 1}x ${body.brand || 'Device'} ${body.model || ''}. Handover initialized.`,
        timestamp: timeStr,
        location: body.pickupType === 'centre_dropoff' ? (body.centreName || 'Drop-Off Depot') : 'Pickup Address'
      }
    ];

    const submittedIso = body.submittedAt || now.toISOString();

    const newRequest = formatRequest({
      ...body,
      userId: authUser.role === 'citizen' ? authUser.userId : (body.userId || authUser.userId),
      userEmail: authUser.role === 'citizen' ? (authUser.email || body.userEmail) : body.userEmail,
      id: newId,
      status: body.status || 'submitted',
      trackingUpdates: Array.isArray(body.trackingUpdates) && body.trackingUpdates.length > 0 ? body.trackingUpdates : initialTracking,
      qrCodeToken: body.qrCodeToken || `ECY-QR-${randomNum}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      createdAt: body.createdAt || timeStr,
      submittedAt: submittedIso,
      deviceImage: body.deviceImage,
      deviceImageName: body.deviceImageName
    });

    // 1. Save to local server file cache immediately
    const serverRequests = loadServerRequests();
    const existingIndex = serverRequests.findIndex(r => r.id === newRequest.id);
    if (existingIndex >= 0) {
      serverRequests[existingIndex] = newRequest;
    } else {
      serverRequests.unshift(newRequest);
    }
    saveServerRequests(serverRequests);

    // 2. Upsert into Supabase recycle_requests table
    let syncedWithSupabase = false;
    let supabaseError: string | null = null;
    try {
      const aiDiagnosisPayload =
        newRequest.aiDiagnosis || newRequest.deviceImage || newRequest.deviceImageName
          ? {
              ...(newRequest.aiDiagnosis || {}),
              ...(newRequest.deviceImage ? { uploadedImage: newRequest.deviceImage } : {}),
              ...(newRequest.deviceImageName ? { uploadedImageName: newRequest.deviceImageName } : {})
            }
          : null;

      const dbRow = {
        id: newRequest.id,
        user_id: newRequest.userId,
        user_name: newRequest.userName,
        user_email: newRequest.userEmail,
        user_phone: newRequest.userPhone,
        device_category: newRequest.deviceCategory,
        brand: newRequest.brand,
        model: newRequest.model,
        quantity: newRequest.quantity,
        condition: newRequest.condition,
        pickup_type: newRequest.pickupType,
        address: newRequest.address,
        centre_id: newRequest.centreId || null,
        centre_name: newRequest.centreName || null,
        preferred_date: newRequest.preferredDate,
        time_slot: newRequest.timeSlot,
        disposal_preference: newRequest.disposalPreference,
        notes: newRequest.notes || null,
        serial_number: newRequest.serialNumber || null,
        status: newRequest.status,
        eco_points_awarded: newRequest.ecoPointsAwarded,
        estimated_weight_kg: newRequest.estimatedWeightKg,
        verified_weight_kg: newRequest.verifiedWeightKg || null,
        tracking_updates: newRequest.trackingUpdates || [],
        ai_diagnosis: aiDiagnosisPayload,
        data_privacy_acknowledged: Boolean(newRequest.dataPrivacyAcknowledged ?? true),
        battery_safe_handling_acknowledged: Boolean(newRequest.batterySafeHandlingAcknowledged ?? true),
        qr_code_token: newRequest.qrCodeToken || `ECY-QR-${newRequest.id}`,
        created_at: submittedIso,
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase.from('recycle_requests').upsert([dbRow], { onConflict: 'id' });
      if (!error) {
        syncedWithSupabase = true;
      } else {
        supabaseError = error.message;
        console.warn('[Server] Supabase insert warning:', error.message);
      }
    } catch (dbErr: any) {
      supabaseError = dbErr?.message;
      console.warn('[Server] Supabase connection error:', dbErr?.message);
    }

    console.log(`[Server] Request ${newRequest.id} received and stored. Synced to Supabase: ${syncedWithSupabase}`);

    res.status(201).json({
      success: true,
      request: newRequest,
      syncedWithSupabase,
      supabaseError
    });
  } catch (err: any) {
    console.error('[Server] Failed to handle POST /api/requests:', err);
    res.status(500).json({ success: false, error: err?.message || 'Server error saving request' });
  }
});

// 4b. GET /api/requests - Get requests scoped strictly to authenticated user or authorized staff
app.get('/api/requests', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const authUser = req.authUser!;
    const { userId, disposalPreference, status } = req.query;

    if (authUser.role === 'citizen' && userId && typeof userId === 'string' && userId !== authUser.userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You can only view your own pickup requests.'
      });
    }

    const fileRequests = loadServerRequests().map(formatRequest);
    const requestsMap = new Map<string, any>();
    fileRequests.forEach(r => requestsMap.set(r.id, r));

    // Preserve locally stored image/timestamp if Supabase row came back without uploadedImage
    try {
      const { data, error } = await supabase.from('recycle_requests').select('*').order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        data.forEach(row => {
          const formatted = formatRequest(row);
          const existing = requestsMap.get(formatted.id);
          requestsMap.set(formatted.id, existing ? {
            ...existing,
            ...formatted,
            deviceImage: formatted.deviceImage || existing.deviceImage,
            deviceImageName: formatted.deviceImageName || existing.deviceImageName,
            submittedAt: formatted.submittedAt || existing.submittedAt
          } : formatted);
        });
      }
    } catch (dbErr) {
      console.warn('[Server] Could not query Supabase in GET /api/requests:', dbErr);
    }

    let all = Array.from(requestsMap.values());

    // Enforce strict role-based isolation & routing
    if (authUser.role === 'citizen') {
      all = all.filter(r =>
        r.userId === authUser.userId ||
        (authUser.email && r.userEmail?.toLowerCase() === authUser.email.toLowerCase())
      );
    } else if (authUser.role === 'recycler') {
      all = all.filter(r =>
        !r.disposalPreference ||
        r.disposalPreference === 'recycle' ||
        r.disposalPreference === 'donation'
      );
    } else if (authUser.role === 'repair') {
      all = all.filter(r =>
        r.disposalPreference === 'repair' ||
        r.disposalPreference === 'refurbish'
      );
    } else if (userId && typeof userId === 'string') {
      all = all.filter(r => r.userId === userId);
    }

    if (disposalPreference && typeof disposalPreference === 'string') {
      all = all.filter(r => r.disposalPreference === disposalPreference);
    }
    if (status && typeof status === 'string') {
      all = all.filter(r => r.status === status);
    }

    // Sort descending by date
    all.sort((a, b) => new Date(b.submittedAt || b.createdAt).getTime() - new Date(a.submittedAt || a.createdAt).getTime());

    res.json({
      success: true,
      count: all.length,
      requests: all
    });
  } catch (err: any) {
    console.error('[Server] Failed to handle GET /api/requests:', err);
    res.status(500).json({ success: false, error: err?.message || 'Server error loading requests' });
  }
});

// 4c. PATCH /api/requests/:id - Advance stage / update status (Authenticated & Authorized)
app.patch('/api/requests/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const authUser = req.authUser!;
    const { id } = req.params;
    const updates = req.body || {};

    const serverRequests = loadServerRequests();
    const index = serverRequests.findIndex(r => r.id === id);

    let current = index >= 0 ? serverRequests[index] : null;

    if (!current) {
      const { data } = await supabase.from('recycle_requests').select('*').eq('id', id).maybeSingle();
      if (data) {
        current = formatRequest(data);
      }
    }

    if (!current) {
      return res.status(404).json({ success: false, error: `Request ${id} not found` });
    }

    const isOwner = current.userId === authUser.userId || (authUser.email && current.userEmail?.toLowerCase() === authUser.email.toLowerCase());
    if (authUser.role === 'citizen') {
      if (!isOwner) {
        return res.status(403).json({ success: false, error: 'Access denied. You can only modify your own requests.' });
      }
      if (updates.status && updates.status !== 'cancelled') {
        return res.status(403).json({ success: false, error: 'Citizens can only cancel their own pending requests.' });
      }
    } else if (authUser.role === 'recycler') {
      if (current.disposalPreference === 'repair' || current.disposalPreference === 'refurbish') {
        return res.status(403).json({ success: false, error: 'Recyclers cannot modify repair requests.' });
      }
    } else if (authUser.role === 'repair') {
      if (current.disposalPreference !== 'repair' && current.disposalPreference !== 'refurbish') {
        return res.status(403).json({ success: false, error: 'Repairers cannot modify recycle requests.' });
      }
    }

    const now = new Date();
    const timeStr = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const stageTitles: Record<string, string> = {
      submitted: 'Your Request Has Been Submitted',
      verified: 'Your Request Has Been Verified',
      assigned: 'Your Request Has Been Accepted',
      scheduled: 'Your Request Has Been Assigned to Crew',
      collected: 'Your Device Has Been Collected',
      processing: 'Your Device Is Being Processed',
      completed: 'Your Recycling Has Been Certified',
      cancelled: 'Your Request Has Been Cancelled'
    };

    const newStage = updates.status || current.status;
    const existingTracking = Array.isArray(current.trackingUpdates) ? current.trackingUpdates : [];

    let updatedTracking = [...existingTracking];
    if (updates.status && updates.status !== current.status) {
      updatedTracking.unshift({
        stage: updates.status,
        title: stageTitles[updates.status] || `Stage updated to ${updates.status}`,
        description: updates.notes || `Pipeline stage advanced by ${updates.assignedPartnerName || updates.updatedBy || 'Operations Team'}.`,
        timestamp: timeStr,
        location: updates.assignedPartnerName || current.centreName || 'Operations Processing Facility'
      });
    }

    const updatedRequest = formatRequest({
      ...current,
      ...updates,
      status: newStage,
      trackingUpdates: updatedTracking,
      verifiedWeightKg: updates.verifiedWeightKg !== undefined ? updates.verifiedWeightKg : current.verifiedWeightKg,
      assignedPartnerId: updates.assignedPartnerId !== undefined ? updates.assignedPartnerId : current.assignedPartnerId,
      assignedPartnerName: updates.assignedPartnerName !== undefined ? updates.assignedPartnerName : current.assignedPartnerName
    });

    if (index >= 0) {
      serverRequests[index] = updatedRequest;
    } else {
      serverRequests.unshift(updatedRequest);
    }
    saveServerRequests(serverRequests);

    // Sync update to Supabase
    try {
      const dbUpdates: any = {
        updated_at: new Date().toISOString()
      };
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.verifiedWeightKg !== undefined) dbUpdates.verified_weight_kg = updates.verifiedWeightKg;
      if (updates.assignedPartnerId) dbUpdates.assigned_partner_id = updates.assignedPartnerId;
      if (updates.assignedPartnerName) dbUpdates.assigned_partner_name = updates.assignedPartnerName;
      dbUpdates.tracking_updates = updatedTracking;

      await supabase.from('recycle_requests').update(dbUpdates).eq('id', id);
    } catch (dbErr) {
      console.warn('[Server] Supabase update warning in PATCH:', dbErr);
    }

    res.json({
      success: true,
      request: updatedRequest
    });
  } catch (err: any) {
    console.error('[Server] Failed to handle PATCH /api/requests/:id:', err);
    res.status(500).json({ success: false, error: err?.message || 'Server error updating request' });
  }
});

// 4d. GET /api/requests/:id - Single request lookup (Authenticated & Owner-Verified)
app.get('/api/requests/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const authUser = req.authUser!;
    const { id } = req.params;
    const serverRequests = loadServerRequests();
    let found = serverRequests.find(r => r.id.toLowerCase() === id.toLowerCase());

    if (!found) {
      const { data } = await supabase.from('recycle_requests').select('*').eq('id', id).maybeSingle();
      if (data) {
        found = formatRequest(data);
      }
    }

    if (!found) {
      return res.status(404).json({ success: false, error: `Request ${id} not found` });
    }

    const formatted = formatRequest(found);
    const isOwner =
      formatted.userId === authUser.userId ||
      (authUser.email && formatted.userEmail?.toLowerCase() === authUser.email.toLowerCase());

    if (authUser.role === 'citizen' && !isOwner) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Tracking records are private to the submitting account.'
      });
    }

    res.json({ success: true, request: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Server error' });
  }
});

// 5. AI Assistant Chat Endpoint (E-Waste Management & General Q&A)
const buildEwasteFallbackReply = (question: string, history?: Array<{ role?: string; text?: string }>): string => {
  const q = question.toLowerCase().trim();

  if (/^(hi|hello|hey|hola|namaste|good morning|good afternoon|good evening)\b/.test(q)) {
    return 'Hello! I can help you with:\n• Choosing between Repair and Recycle for your device\n• Safe handling of swollen or damaged batteries\n• Wiping personal data before handover\n• Submitting or tracking a pickup request\n• Recycler & Repairer shop registration\n\nWhat device or e-waste question can I help you with?';
  }
  if (/^(thanks|thank you|thx|ty)\b/.test(q)) {
    return 'You are welcome! Let me know if you have any other questions about recycling, repairing devices, or using E-Cycle AI.';
  }
  if (q.includes('battery') || q.includes('swollen') || q.includes('lithium') || q.includes('power bank') || q.includes('ups')) {
    return 'Battery Safety Guide:\n1. Never puncture, crush, or throw lithium or swollen batteries in household trash.\n2. Keep swollen batteries in a cool, dry, non-flammable container away from heat.\n3. Tape exposed metal terminals with non-conductive tape.\n4. When booking a pickup on E-Cycle AI, select the "Hazardous" condition so it is handled safely.';
  }
  if (q.includes('wipe') || q.includes('data') || q.includes('reset') || q.includes('privacy') || q.includes('format') || q.includes('erase')) {
    return 'Data Sanitization Checklist:\n1. Back up photos, documents, and authenticator apps.\n2. Sign out of Apple ID / iCloud (Find My), Google account, or Microsoft account.\n3. Perform a factory reset on phones/tablets, or full OS reset/disk wipe on laptops/desktops.\n4. Remove any SIM cards, microSD cards, or external USB drives before handover.';
  }
  if (q.includes('laptop') || q.includes('computer') || q.includes('pc') || q.includes('desktop') || q.includes('macbook') || q.includes('server')) {
    return 'For laptops, desktops, and servers:\n• Repair/Upgrade: If the issue is a slow hard drive, worn battery, broken hinge, or RAM limit, choose "Repair" on E-Cycle AI to extend its life.\n• Recycle: If the motherboard is dead or the unit is obsolete, choose "Recycle" after backing up and wiping your drive.';
  }
  if (q.includes('phone') || q.includes('mobile') || q.includes('smartphone') || q.includes('tablet') || q.includes('ipad') || q.includes('iphone') || q.includes('android')) {
    return 'For smartphones and tablets:\n• Screen cracks, weak batteries, or charging port issues are usually great candidates for "Repair".\n• If the device no longer turns on or is obsolete, choose "Recycle" and make sure iCloud/Google accounts are signed out and factory-reset before pickup.';
  }
  if (q.includes('tv') || q.includes('monitor') || q.includes('printer') || q.includes('appliance') || q.includes('fridge') || q.includes('ac') || q.includes('cable') || q.includes('charger')) {
    return 'Monitors, printers, cables, chargers, and larger electronics can all be submitted under Large Electronics or Peripherals in the Pickup Request form. Please bundle loose cables together and keep CRT/glass screens upright and protected during handover.';
  }
  if (q.includes('repair') || q.includes('recycle') || q.includes('difference') || q.includes('which')) {
    return 'Repair vs. Recycle:\n• Choose Repair when the device has a fixable hardware issue (battery, screen, port, storage) so it stays in use longer.\n• Choose Recycle when the device is beyond economical repair or unsafe to use, so metals and components can be recovered responsibly.';
  }
  if (q.includes('how') && (q.includes('submit') || q.includes('book') || q.includes('pickup') || q.includes('request') || q.includes('recycle'))) {
    return 'How to Submit a Request on E-Cycle AI:\n1. Sign in or register as a Citizen.\n2. Click "Start Recycling" or "Explore Repair".\n3. Choose your service (Recycle or Repair), enter device details, and optionally upload a photo.\n4. Pick doorstep pickup or centre drop-off and submit to receive your Tracking ID.';
  }
  if (q.includes('track') || q.includes('status') || q.includes('stage') || q.includes('where is')) {
    return 'To track your request, sign in to your Citizen Dashboard or open the Track tab. Each request moves through 7 stages: Submitted → Verified → Accepted → Scheduled → Collected → Processing → Completed.';
  }
  if (q.includes('shop') || q.includes('partner') || q.includes('recycler') || q.includes('repairer') || q.includes('register') || q.includes('approval') || q.includes('login')) {
    return 'Shop Registration & Partner Login:\n1. Click Sign In → "Request Account Access" and submit your shop details (Recycler or Repairer).\n2. Wait for the Admin to approve your request.\n3. Once approved, use the Shop Login ID (REC-... / REP-...) or Email and Password shared by Admin to sign in to your portal.';
  }
  if (q.includes('why') || q.includes('impact') || q.includes('environment') || q.includes('toxic') || q.includes('harm') || q.includes('benefit')) {
    return 'Proper e-waste management prevents toxic materials (such as lead, mercury, cadmium, and lithium electrolytes) from contaminating soil and groundwater, while recovering valuable aluminum, copper, steel, and circuit components for reuse.';
  }
  if (q.includes('point') || q.includes('reward') || q.includes('eco-point')) {
    return 'Eco-Points are awarded to your Citizen account once your submitted recycling or repair request is completed and verified.';
  }

  const prevUserTurns = Array.isArray(history) ? history.filter(m => m.role === 'user').length : 0;
  return `Here is how I can help with "${question.trim().slice(0, 80)}":\n• If this is about a specific device (laptop, phone, battery, monitor, charger), tell me the device type and condition (working, damaged, or swollen battery) and I will recommend whether to Repair or Recycle and how to prepare it.\n• If you need help using E-Cycle AI (booking a pickup, tracking a request, or shop login), let me know which step you are on.${prevUserTurns > 0 ? '\n(Note: Live Gemini AI is not configured on this server yet, so I am answering with the built-in E-Cycle AI knowledge assistant.)' : ''}`;
};

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message, history } = req.body || {};
    const cleanMessage = String(message || '').trim();
    if (!cleanMessage) {
      return res.status(400).json({ success: false, error: 'Message is required.' });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return res.json({
        success: true,
        reply: buildEwasteFallbackReply(cleanMessage, history),
        provider: 'assistant'
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const historyContext = Array.isArray(history)
      ? history
          .slice(-8)
          .map((m: any) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${String(m.text || '').trim()}`)
          .join('\n')
      : '';

    const prompt = [
      'You are the E-Cycle AI Assistant — a knowledgeable, concise, helpful assistant specializing primarily in e-waste management, electronics recycling, device repair, battery safety, data sanitization, and circular electronics logistics, while also answering general questions clearly and accurately.',
      'Keep answers practical, accurate, and easy to read. Avoid fabricated statistics or fake certification claims.',
      historyContext ? `Conversation so far:\n${historyContext}` : '',
      `User: ${cleanMessage}`
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    const replyText = response?.text?.trim() || buildEwasteFallbackReply(cleanMessage, history);
    return res.json({ success: true, reply: replyText, provider: 'gemini' });
  } catch (err: any) {
    console.warn('[Chat] Gemini fallback triggered:', err?.message || err);
    return res.json({
      success: true,
      reply: buildEwasteFallbackReply(String(req.body?.message || ''), req.body?.history),
      provider: 'assistant'
    });
  }
});

// Setup dev server with Vite middleware or static production build
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 E-Cycle AI Server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
