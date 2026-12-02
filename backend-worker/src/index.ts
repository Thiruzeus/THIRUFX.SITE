import {
  constantTimeEqual,
  generateDeveloperApiKey,
  generateId,
  hashPassword,
  sha256Hex,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "./crypto";
import type { SanitizedUser, UserRole, UserRow, WorkerEnv } from "./types";

function sanitizeUser(row: UserRow): SanitizedUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    plan: row.plan,
    status: row.status,
    xp: Number(row.xp || 0),
    level: Number(row.level || 1),
    paperBalance: Number(row.paper_balance ?? 100000),
    initialBalance: Number(row.initial_balance ?? 100000),
    createdAt: row.created_at,
  };
}

function getCorsHeaders(req: Request, env: WorkerEnv): Record<string, string> {
  const origin = req.headers.get("Origin") || "";
  const allowedRaw = env.ALLOWED_ORIGINS || "https://thirufx.site,https://www.thirufx.site,http://localhost:3000";
  const allowedList = allowedRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const allowOrigin =
    allowedList.includes("*")
      ? "*"
      : allowedList.includes(origin) || origin.startsWith("http://127.0.0.1:") || origin.startsWith("http://localhost:")
      ? origin
      : allowedList[0] || "*";

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-API-Key",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function jsonResponse(
  req: Request,
  env: WorkerEnv,
  body: unknown,
  status = 200
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...getCorsHeaders(req, env),
    },
  });
}

async function parseJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

function safeDecode(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

function isAllowedScreenshotRef(val: unknown): boolean {
  if (val === undefined || val === null || val === "") return true;
  if (typeof val !== "string") return false;
  const s = val.trim();
  if (!s) return true;
  if (s.length > 2_500_000) return false;
  if (s.startsWith("data:")) {
    return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(s);
  }
  return (
    s.startsWith("https://") ||
    s.startsWith("http://") ||
    s.startsWith("/api/media/")
  );
}

interface AuthContext {
  user: UserRow;
  sessionId?: string;
  via: "bearer" | "api_key";
}

async function authenticateRequest(
  req: Request,
  env: WorkerEnv
): Promise<AuthContext | null> {
  const authHeader = req.headers.get("Authorization") || "";
  const apiKeyHeader = req.headers.get("X-API-Key") || "";

  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    const secret = env.SESSION_SECRET || "";
    const claims = await verifySessionToken(token, secret);
    if (!claims) return null;

    const sessionRow = await env.DB.prepare(
      "SELECT id, revoked, expires_at FROM sessions WHERE id = ? AND user_id = ?"
    )
      .bind(claims.jti, claims.sub)
      .first<{ id: string; revoked: number; expires_at: number }>();

    const nowSec = Math.floor(Date.now() / 1000);
    if (!sessionRow || sessionRow.revoked === 1 || sessionRow.expires_at < nowSec) {
      return null;
    }

    const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?")
      .bind(claims.sub)
      .first<UserRow>();
    if (!user || user.status === "Banned") return null;

    return { user, sessionId: claims.jti, via: "bearer" };
  }

  if (apiKeyHeader.trim()) {
    const keyHash = await sha256Hex(apiKeyHeader.trim());
    const keyRow = await env.DB.prepare(
      "SELECT id, user_id, revoked FROM api_keys WHERE key_hash = ?"
    )
      .bind(keyHash)
      .first<{ id: string; user_id: string; revoked: number }>();

    if (!keyRow || keyRow.revoked === 1) return null;

    const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?")
      .bind(keyRow.user_id)
      .first<UserRow>();
    if (!user || user.status === "Banned") return null;

    await env.DB.prepare("UPDATE api_keys SET last_used_at = ? WHERE id = ?")
      .bind(new Date().toISOString(), keyRow.id)
      .run();

    return { user, via: "api_key" };
  }

  return null;
}

function buildFallbackAIReply(prompt: string, context?: { activeSymbol?: string; paperBalance?: number }): string {
  const p = prompt.toLowerCase();
  const sym = context?.activeSymbol || "EURUSD";
  const bal = Number(context?.paperBalance ?? 100000);
  if (p.includes("risk") || p.includes("lot") || p.includes("size")) {
    const riskAmt = (bal * 0.01).toFixed(2);
    return `Deterministic Risk Model (${sym}): On a $${bal.toFixed(2)} simulated balance risking 1.0% ($${riskAmt}), size your position as Lots = $${riskAmt} / (StopDistancePips * PipValuePerLot).`;
  }
  if (p.includes("pine") || p.includes("script")) {
    return "//@version=5\nindicator('THIRU FVG Structure', overlay=true)\nbullFVG = low > high[2]\nbearFVG = high < low[2]\nplotshape(bullFVG, style=shape.triangleup, color=color.green, location=location.belowbar)\nplotshape(bearFVG, style=shape.triangledown, color=color.red, location=location.abovebar)";
  }
  return `THIRU AI Local Quantitative Fallback (${sym}): Maintain strict 1.0% risk per trade, verify BiQuote feed status is LIVE before execution, and log before/after chart screenshots in your Performance Journal.`;
}

