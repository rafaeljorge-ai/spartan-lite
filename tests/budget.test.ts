import { execFileSync } from "node:child_process";
import { test, expect } from "vitest";
test("daily cap counts upserts and plans, never blocks erasure, and resets by UTC date", () => {
	expect(
		execFileSync(
			"python3",
			[
				"-c",
				`
import sqlite3,pathlib
db=sqlite3.connect(":memory:")
for f in sorted(pathlib.Path("migrations").glob("*.sql")):db.executescript(f.read_text())
db.executescript("INSERT INTO auth_accounts VALUES('a',0),('b',0); INSERT INTO routine_plans VALUES('a',1,'{}',0);")
sql="INSERT INTO daily_records VALUES(?, '2026-01-01','set','squat-1',1) ON CONFLICT DO UPDATE SET value=1"
for i in range(119):db.execute(sql,('a',))
try:db.execute(sql,('a',))
except sqlite3.IntegrityError as error:assert 'daily_limit' in str(error)
else:raise AssertionError('cap missing')
db.execute(sql,('b',))
db.execute("UPDATE lite_usage SET day='2000-01-01' WHERE account_id='a'")
db.execute(sql,('a',))
db.execute("DELETE FROM auth_accounts WHERE id='a'")
assert db.execute("SELECT account_id FROM daily_records").fetchall()==[('b',)]
assert db.execute("SELECT count(*) FROM routine_plans").fetchone()[0]==0
assert db.execute("SELECT count(*) FROM lite_usage").fetchone()[0]==1
print("OK")
`,
			],
			{ encoding: "utf8" },
		).trim(),
	).toBe("OK");
});
