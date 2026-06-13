-- Trades table
CREATE TABLE IF NOT EXISTS trades (
  id TEXT PRIMARY KEY,
  symbol TEXT NOT NULL,
  side TEXT NOT NULL,
  entry REAL NOT NULL,
  exit REAL,
  size INTEGER NOT NULL,
  opened_at INTEGER NOT NULL,
  closed_at INTEGER,
  pnl REAL,
  pnl_pct REAL,
  grade TEXT,
  notes TEXT,
  plan TEXT
);

-- Alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id TEXT PRIMARY KEY,
  symbol TEXT NOT NULL,
  type TEXT NOT NULL,
  condition TEXT NOT NULL,
  value REAL NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
);

-- Alert history table
CREATE TABLE IF NOT EXISTS alert_history (
  id TEXT PRIMARY KEY,
  alert_id TEXT NOT NULL,
  symbol TEXT NOT NULL,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  triggered_at INTEGER NOT NULL,
  FOREIGN KEY (alert_id) REFERENCES alerts(id) ON DELETE CASCADE
);

-- Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  ticker TEXT,
  created_at INTEGER NOT NULL
);

-- Watchlist table
CREATE TABLE IF NOT EXISTS watchlist (
  symbol TEXT PRIMARY KEY
);

-- Config table
CREATE TABLE IF NOT EXISTS config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
