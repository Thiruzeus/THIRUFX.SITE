/**
 * THIRUFX API CLIENT & CLOUD SYNC ADAPTER
 *
 * Connects the static Next.js frontend to the Cloudflare Worker + D1 backend
 * when `NEXT_PUBLIC_API_BASE_URL` (or runtime `thirufx_worker_url`) is configured.
 * Gracefully falls back to offline/local mode when no backend Worker URL is set.
 */

const ENV_API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").trim().replace(/\/+$/, "");
const WORKER_URL_KEY = "thirufx_worker_url";
const AUTH_TOKEN_KEY = "thirufx_auth_token";
const LOCAL_USER_KEY = "thirufx_local_user_v1";
const LOCAL_KEYS_META_KEY = "thirufx_local_api_keys_v1";

export type UserRole = "visitor" | "free" | "pro" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  plan: string;
  status?: "Active" | "Banned";
  xp?: number;
  level?: number;
  paperBalance?: number;
  initialBalance?: number;
  createdAt?: string;
}

export interface ApiKeyMetadata {
  id: string;
  label: string;
  keyPrefix: string;
  revoked: boolean;
  createdAt: string;
  revokedAt?: string | null;
  lastUsedAt?: string | null;
  keyHash?: string; // only present in offline local mode
}

export interface AIProxyResponse {
  ok: boolean;
  configured: boolean;
  provider: "openai" | "gemini" | "fallback";
  model?: string;
  notice?: string;
  reply: string;
  timestamp: string;
}

