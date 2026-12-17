CREATE TABLE IF NOT EXISTS auth_recovery (
 account_id TEXT PRIMARY KEY REFERENCES auth_accounts(id),
 code_hash TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS auth_recovery_intents (
 challenge TEXT PRIMARY KEY,
 code_hash TEXT NOT NULL
);
