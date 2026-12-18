CREATE TABLE IF NOT EXISTS routine_plans (
 account_id TEXT NOT NULL,
 version INTEGER NOT NULL,
 payload TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 PRIMARY KEY(account_id,version)
);
