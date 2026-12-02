-- THIRUFX Cloudflare D1 Schema
-- Apply locally: wrangler d1 execute thirufx-db --local --file=./schema.sql
-- Apply remote:  wrangler d1 execute thirufx-db --remote --file=./schema.sql

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'pro' CHECK (role IN ('visitor', 'free', 'pro', 'admin')),
  plan TEXT NOT NULL DEFAULT 'Pro Elite Trader',
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Banned')),
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  paper_balance REAL NOT NULL DEFAULT 100000.0,
  initial_balance REAL NOT NULL DEFAULT 100000.0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT 'Primary Developer Key',
  key_prefix TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  revoked INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  revoked_at TEXT,
  last_used_at TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_api_keys_user ON api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_hash ON api_keys(key_hash);

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  symbol TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('BUY', 'SELL')),
  lots REAL NOT NULL,
  entry_price REAL NOT NULL,
  exit_price REAL NOT NULL,
  sl REAL NOT NULL DEFAULT 0,
  tp REAL NOT NULL DEFAULT 0,
  pnl REAL NOT NULL,
  pnl_percent REAL NOT NULL DEFAULT 0,
  trade_date TEXT NOT NULL,
  session TEXT NOT NULL DEFAULT 'New York',
  strategy TEXT NOT NULL DEFAULT '',
  emotions TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('WIN', 'LOSS', 'BE')),
  before_screenshot TEXT,
  after_screenshot TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_journal_user_date ON journal_entries(user_id, trade_date DESC);

CREATE TABLE IF NOT EXISTS drawings (
  user_id TEXT NOT NULL,
  symbol TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, symbol),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS watchlists (
  user_id TEXT PRIMARY KEY,
  active_list_id TEXT NOT NULL,
  lists_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS paper_state (
  user_id TEXT PRIMARY KEY,
  state_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS price_alerts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  symbol TEXT NOT NULL,
  type TEXT NOT NULL,
  target_value REAL NOT NULL,
  note TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  repeat_flag INTEGER NOT NULL DEFAULT 0,
  last_price_seen REAL,
  created_at TEXT NOT NULL,
  last_triggered_at TEXT,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_alerts_user ON price_alerts(user_id);

CREATE TABLE IF NOT EXISTS alert_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  alert_id TEXT NOT NULL,
  symbol TEXT NOT NULL,
  type TEXT NOT NULL,
  target_value REAL NOT NULL,
  observed_value REAL NOT NULL,
  message TEXT NOT NULL,
  data_status_at_trigger TEXT NOT NULL,
  triggered_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_alert_history_user ON alert_history(user_id, triggered_at DESC);