async function sha256HexClient(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let h = 2166136261;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function generateLocalApiKey(): { rawKey: string; keyPrefix: string } {
  const buf = new Uint8Array(20);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(buf)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const rawKey = `thiru_live_sec_${hex}`;
  const keyPrefix = `${rawKey.slice(0, 22)}...${rawKey.slice(-4)}`;
  return { rawKey, keyPrefix };
}

class ApiClient {
  public getBaseUrl(): string {
    if (typeof window !== "undefined") {
      try {
        const override = localStorage.getItem(WORKER_URL_KEY)?.trim().replace(/\/+$/, "");
        if (override) return override;
      } catch {}
    }
    return ENV_API_BASE;
  }

  public setBaseUrlOverride(url: string) {
    if (typeof window === "undefined") return;
    const clean = url.trim().replace(/\/+$/, "");
    if (clean) localStorage.setItem(WORKER_URL_KEY, clean);
    else localStorage.removeItem(WORKER_URL_KEY);
  }

  public isCloudConfigured(): boolean {
    return Boolean(this.getBaseUrl());
  }

  public getToken(): string | null {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  }

  public setToken(token: string | null) {
    if (typeof window === "undefined") return;
    try {
      if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
      else localStorage.removeItem(AUTH_TOKEN_KEY);
    } catch {}
  }

  public saveLocalUser(user: AuthUser) {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
    } catch {}
  }

  public clearLocalUser() {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(LOCAL_USER_KEY);
    } catch {}
  }

  public getLocalUser(): AuthUser | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(LOCAL_USER_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthUser;
      if (parsed.role === "admin" && (!this.isCloudConfigured() || !this.getToken())) {
        return { ...parsed, role: "pro" };
      }
      return parsed;
    } catch {
      return null;
    }
  }

  private async request<T>(
    path: string,
    init: RequestInit = {}
  ): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
    const base = this.getBaseUrl();
    if (!base) {
      return { ok: false, status: 0, data: null, error: "Backend Worker URL not configured" };
    }
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(init.headers as Record<string, string> | undefined),
    };
    const token = this.getToken();
    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${base}${path}`, { ...init, headers });
      const data = (await res.json().catch(() => null)) as T & { error?: string } | null;
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          data,
          error: data?.error || `HTTP ${res.status}`,
        };
      }
      return { ok: true, status: res.status, data };
    } catch (e: any) {
      return {
        ok: false,
        status: 0,
        data: null,
        error: e?.message || "Network unreachable",
      };
    }
  }

  // ── Auth ──────────────────────────────────────────────────────────
  public async register(params: {
    name: string;
    email: string;
    password: string;
    tier?: "free" | "pro";
  }): Promise<{ ok: boolean; mode: "cloud" | "offline"; user?: AuthUser; error?: string }> {
    if (!this.isCloudConfigured()) {
      const role: UserRole = params.tier === "free" ? "free" : "pro";
      const user: AuthUser = {
        id: `local_${Date.now()}`,
        name: params.name.trim(),
        email: params.email.trim().toLowerCase(),
        role,
        plan: role === "free" ? "Free Starter" : "Pro Elite Trader (Local Demo)",
        paperBalance: 100000,
        initialBalance: 100000,
      };
      this.saveLocalUser(user);
      return { ok: true, mode: "offline", user };
    }

    const res = await this.request<{ ok: boolean; token: string; user: AuthUser }>(
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(params),
      }
    );
    if (!res.ok || !res.data?.token) {
      return { ok: false, mode: "cloud", error: res.error || "Registration failed" };
    }
    this.setToken(res.data.token);
    this.saveLocalUser(res.data.user);
    return { ok: true, mode: "cloud", user: res.data.user };
  }

  public async login(params: {
    email: string;
    password: string;
  }): Promise<{ ok: boolean; mode: "cloud" | "offline"; user?: AuthUser; error?: string }> {
    if (!this.isCloudConfigured()) {
      const existing = this.getLocalUser();
      const user: AuthUser = {
        id: existing?.id || `local_${Date.now()}`,
        name: existing?.name || params.email.split("@")[0] || "Trader",
        email: params.email.trim().toLowerCase(),
        role: existing?.role === "admin" ? "pro" : existing?.role || "pro",
        plan: "Pro Elite Trader (Local Demo)",
        paperBalance: existing?.paperBalance ?? 100000,
        initialBalance: existing?.initialBalance ?? 100000,
      };
      this.saveLocalUser(user);
      return { ok: true, mode: "offline", user };
    }

    const res = await this.request<{ ok: boolean; token: string; user: AuthUser }>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify(params),
      }
    );
    if (!res.ok || !res.data?.token) {
      return { ok: false, mode: "cloud", error: res.error || "Invalid credentials" };
    }
    this.setToken(res.data.token);
    this.saveLocalUser(res.data.user);
    return { ok: true, mode: "cloud", user: res.data.user };
  }

  public async fetchCurrentUser(): Promise<AuthUser | null> {
    if (!this.isCloudConfigured() || !this.getToken()) return null;
    const res = await this.request<{ ok: boolean; user: AuthUser }>("/api/auth/me");
    if (res.ok && res.data?.user) {
      this.saveLocalUser(res.data.user);
      return res.data.user;
    }
    if (res.status === 401) {
      this.setToken(null);
    }
    return null;
  }

  public async logout(): Promise<void> {
    if (this.isCloudConfigured() && this.getToken()) {
      await this.request("/api/auth/logout", { method: "POST" });
    }
    this.setToken(null);
    this.clearLocalUser();
  }

  public async elevateAdmin(bootstrapKey: string): Promise<{
    ok: boolean;
    user?: AuthUser;
    error?: string;
  }> {
    if (!this.isCloudConfigured()) {
      return {
        ok: false,
        error:
          "Server-enforced RBAC requires a configured Cloudflare Worker backend (NEXT_PUBLIC_API_BASE_URL). Client-side admin bypass is disabled.",
      };
    }
    if (!this.getToken()) {
      return {
        ok: false,
        error: "Sign in with a registered user account first before verifying the server admin key.",
      };
    }
    const res = await this.request<{ ok: boolean; token?: string; user?: AuthUser }>(
      "/api/auth/admin-elevate",
      {
        method: "POST",
        body: JSON.stringify({ bootstrapKey }),
      }
    );
    if (!res.ok || !res.data?.user) {
      return { ok: false, error: res.error || "Admin verification denied" };
    }
    if (res.data.token) this.setToken(res.data.token);
    this.saveLocalUser(res.data.user);
    return { ok: true, user: res.data.user };
  }

  public async listAdminUsers(): Promise<{ ok: boolean; users: AuthUser[]; error?: string }> {
    if (!this.isCloudConfigured() || !this.getToken()) {
      return { ok: false, users: [], error: "Cloud Admin API unavailable in offline mode" };
    }
    const res = await this.request<{ ok: boolean; users: AuthUser[] }>("/api/admin/users");
    return {
      ok: res.ok,
      users: res.data?.users || [],
      error: res.error,
    };
  }

  public async updateAdminUser(
    userId: string,
    updates: { role?: UserRole; status?: "Active" | "Banned"; plan?: string }
  ): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
    const res = await this.request<{ ok: boolean; user: AuthUser }>(
      `/api/admin/users/${encodeURIComponent(userId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(updates),
      }
    );
    return { ok: res.ok, user: res.data?.user, error: res.error };
  }

  // ── Developer API Keys ────────────────────────────────────────────
  public async listApiKeys(): Promise<{ ok: boolean; mode: "cloud" | "offline"; keys: ApiKeyMetadata[] }> {
    if (this.isCloudConfigured() && this.getToken()) {
      const res = await this.request<{ ok: boolean; keys: ApiKeyMetadata[] }>("/api/keys");
      if (res.ok && res.data?.keys) {
        return { ok: true, mode: "cloud", keys: res.data.keys };
      }
    }
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(LOCAL_KEYS_META_KEY);
        const keys = raw ? (JSON.parse(raw) as ApiKeyMetadata[]) : [];
        return { ok: true, mode: "offline", keys };
      } catch {}
    }
    return { ok: true, mode: "offline", keys: [] };
  }

  public async generateApiKey(label = "Primary Developer Key"): Promise<{
    ok: boolean;
    mode: "cloud" | "offline";
    rawKey?: string;
    key?: ApiKeyMetadata;
    error?: string;
  }> {
    if (this.isCloudConfigured() && this.getToken()) {
      const res = await this.request<{ ok: boolean; rawKey: string; key: ApiKeyMetadata }>(
        "/api/keys",
        { method: "POST", body: JSON.stringify({ label }) }
      );
      if (res.ok && res.data?.rawKey) {
        return { ok: true, mode: "cloud", rawKey: res.data.rawKey, key: res.data.key };
      }
      return { ok: false, mode: "cloud", error: res.error || "Failed to create API key" };
    }

    const { rawKey, keyPrefix } = generateLocalApiKey();
    const keyHash = await sha256HexClient(rawKey);
    const now = new Date().toISOString();
    const newMeta: ApiKeyMetadata = {
      id: `local_key_${Date.now()}`,
      label,
      keyPrefix,
      keyHash,
      revoked: false,
      createdAt: now,
    };

    if (typeof window !== "undefined") {
      try {
        const cur = (await this.listApiKeys()).keys.map((k) =>
          k.revoked ? k : { ...k, revoked: true, revokedAt: now }
        );
        localStorage.setItem(LOCAL_KEYS_META_KEY, JSON.stringify([newMeta, ...cur].slice(0, 10)));
      } catch {}
    }
    return { ok: true, mode: "offline", rawKey, key: newMeta };
  }

  public async revokeApiKeys(): Promise<{ ok: boolean; mode: "cloud" | "offline" }> {
    if (this.isCloudConfigured() && this.getToken()) {
      const res = await this.request("/api/keys/revoke", { method: "POST", body: "{}" });
      if (res.ok) return { ok: true, mode: "cloud" };
    }
    if (typeof window !== "undefined") {
      try {
        const now = new Date().toISOString();
        const cur = (await this.listApiKeys()).keys.map((k) =>
          k.revoked ? k : { ...k, revoked: true, revokedAt: now }
        );
        localStorage.setItem(LOCAL_KEYS_META_KEY, JSON.stringify(cur));
      } catch {}
    }
    return { ok: true, mode: "offline" };
  }

  public async verifyApiKey(rawKey: string): Promise<{
    valid: boolean;
    mode: "cloud" | "offline";
    keyPrefix?: string;
    error?: string;
  }> {
    const clean = rawKey.trim();
    if (!clean) return { valid: false, mode: "offline", error: "API key required" };

    if (this.isCloudConfigured()) {
      const res = await this.request<{ valid: boolean; keyPrefix?: string; error?: string }>(
        "/api/keys/verify",
        {
          method: "POST",
          body: JSON.stringify({ apiKey: clean }),
        }
      );
      if (res.data) {
        return {
          valid: Boolean(res.data.valid),
          mode: "cloud",
          keyPrefix: res.data.keyPrefix,
          error: res.data.error,
        };
      }
    }

    const hash = await sha256HexClient(clean);
    const localKeys = (await this.listApiKeys()).keys;
    const match = localKeys.find((k) => !k.revoked && k.keyHash === hash);
    return match
      ? { valid: true, mode: "offline", keyPrefix: match.keyPrefix }
      : { valid: false, mode: "offline", error: "Key not found or revoked locally" };
  }

  // ── Cloud Sync: Journal & Screenshots ─────────────────────────────
  public async listJournal<T = unknown>(): Promise<T[] | null> {
    if (!this.isCloudConfigured() || !this.getToken()) return null;
    const res = await this.request<{ ok: boolean; trades: T[] }>("/api/journal");
    return res.ok && res.data?.trades ? res.data.trades : null;
  }

  public async saveJournalTrade(trade: Record<string, unknown>): Promise<boolean> {
    if (!this.isCloudConfigured() || !this.getToken()) return false;
    const res = await this.request("/api/journal", {
      method: "POST",
      body: JSON.stringify(trade),
    });
    return res.ok;
  }

  public async updateJournalTrade(id: string, updates: Record<string, unknown>): Promise<boolean> {
    if (!this.isCloudConfigured() || !this.getToken()) return false;
    const res = await this.request(`/api/journal/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    return res.ok;
  }

  public async deleteJournalTrade(id: string): Promise<boolean> {
    if (!this.isCloudConfigured() || !this.getToken()) return false;
    const res = await this.request(`/api/journal/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    return res.ok;
  }

  public async uploadJournalScreenshot(dataUrl: string, filename: string): Promise<string> {
    if (!this.isCloudConfigured() || !this.getToken()) return dataUrl;
    const res = await this.request<{ ok: boolean; url: string }>("/api/journal/upload", {
      method: "POST",
      body: JSON.stringify({ dataUrl, filename }),
    });
    return res.ok && res.data?.url ? res.data.url : dataUrl;
  }

  // ── Cloud Sync: Drawings ──────────────────────────────────────────
  public async getDrawings<T = unknown>(symbol: string): Promise<T[] | null> {
    if (!this.isCloudConfigured() || !this.getToken()) return null;
    const res = await this.request<{ ok: boolean; drawings: T[] }>(
      `/api/drawings?symbol=${encodeURIComponent(symbol.toUpperCase())}`
    );
    return res.ok && Array.isArray(res.data?.drawings) ? res.data.drawings : null;
  }

  public async saveDrawings(symbol: string, drawings: unknown[]): Promise<boolean> {
    if (!this.isCloudConfigured() || !this.getToken()) return false;
    const res = await this.request(`/api/drawings/${encodeURIComponent(symbol.toUpperCase())}`, {
      method: "PUT",
      body: JSON.stringify({ drawings }),
    });
    return res.ok;
  }

  // ── Cloud Sync: Watchlists ────────────────────────────────────────
  public async getWatchlists<T = unknown>(): Promise<{ activeId: string; lists: T[] } | null> {
    if (!this.isCloudConfigured() || !this.getToken()) return null;
    const res = await this.request<{ ok: boolean; activeId: string | null; lists: T[] | null }>(
      "/api/watchlists"
    );
    if (res.ok && Array.isArray(res.data?.lists) && res.data.activeId) {
      return { activeId: res.data.activeId, lists: res.data.lists };
    }
    return null;
  }

  public async saveWatchlists(activeId: string, lists: unknown[]): Promise<boolean> {
    if (!this.isCloudConfigured() || !this.getToken()) return false;
    const res = await this.request("/api/watchlists", {
      method: "PUT",
      body: JSON.stringify({ activeId, lists }),
    });
    return res.ok;
  }

  // ── Cloud Sync: Paper Positions & Orders ──────────────────────────
  public async getPaperState<T = Record<string, unknown>>(): Promise<T | null> {
    if (!this.isCloudConfigured() || !this.getToken()) return null;
    const res = await this.request<{ ok: boolean; state: T | null }>("/api/paper");
    return res.ok && res.data?.state ? res.data.state : null;
  }

  public async savePaperState(state: unknown): Promise<boolean> {
    if (!this.isCloudConfigured() || !this.getToken()) return false;
    const res = await this.request("/api/paper", {
      method: "PUT",
      body: JSON.stringify({ state }),
    });
    return res.ok;
  }

  // ── Cloud Sync: Price Alerts ──────────────────────────────────────
  public async getAlerts<TAlert = unknown, THist = unknown>(): Promise<{
    alerts: TAlert[];
    history: THist[];
  } | null> {
    if (!this.isCloudConfigured() || !this.getToken()) return null;
    const res = await this.request<{ ok: boolean; alerts: TAlert[]; history: THist[] }>(
      "/api/alerts"
    );
    if (res.ok && Array.isArray(res.data?.alerts)) {
      return { alerts: res.data.alerts, history: res.data.history || [] };
    }
    return null;
  }

  public async saveAlerts(alerts: unknown[], history: unknown[]): Promise<boolean> {
    if (!this.isCloudConfigured() || !this.getToken()) return false;
    const res = await this.request("/api/alerts", {
      method: "PUT",
      body: JSON.stringify({ alerts, history }),
    });
    return res.ok;
  }

  // ── Server-Side AI Proxy ──────────────────────────────────────────
  public async askAI(
    prompt: string,
    context?: { activeSymbol?: string; paperBalance?: number; quoteText?: string }
  ): Promise<AIProxyResponse> {
    if (this.isCloudConfigured()) {
      const res = await this.request<AIProxyResponse>("/api/ai", {
        method: "POST",
        body: JSON.stringify({ prompt, context }),
      });
      if (res.ok && res.data?.reply) {
        return res.data;
      }
    }

    const sym = context?.activeSymbol || "EURUSD";
    const bal = Number(context?.paperBalance ?? 100000);
    const p = prompt.toLowerCase();
    let reply = `Local Quantitative Fallback (${sym}): ${
      context?.quoteText || "Awaiting live BiQuote tick"
    }. Maintain 1.0% max risk per setup.`;
    if (p.includes("risk") || p.includes("lot") || p.includes("size")) {
      reply = `Local Risk Sizing (${sym}): Paper Balance $${bal.toFixed(2)}. At 1% risk ($${(
        bal * 0.01
      ).toFixed(2)}), divide risk dollars by (SL pips * pip value per lot).`;
    } else if (p.includes("pine") || p.includes("script")) {
      reply =
        "//@version=5\nindicator('THIRU FVG Structure', overlay=true)\nbullFVG = low > high[2]\nplotshape(bullFVG, style=shape.triangleup, color=color.green, location=location.belowbar)";
    }

    return {
      ok: true,
      configured: false,
      provider: "fallback",
      notice:
        "Cloudflare Worker AI proxy is not configured (no NEXT_PUBLIC_API_BASE_URL or AI secret). Showing local deterministic fallback.",
      reply,
      timestamp: new Date().toISOString(),
    };
  }
}

export const apiClient = new ApiClient();
