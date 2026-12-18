CREATE TABLE IF NOT EXISTS account_consent (
 account_id TEXT PRIMARY KEY REFERENCES auth_accounts(id),
 notice TEXT NOT NULL,
 accepted_at INTEGER NOT NULL
);
CREATE TRIGGER IF NOT EXISTS erase_lite_account BEFORE DELETE ON auth_accounts
BEGIN
 DELETE FROM daily_records WHERE account_id=OLD.id;
 DELETE FROM routine_plans WHERE account_id=OLD.id;
 DELETE FROM auth_recovery_intents WHERE code_hash IN (SELECT code_hash FROM auth_recovery WHERE account_id=OLD.id);
 DELETE FROM auth_challenges WHERE account_id=OLD.id;
 DELETE FROM auth_recovery WHERE account_id=OLD.id;
 DELETE FROM auth_credentials WHERE account_id=OLD.id;
 DELETE FROM auth_sessions WHERE account_id=OLD.id;
 DELETE FROM account_consent WHERE account_id=OLD.id;
END;
INSERT OR IGNORE INTO hosted_schema(version) VALUES (7);
