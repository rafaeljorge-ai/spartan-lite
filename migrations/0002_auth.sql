CREATE TABLE IF NOT EXISTS auth_accounts (id TEXT PRIMARY KEY, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS auth_credentials (
 id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES auth_accounts(id),
 public_key TEXT NOT NULL, counter INTEGER NOT NULL, transports TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS auth_challenges (
 token_hash TEXT PRIMARY KEY, challenge TEXT NOT NULL, account_id TEXT NOT NULL,
 kind TEXT NOT NULL, expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS auth_sessions (
 token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES auth_accounts(id), expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS auth_rate (
 bucket TEXT PRIMARY KEY, count INTEGER NOT NULL
);