export async function handleRequest(req: Request, env: WorkerEnv): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: getCorsHeaders(req, env) });
  }

  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  // ── Health ──────────────────────────────────────────────────────────
  if (req.method === "GET" && path === "/api/health") {
    return jsonResponse(req, env, {
      ok: true,
      service: "thirufx-api",
      d1Bound: Boolean(env.DB),
      r2Bound: Boolean(env.MEDIA_BUCKET),
      aiConfigured: Boolean(env.OPENAI_API_KEY || env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  }

  // ── Media Read (if R2 bound) ────────────────────────────────────────
  if (req.method === "GET" && path.startsWith("/api/media/")) {
    if (!env.MEDIA_BUCKET) {
      return jsonResponse(req, env, { error: "R2 media bucket not configured" }, 404);
    }
    const key = safeDecode(path.slice("/api/media/".length));
    if (!key) {
      return jsonResponse(req, env, { error: "Invalid media key" }, 400);
    }
    const obj = await env.MEDIA_BUCKET.get(key);
    if (!obj) {
      return jsonResponse(req, env, { error: "Media object not found" }, 404);
    }
    const buf = await obj.arrayBuffer();
    return new Response(buf, {
      status: 200,
      headers: {
        "Content-Type": obj.httpMetadata?.contentType || "image/png",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
        ...getCorsHeaders(req, env),
      },
    });
  }

  // ── Auth: Register ──────────────────────────────────────────────────
  if (req.method === "POST" && path === "/api/auth/register") {
    if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 16) {
      return jsonResponse(req, env, { error: "Server SESSION_SECRET is not configured." }, 503);
    }
    const body = await parseJson<{ name?: string; email?: string; password?: string; tier?: string }>(req);
    if (!body) return jsonResponse(req, env, { error: "Invalid JSON body" }, 400);

    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!name || name.length < 2) {
      return jsonResponse(req, env, { error: "Full name is required (min 2 characters)." }, 400);
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse(req, env, { error: "Valid email address is required." }, 400);
    }
    if (password.length < 8) {
      return jsonResponse(req, env, { error: "Password must be at least 8 characters." }, 400);
    }

    const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?")
      .bind(email)
      .first<{ id: string }>();
    if (existing) {
      return jsonResponse(req, env, { error: "An account with this email already exists." }, 409);
    }

    // Public registration can NEVER create an admin
    const assignedRole: UserRole = body.tier === "free" ? "free" : "pro";
    const assignedPlan = assignedRole === "free" ? "Free Starter" : "Pro Elite Trader";

    const { hashHex, saltHex } = await hashPassword(password);
    const now = new Date().toISOString();
    const userId = generateId("usr");

    await env.DB.prepare(
      `INSERT INTO users (id, name, email, password_hash, password_salt, role, plan, status, xp, level, paper_balance, initial_balance, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Active', 100, 1, 100000.0, 100000.0, ?, ?)`
    )
      .bind(userId, name, email, hashHex, saltHex, assignedRole, assignedPlan, now, now)
      .run();

    const sessionId = generateId("ses");
    const token = await signSessionToken(
      { sub: userId, email, role: assignedRole, jti: sessionId },
      env.SESSION_SECRET
    );
    const tokenHash = await sha256Hex(token);
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7;

    await env.DB.prepare(
      "INSERT INTO sessions (id, user_id, token_hash, expires_at, revoked, created_at) VALUES (?, ?, ?, ?, 0, ?)"
    )
      .bind(sessionId, userId, tokenHash, expiresAt, now)
      .run();

    const createdUser = await env.DB.prepare("SELECT * FROM users WHERE id = ?")
      .bind(userId)
      .first<UserRow>();

    return jsonResponse(
      req,
      env,
      {
        ok: true,
        token,
        user: createdUser ? sanitizeUser(createdUser) : null,
      },
      201
    );
  }

  // ── Auth: Login ─────────────────────────────────────────────────────
  if (req.method === "POST" && path === "/api/auth/login") {
    if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 16) {
      return jsonResponse(req, env, { error: "Server SESSION_SECRET is not configured." }, 503);
    }
    const body = await parseJson<{ email?: string; password?: string }>(req);
    if (!body) return jsonResponse(req, env, { error: "Invalid JSON body" }, 400);

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    if (!email || !password) {
      return jsonResponse(req, env, { error: "Email and password are required." }, 400);
    }

    const user = await env.DB.prepare("SELECT * FROM users WHERE email = ?")
      .bind(email)
      .first<UserRow>();

    if (!user) {
      return jsonResponse(req, env, { error: "Invalid email or password." }, 401);
    }
    if (user.status === "Banned") {
      return jsonResponse(req, env, { error: "Account is suspended. Contact platform administrator." }, 403);
    }

    const valid = await verifyPassword(password, user.password_hash, user.password_salt);
    if (!valid) {
      return jsonResponse(req, env, { error: "Invalid email or password." }, 401);
    }

    const now = new Date().toISOString();
    const sessionId = generateId("ses");
    const token = await signSessionToken(
      { sub: user.id, email: user.email, role: user.role, jti: sessionId },
      env.SESSION_SECRET
    );
    const tokenHash = await sha256Hex(token);
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7;

    await env.DB.prepare(
      "INSERT INTO sessions (id, user_id, token_hash, expires_at, revoked, created_at) VALUES (?, ?, ?, ?, 0, ?)"
    )
      .bind(sessionId, user.id, tokenHash, expiresAt, now)
      .run();

    return jsonResponse(req, env, {
      ok: true,
      token,
      user: sanitizeUser(user),
    });
  }

  // ── Auth: Me ────────────────────────────────────────────────────────
  if (req.method === "GET" && path === "/api/auth/me") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);
    return jsonResponse(req, env, { ok: true, user: sanitizeUser(auth.user) });
  }

  // ── Auth: Logout ────────────────────────────────────────────────────
  if (req.method === "POST" && path === "/api/auth/logout") {
    const auth = await authenticateRequest(req, env);
    if (auth?.sessionId) {
      await env.DB.prepare("UPDATE sessions SET revoked = 1 WHERE id = ?")
        .bind(auth.sessionId)
        .run();
    }
    return jsonResponse(req, env, { ok: true });
  }

  // ── Auth: Server-Enforced Admin Elevation ───────────────────────────
  if (req.method === "POST" && path === "/api/auth/admin-elevate") {
    if (!env.ADMIN_BOOTSTRAP_KEY || env.ADMIN_BOOTSTRAP_KEY.length < 12) {
      return jsonResponse(
        req,
        env,
        { error: "Server ADMIN_BOOTSTRAP_KEY secret is not configured." },
        503
      );
    }
    const auth = await authenticateRequest(req, env);
    if (!auth) {
      return jsonResponse(req, env, { error: "Authentication required before admin verification." }, 401);
    }
    const body = await parseJson<{ bootstrapKey?: string }>(req);
    const provided = (body?.bootstrapKey || "").trim();
    const enc = new TextEncoder();
    const a = enc.encode(provided);
    const b = enc.encode(env.ADMIN_BOOTSTRAP_KEY);
    if (a.length !== b.length || !constantTimeEqual(a, b)) {
      return jsonResponse(req, env, { error: "Invalid server admin bootstrap key." }, 403);
    }

    const now = new Date().toISOString();
    await env.DB.prepare(
      "UPDATE users SET role = 'admin', plan = 'Platform Administrator', updated_at = ? WHERE id = ?"
    )
      .bind(now, auth.user.id)
      .run();

    const updated = await env.DB.prepare("SELECT * FROM users WHERE id = ?")
      .bind(auth.user.id)
      .first<UserRow>();

    let token: string | undefined;
    if (env.SESSION_SECRET && env.SESSION_SECRET.length >= 16) {
      const sessionId = generateId("ses");
      token = await signSessionToken(
        { sub: auth.user.id, email: auth.user.email, role: "admin", jti: sessionId },
        env.SESSION_SECRET
      );
      const tokenHash = await sha256Hex(token);
      const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7;
      await env.DB.prepare(
        "INSERT INTO sessions (id, user_id, token_hash, expires_at, revoked, created_at) VALUES (?, ?, ?, ?, 0, ?)"
      )
        .bind(sessionId, auth.user.id, tokenHash, expiresAt, now)
        .run();
    }

    return jsonResponse(req, env, {
      ok: true,
      token,
      user: updated ? sanitizeUser(updated) : null,
    });
  }

  // ── Admin RBAC Users Management ─────────────────────────────────────
  if (req.method === "GET" && path === "/api/admin/users") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);
    if (auth.user.role !== "admin") {
      return jsonResponse(req, env, { error: "Forbidden: Admin RBAC required." }, 403);
    }

    const rows = await env.DB.prepare(
      "SELECT * FROM users ORDER BY created_at DESC LIMIT 200"
    ).all<UserRow>();

    return jsonResponse(req, env, {
      ok: true,
      users: (rows.results || []).map(sanitizeUser),
    });
  }

  if (req.method === "PATCH" && path.startsWith("/api/admin/users/")) {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);
    if (auth.user.role !== "admin") {
      return jsonResponse(req, env, { error: "Forbidden: Admin RBAC required." }, 403);
    }

    const targetId = safeDecode(path.slice("/api/admin/users/".length));
    if (!targetId) return jsonResponse(req, env, { error: "Invalid user ID" }, 400);
    const body = await parseJson<{ role?: UserRole; status?: "Active" | "Banned"; plan?: string }>(req);
    if (!body) return jsonResponse(req, env, { error: "Invalid JSON" }, 400);

    const existing = await env.DB.prepare("SELECT * FROM users WHERE id = ?")
      .bind(targetId)
      .first<UserRow>();
    if (!existing) return jsonResponse(req, env, { error: "User not found" }, 404);

    const nextRole: UserRole =
      body.role && ["visitor", "free", "pro", "admin"].includes(body.role)
        ? body.role
        : existing.role;
    const nextStatus =
      body.status && ["Active", "Banned"].includes(body.status)
        ? body.status
        : existing.status;
    const nextPlan = body.plan || existing.plan;

    await env.DB.prepare(
      "UPDATE users SET role = ?, status = ?, plan = ?, updated_at = ? WHERE id = ?"
    )
      .bind(nextRole, nextStatus, nextPlan, new Date().toISOString(), targetId)
      .run();

    const updated = await env.DB.prepare("SELECT * FROM users WHERE id = ?")
      .bind(targetId)
      .first<UserRow>();

    return jsonResponse(req, env, { ok: true, user: updated ? sanitizeUser(updated) : null });
  }

  // ── Developer API Keys ──────────────────────────────────────────────
  if (req.method === "GET" && path === "/api/keys") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const rows = await env.DB.prepare(
      "SELECT id, label, key_prefix, revoked, created_at, revoked_at, last_used_at FROM api_keys WHERE user_id = ? ORDER BY created_at DESC"
    )
      .bind(auth.user.id)
      .all<{
        id: string;
        label: string;
        key_prefix: string;
        revoked: number;
        created_at: string;
        revoked_at: string | null;
        last_used_at: string | null;
      }>();

    return jsonResponse(req, env, {
      ok: true,
      keys: (rows.results || []).map((r) => ({
        id: r.id,
        label: r.label,
        keyPrefix: r.key_prefix,
        revoked: r.revoked === 1,
        createdAt: r.created_at,
        revokedAt: r.revoked_at,
        lastUsedAt: r.last_used_at,
      })),
    });
  }

  if (req.method === "POST" && path === "/api/keys") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const body = await parseJson<{ label?: string }>(req);
    const label = (body?.label || "Primary Developer Key").trim().slice(0, 64);
    const now = new Date().toISOString();

    // Revoke previous active keys so one active primary key stays active cleanly
    await env.DB.prepare(
      "UPDATE api_keys SET revoked = 1, revoked_at = ? WHERE user_id = ? AND revoked = 0"
    )
      .bind(now, auth.user.id)
      .run();

    const { rawKey, keyPrefix } = generateDeveloperApiKey();
    const keyHash = await sha256Hex(rawKey);
    const keyId = generateId("key");

    await env.DB.prepare(
      "INSERT INTO api_keys (id, user_id, label, key_prefix, key_hash, revoked, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)"
    )
      .bind(keyId, auth.user.id, label, keyPrefix, keyHash, now)
      .run();

    return jsonResponse(
      req,
      env,
      {
        ok: true,
        rawKey, // Shown once!
        key: {
          id: keyId,
          label,
          keyPrefix,
          revoked: false,
          createdAt: now,
        },
      },
      201
    );
  }

  if (req.method === "POST" && path === "/api/keys/revoke") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const body = await parseJson<{ keyId?: string }>(req);
    const now = new Date().toISOString();
    if (body?.keyId) {
      await env.DB.prepare(
        "UPDATE api_keys SET revoked = 1, revoked_at = ? WHERE id = ? AND user_id = ?"
      )
        .bind(now, body.keyId, auth.user.id)
        .run();
    } else {
      await env.DB.prepare(
        "UPDATE api_keys SET revoked = 1, revoked_at = ? WHERE user_id = ? AND revoked = 0"
      )
        .bind(now, auth.user.id)
        .run();
    }

    return jsonResponse(req, env, { ok: true, revokedAt: now });
  }

  if (req.method === "POST" && path === "/api/keys/verify") {
    const body = await parseJson<{ apiKey?: string }>(req);
    const rawKey = (req.headers.get("X-API-Key") || body?.apiKey || "").trim();
    if (!rawKey) {
      return jsonResponse(req, env, { valid: false, error: "API key required" }, 400);
    }

    const keyHash = await sha256Hex(rawKey);
    const row = await env.DB.prepare(
      "SELECT id, user_id, key_prefix, revoked FROM api_keys WHERE key_hash = ?"
    )
      .bind(keyHash)
      .first<{ id: string; user_id: string; key_prefix: string; revoked: number }>();

    if (!row || row.revoked === 1) {
      return jsonResponse(req, env, { valid: false, error: "Invalid or revoked API key" }, 401);
    }

    const user = await env.DB.prepare("SELECT id, role, status FROM users WHERE id = ?")
      .bind(row.user_id)
      .first<{ id: string; role: UserRole; status: string }>();
    if (!user || user.status === "Banned") {
      return jsonResponse(req, env, { valid: false, error: "User inactive" }, 403);
    }

    await env.DB.prepare("UPDATE api_keys SET last_used_at = ? WHERE id = ?")
      .bind(new Date().toISOString(), row.id)
      .run();

    return jsonResponse(req, env, {
      valid: true,
      keyPrefix: row.key_prefix,
      userId: user.id,
      role: user.role,
    });
  }

  // ── Journal Entries & Screenshot Upload ─────────────────────────────
  if (req.method === "POST" && path === "/api/journal/upload") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const body = await parseJson<{ dataUrl?: string; filename?: string }>(req);
    const dataUrl = (body?.dataUrl || "").trim();
    const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/i);
    if (!match) {
      return jsonResponse(req, env, { error: "Valid raster image dataUrl (PNG, JPEG, WEBP, GIF) required" }, 400);
    }
    if (dataUrl.length > 2_500_000) {
      return jsonResponse(req, env, { error: "Screenshot exceeds 2.5MB limit" }, 413);
    }

    if (env.MEDIA_BUCKET) {
      const mime = match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase();
      const b64 = match[2];
      let bytes: Uint8Array;
      try {
        const bin = atob(b64);
        bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      } catch {
        return jsonResponse(req, env, { error: "Malformed base64 image payload" }, 400);
      }
      const ext = mime.includes("png")
        ? "png"
        : mime.includes("webp")
        ? "webp"
        : mime.includes("gif")
        ? "gif"
        : "jpg";
      const objectKey = `journal/${auth.user.id}/${generateId("shot")}.${ext}`;
      await env.MEDIA_BUCKET.put(objectKey, bytes, { httpMetadata: { contentType: mime } });
      return jsonResponse(req, env, {
        ok: true,
        storage: "r2",
        url: `${url.origin}/api/media/${encodeURIComponent(objectKey)}`,
      });
    }

    return jsonResponse(req, env, {
      ok: true,
      storage: "inline-d1",
      url: dataUrl,
    });
  }

  if (req.method === "GET" && path === "/api/journal") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const rows = await env.DB.prepare(
      "SELECT * FROM journal_entries WHERE user_id = ? ORDER BY trade_date DESC, created_at DESC LIMIT 500"
    )
      .bind(auth.user.id)
      .all<Record<string, unknown>>();

    const trades = (rows.results || []).map((r) => ({
      id: r.id,
      symbol: r.symbol,
      type: r.type,
      lots: Number(r.lots),
      entryPrice: Number(r.entry_price),
      exitPrice: Number(r.exit_price),
      sl: Number(r.sl || 0),
      tp: Number(r.tp || 0),
      pnl: Number(r.pnl),
      pnlPercent: Number(r.pnl_percent || 0),
      date: r.trade_date,
      session: r.session,
      strategy: r.strategy,
      emotions: r.emotions,
      notes: r.notes,
      status: r.status,
      beforeScreenshot: r.before_screenshot || undefined,
      afterScreenshot: r.after_screenshot || undefined,
    }));

    return jsonResponse(req, env, { ok: true, trades });
  }

  if (req.method === "POST" && path === "/api/journal") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const body = await parseJson<Record<string, unknown>>(req);
    if (!body || !body.symbol) {
      return jsonResponse(req, env, { error: "Invalid journal trade payload" }, 400);
    }

    const id = String(body.id || generateId("TRD"));
    if (!isAllowedScreenshotRef(body.beforeScreenshot) || !isAllowedScreenshotRef(body.afterScreenshot)) {
      return jsonResponse(req, env, { error: "Invalid screenshot reference URL" }, 400);
    }

    const ownerCheck = await env.DB.prepare(
      "SELECT user_id FROM journal_entries WHERE id = ?"
    )
      .bind(id)
      .first<{ user_id: string }>();
    if (ownerCheck && ownerCheck.user_id !== auth.user.id) {
      return jsonResponse(req, env, { error: "Forbidden: Journal entry belongs to another user" }, 403);
    }

    const now = new Date().toISOString();
    const pnl = Number(body.pnl || 0);
    const status =
      body.status === "WIN" || body.status === "LOSS" || body.status === "BE"
        ? body.status
        : pnl > 0
        ? "WIN"
        : pnl < 0
        ? "LOSS"
        : "BE";

    await env.DB.prepare(
      `INSERT INTO journal_entries
        (id, user_id, symbol, type, lots, entry_price, exit_price, sl, tp, pnl, pnl_percent, trade_date, session, strategy, emotions, notes, status, before_screenshot, after_screenshot, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
        symbol = excluded.symbol,
        type = excluded.type,
        lots = excluded.lots,
        entry_price = excluded.entry_price,
        exit_price = excluded.exit_price,
        sl = excluded.sl,
        tp = excluded.tp,
        pnl = excluded.pnl,
        pnl_percent = excluded.pnl_percent,
        trade_date = excluded.trade_date,
        session = excluded.session,
        strategy = excluded.strategy,
        emotions = excluded.emotions,
        notes = excluded.notes,
        status = excluded.status,
        before_screenshot = excluded.before_screenshot,
        after_screenshot = excluded.after_screenshot,
        updated_at = excluded.updated_at
       WHERE journal_entries.user_id = excluded.user_id`
    )
      .bind(
        id,
        auth.user.id,
        String(body.symbol).toUpperCase(),
        body.type === "SELL" ? "SELL" : "BUY",
        Number(body.lots || 0.1),
        Number(body.entryPrice || 0),
        Number(body.exitPrice || 0),
        Number(body.sl || 0),
        Number(body.tp || 0),
        pnl,
        Number(body.pnlPercent || 0),
        String(body.date || now.slice(0, 10)),
        String(body.session || "New York"),
        String(body.strategy || ""),
        String(body.emotions || ""),
        String(body.notes || ""),
        status,
        body.beforeScreenshot ? String(body.beforeScreenshot) : null,
        body.afterScreenshot ? String(body.afterScreenshot) : null,
        now,
        now
      )
      .run();

    return jsonResponse(req, env, { ok: true, id }, 201);
  }

  if (req.method === "PUT" && path.startsWith("/api/journal/")) {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const id = safeDecode(path.slice("/api/journal/".length));
    if (!id) return jsonResponse(req, env, { error: "Invalid trade ID" }, 400);
    const body = await parseJson<Record<string, unknown>>(req);
    if (!body) return jsonResponse(req, env, { error: "Invalid JSON" }, 400);
    if (!isAllowedScreenshotRef(body.beforeScreenshot) || !isAllowedScreenshotRef(body.afterScreenshot)) {
      return jsonResponse(req, env, { error: "Invalid screenshot reference URL" }, 400);
    }

    const existing = await env.DB.prepare(
      "SELECT * FROM journal_entries WHERE id = ? AND user_id = ?"
    )
      .bind(id, auth.user.id)
      .first<Record<string, unknown>>();
    if (!existing) return jsonResponse(req, env, { error: "Trade not found" }, 404);

    const now = new Date().toISOString();
    await env.DB.prepare(
      `UPDATE journal_entries SET
        notes = ?, before_screenshot = ?, after_screenshot = ?, strategy = ?, emotions = ?, updated_at = ?
       WHERE id = ? AND user_id = ?`
    )
      .bind(
        body.notes !== undefined ? String(body.notes) : String(existing.notes || ""),
        body.beforeScreenshot !== undefined ? (body.beforeScreenshot ? String(body.beforeScreenshot) : null) : existing.before_screenshot,
        body.afterScreenshot !== undefined ? (body.afterScreenshot ? String(body.afterScreenshot) : null) : existing.after_screenshot,
        body.strategy !== undefined ? String(body.strategy) : String(existing.strategy || ""),
        body.emotions !== undefined ? String(body.emotions) : String(existing.emotions || ""),
        now,
        id,
        auth.user.id
      )
      .run();

    return jsonResponse(req, env, { ok: true, id });
  }

  if (req.method === "DELETE" && path.startsWith("/api/journal/")) {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const id = safeDecode(path.slice("/api/journal/".length));
    if (!id) return jsonResponse(req, env, { error: "Invalid trade ID" }, 400);
    await env.DB.prepare("DELETE FROM journal_entries WHERE id = ? AND user_id = ?")
      .bind(id, auth.user.id)
      .run();

    return jsonResponse(req, env, { ok: true });
  }

  // ── Chart Drawings Sync ─────────────────────────────────────────────
  if (req.method === "GET" && path === "/api/drawings") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const sym = url.searchParams.get("symbol")?.toUpperCase().trim();
    if (sym) {
      const row = await env.DB.prepare(
        "SELECT payload_json, updated_at FROM drawings WHERE user_id = ? AND symbol = ?"
      )
        .bind(auth.user.id, sym)
        .first<{ payload_json: string; updated_at: string }>();
      return jsonResponse(req, env, {
        ok: true,
        symbol: sym,
        drawings: row ? JSON.parse(row.payload_json) : [],
        updatedAt: row?.updated_at || null,
      });
    }

    const rows = await env.DB.prepare(
      "SELECT symbol, payload_json, updated_at FROM drawings WHERE user_id = ?"
    )
      .bind(auth.user.id)
      .all<{ symbol: string; payload_json: string; updated_at: string }>();

    const bySymbol: Record<string, unknown[]> = {};
    for (const r of rows.results || []) {
      bySymbol[r.symbol] = JSON.parse(r.payload_json);
    }
    return jsonResponse(req, env, { ok: true, drawingsBySymbol: bySymbol });
  }

  if (req.method === "PUT" && path.startsWith("/api/drawings/")) {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const decodedSym = safeDecode(path.slice("/api/drawings/".length));
    const sym = decodedSym ? decodedSym.toUpperCase().trim() : "";
    if (!sym) return jsonResponse(req, env, { error: "Invalid symbol" }, 400);
    const body = await parseJson<{ drawings?: unknown[] }>(req);
    if (!body || !Array.isArray(body.drawings)) {
      return jsonResponse(req, env, { error: "drawings array required" }, 400);
    }

    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO drawings (user_id, symbol, payload_json, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, symbol) DO UPDATE SET
         payload_json = excluded.payload_json,
         updated_at = excluded.updated_at`
    )
      .bind(auth.user.id, sym, JSON.stringify(body.drawings), now)
      .run();

    return jsonResponse(req, env, { ok: true, symbol: sym, count: body.drawings.length, updatedAt: now });
  }

  // ── Watchlists Sync ─────────────────────────────────────────────────
  if (req.method === "GET" && path === "/api/watchlists") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const row = await env.DB.prepare(
      "SELECT active_list_id, lists_json, updated_at FROM watchlists WHERE user_id = ?"
    )
      .bind(auth.user.id)
      .first<{ active_list_id: string; lists_json: string; updated_at: string }>();

    return jsonResponse(req, env, {
      ok: true,
      activeId: row?.active_list_id || null,
      lists: row ? JSON.parse(row.lists_json) : null,
      updatedAt: row?.updated_at || null,
    });
  }

  if (req.method === "PUT" && path === "/api/watchlists") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const body = await parseJson<{ activeId?: string; lists?: unknown[] }>(req);
    if (!body || !Array.isArray(body.lists)) {
      return jsonResponse(req, env, { error: "lists array required" }, 400);
    }

    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO watchlists (user_id, active_list_id, lists_json, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         active_list_id = excluded.active_list_id,
         lists_json = excluded.lists_json,
         updated_at = excluded.updated_at`
    )
      .bind(auth.user.id, String(body.activeId || "wl-core"), JSON.stringify(body.lists), now)
      .run();

    return jsonResponse(req, env, { ok: true, updatedAt: now });
  }

  // ── Paper Trading Positions / Orders / Account Sync ─────────────────
  if (req.method === "GET" && path === "/api/paper") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const row = await env.DB.prepare(
      "SELECT state_json, updated_at FROM paper_state WHERE user_id = ?"
    )
      .bind(auth.user.id)
      .first<{ state_json: string; updated_at: string }>();

    return jsonResponse(req, env, {
      ok: true,
      state: row ? JSON.parse(row.state_json) : null,
      updatedAt: row?.updated_at || null,
    });
  }

  if (req.method === "PUT" && path === "/api/paper") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const body = await parseJson<{ state?: Record<string, unknown> }>(req);
    if (!body || !body.state || typeof body.state !== "object") {
      return jsonResponse(req, env, { error: "state object required" }, 400);
    }

    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO paper_state (user_id, state_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         state_json = excluded.state_json,
         updated_at = excluded.updated_at`
    )
      .bind(auth.user.id, JSON.stringify(body.state), now)
      .run();

    if (typeof body.state.balance === "number") {
      await env.DB.prepare("UPDATE users SET paper_balance = ?, updated_at = ? WHERE id = ?")
        .bind(body.state.balance, now, auth.user.id)
        .run();
    }

    return jsonResponse(req, env, { ok: true, updatedAt: now });
  }

  // ── Price Alerts Sync ───────────────────────────────────────────────
  if (req.method === "GET" && path === "/api/alerts") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const alertRows = await env.DB.prepare(
      "SELECT * FROM price_alerts WHERE user_id = ? ORDER BY created_at DESC LIMIT 200"
    )
      .bind(auth.user.id)
      .all<Record<string, unknown>>();

    const histRows = await env.DB.prepare(
      "SELECT * FROM alert_history WHERE user_id = ? ORDER BY triggered_at DESC LIMIT 100"
    )
      .bind(auth.user.id)
      .all<Record<string, unknown>>();

    return jsonResponse(req, env, {
      ok: true,
      alerts: (alertRows.results || []).map((a) => ({
        id: a.id,
        symbol: a.symbol,
        type: a.type,
        targetValue: Number(a.target_value),
        note: a.note || undefined,
        active: a.active === 1,
        repeat: a.repeat_flag === 1,
        lastPriceSeen: a.last_price_seen !== null ? Number(a.last_price_seen) : undefined,
        createdAt: a.created_at,
        lastTriggeredAt: a.last_triggered_at || undefined,
      })),
      history: (histRows.results || []).map((h) => ({
        id: h.id,
        alertId: h.alert_id,
        symbol: h.symbol,
        type: h.type,
        targetValue: Number(h.target_value),
        observedValue: Number(h.observed_value),
        message: h.message,
        dataStatusAtTrigger: h.data_status_at_trigger,
        triggeredAt: h.triggered_at,
      })),
    });
  }

  if (req.method === "PUT" && path === "/api/alerts") {
    const auth = await authenticateRequest(req, env);
    if (!auth) return jsonResponse(req, env, { error: "Unauthorized" }, 401);

    const body = await parseJson<{ alerts?: Record<string, unknown>[]; history?: Record<string, unknown>[] }>(req);
    if (!body || !Array.isArray(body.alerts)) {
      return jsonResponse(req, env, { error: "alerts array required" }, 400);
    }

    const now = new Date().toISOString();
    const seenAlerts = new Set<string>();
    const dedupedAlerts: Record<string, unknown>[] = [];
    for (const a of body.alerts.slice(0, 200)) {
      const aid = String(a.id || generateId("ALT"));
      if (seenAlerts.has(aid)) continue;
      seenAlerts.add(aid);
      dedupedAlerts.push({ ...a, id: aid });
    }

    const seenHist = new Set<string>();
    const dedupedHistory: Record<string, unknown>[] = [];
    for (const h of (body.history || []).slice(0, 100)) {
      const hid = String(h.id || generateId("ALTEVT"));
      if (seenHist.has(hid)) continue;
      seenHist.add(hid);
      dedupedHistory.push({ ...h, id: hid });
    }

    const stmts = [
      env.DB.prepare("DELETE FROM price_alerts WHERE user_id = ?").bind(auth.user.id),
      env.DB.prepare("DELETE FROM alert_history WHERE user_id = ?").bind(auth.user.id),
    ];

    for (const a of dedupedAlerts) {
      stmts.push(
        env.DB.prepare(
          `INSERT INTO price_alerts (id, user_id, symbol, type, target_value, note, active, repeat_flag, last_price_seen, created_at, last_triggered_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             symbol = excluded.symbol,
             type = excluded.type,
             target_value = excluded.target_value,
             note = excluded.note,
             active = excluded.active,
             repeat_flag = excluded.repeat_flag,
             last_price_seen = excluded.last_price_seen,
             last_triggered_at = excluded.last_triggered_at,
             updated_at = excluded.updated_at
           WHERE price_alerts.user_id = excluded.user_id`
        ).bind(
          String(a.id),
          auth.user.id,
          String(a.symbol || "EURUSD").toUpperCase(),
          String(a.type || "PRICE_ABOVE"),
          Number(a.targetValue || 0),
          a.note ? String(a.note) : null,
          a.active ? 1 : 0,
          a.repeat ? 1 : 0,
          typeof a.lastPriceSeen === "number" ? a.lastPriceSeen : null,
          String(a.createdAt || now),
          a.lastTriggeredAt ? String(a.lastTriggeredAt) : null,
          now
        )
      );
    }

    for (const h of dedupedHistory) {
      stmts.push(
        env.DB.prepare(
          `INSERT INTO alert_history (id, user_id, alert_id, symbol, type, target_value, observed_value, message, data_status_at_trigger, triggered_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             observed_value = excluded.observed_value,
             message = excluded.message,
             triggered_at = excluded.triggered_at
           WHERE alert_history.user_id = excluded.user_id`
        ).bind(
          String(h.id),
          auth.user.id,
          String(h.alertId || ""),
          String(h.symbol || "EURUSD").toUpperCase(),
          String(h.type || "PRICE_ABOVE"),
          Number(h.targetValue || 0),
          Number(h.observedValue || 0),
          String(h.message || ""),
          String(h.dataStatusAtTrigger || "LIVE"),
          String(h.triggeredAt || now)
        )
      );
    }

    await env.DB.batch(stmts);
    return jsonResponse(req, env, { ok: true, count: dedupedAlerts.length, updatedAt: now });
  }

  // ── Server-Side AI Proxy ────────────────────────────────────────────
  if (req.method === "POST" && path === "/api/ai") {
    const body = await parseJson<{
      prompt?: string;
      context?: { activeSymbol?: string; paperBalance?: number; quoteText?: string };
    }>(req);

    const prompt = (body?.prompt || "").trim();
    if (!prompt) {
      return jsonResponse(req, env, { error: "Prompt is required." }, 400);
    }

    const systemPrompt = `You are THIRU AI, an institutional quantitative trading assistant inside the THIRUFX ZEUS Terminal. Active symbol: ${
      body?.context?.activeSymbol || "EURUSD"
    }. Simulated Paper Balance: $${Number(body?.context?.paperBalance ?? 100000).toFixed(2)}. ${
      body?.context?.quoteText || ""
    }. Be concise, accurate, and include explicit risk sizing caveats.`;

    if (env.OPENAI_API_KEY) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: env.OPENAI_MODEL || "gpt-4o-mini",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: prompt },
            ],
            temperature: 0.3,
            max_tokens: 600,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const reply = data.choices?.[0]?.message?.content?.trim();
          if (reply) {
            return jsonResponse(req, env, {
              ok: true,
              configured: true,
              provider: "openai",
              model: env.OPENAI_MODEL || "gpt-4o-mini",
              reply,
              timestamp: new Date().toISOString(),
            });
          }
        }
      } catch {
        // Fall through to Gemini or honest fallback notice
      }
    }

    if (env.GEMINI_API_KEY) {
      try {
        const model = env.GEMINI_MODEL || "gemini-2.5-flash";
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            model
          )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\nUser request: ${prompt}` }] }],
            }),
          }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: { content?: { parts?: { text?: string }[] } }[];
          };
          const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (reply) {
            return jsonResponse(req, env, {
              ok: true,
              configured: true,
              provider: "gemini",
              model,
              reply,
              timestamp: new Date().toISOString(),
            });
          }
        }
      } catch {
        // Fall through to honest fallback notice
      }
    }

    return jsonResponse(req, env, {
      ok: true,
      configured: false,
      provider: "fallback",
      notice:
        "AI provider secret (OPENAI_API_KEY or GEMINI_API_KEY) is not configured on the Cloudflare Worker. Showing deterministic quantitative fallback.",
      reply: buildFallbackAIReply(prompt, body?.context),
      timestamp: new Date().toISOString(),
    });
  }

  return jsonResponse(req, env, { error: "Not Found", path }, 404);
}

const worker = {
  async fetch(req: Request, env: WorkerEnv): Promise<Response> {
    try {
      return await handleRequest(req, env);
    } catch {
      return jsonResponse(req, env, { error: "Internal Server Error" }, 500);
    }
  },
};

export default worker;
