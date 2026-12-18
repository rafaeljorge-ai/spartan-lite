-- SQLite serializes writes. This guard applies in the account insert transaction,
-- including concurrent registration verification requests.
CREATE TRIGGER IF NOT EXISTS auth_accounts_pilot_limit
BEFORE INSERT ON auth_accounts
WHEN (SELECT COUNT(*) FROM auth_accounts) >= 100
BEGIN
 SELECT RAISE(ABORT, 'Pilot capacity reached');
END;
CREATE INDEX IF NOT EXISTS auth_sessions_expiry ON auth_sessions(expires_at);
CREATE INDEX IF NOT EXISTS auth_challenges_expiry ON auth_challenges(expires_at);
CREATE TABLE IF NOT EXISTS hosted_schema(version INTEGER PRIMARY KEY);
INSERT OR IGNORE INTO hosted_schema(version) VALUES (6);
