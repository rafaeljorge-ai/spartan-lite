CREATE TABLE IF NOT EXISTS daily_records (
 account_id TEXT NOT NULL,
 day TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('set','meal','water','sleep')),
 item TEXT NOT NULL,
 value INTEGER NOT NULL,
 PRIMARY KEY(account_id, day, kind, item)
);
