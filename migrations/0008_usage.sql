CREATE TABLE IF NOT EXISTS lite_usage (
 account_id TEXT PRIMARY KEY, day TEXT NOT NULL, writes INTEGER NOT NULL
);
CREATE TRIGGER IF NOT EXISTS remove_lite_usage AFTER DELETE ON auth_accounts
BEGIN
 DELETE FROM lite_usage WHERE account_id=OLD.id;
END;
CREATE TRIGGER IF NOT EXISTS limit_routine_plans BEFORE INSERT ON routine_plans
BEGIN
 SELECT RAISE(ABORT,'daily_limit') WHERE EXISTS(
  SELECT 1 FROM lite_usage WHERE account_id=NEW.account_id AND day=date('now') AND writes>=120
 );
 INSERT INTO lite_usage VALUES(NEW.account_id,date('now'),1)
 ON CONFLICT(account_id) DO UPDATE SET day=excluded.day,
 writes=CASE WHEN day=excluded.day THEN writes+1 ELSE 1 END;
END;
CREATE TRIGGER IF NOT EXISTS limit_daily_records BEFORE INSERT ON daily_records
BEGIN
 SELECT RAISE(ABORT,'daily_limit') WHERE EXISTS(
  SELECT 1 FROM lite_usage WHERE account_id=NEW.account_id AND day=date('now') AND writes>=120
 );
 INSERT INTO lite_usage VALUES(NEW.account_id,date('now'),1)
 ON CONFLICT(account_id) DO UPDATE SET day=excluded.day,
 writes=CASE WHEN day=excluded.day THEN writes+1 ELSE 1 END;
END;
INSERT OR IGNORE INTO hosted_schema(version) VALUES (8);
