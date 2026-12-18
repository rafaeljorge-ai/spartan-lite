import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";

test("SQLite atomically caps concurrent accounts and supports idempotent upgrades", () => {
	const output = execFileSync(
		"python3",
		[
			"-c",
			`
import sqlite3, pathlib, tempfile, concurrent.futures
with tempfile.TemporaryDirectory() as directory:
 path=str(pathlib.Path(directory)/"pilot.sqlite")
 db=sqlite3.connect(path)
 for name in ["0002_auth.sql","0003_daily.sql","0004_recovery.sql","0006_hosted.sql"]:
  db.executescript(pathlib.Path("migrations",name).read_text())
 db.execute("INSERT INTO auth_accounts VALUES ('existing',0)")
 db.commit()
 db.executescript(pathlib.Path("migrations/0006_hosted.sql").read_text())
 db.close()
 def insert(number):
  connection=sqlite3.connect(path, timeout=20)
  try:
   connection.execute("INSERT INTO auth_accounts VALUES (?,0)",(str(number),))
   connection.commit()
   return True
  except sqlite3.IntegrityError:
   return False
  finally:
   connection.close()
 with concurrent.futures.ThreadPoolExecutor(max_workers=16) as pool:
  results=list(pool.map(insert,range(120)))
 db=sqlite3.connect(path)
 assert sum(results)==99, sum(results)
 assert db.execute("SELECT COUNT(*) FROM auth_accounts").fetchone()[0]==100
 assert db.execute("SELECT id FROM auth_accounts WHERE id='existing'").fetchone()
 print("atomic capacity and existing data preserved")
`,
		],
		{ encoding: "utf8" },
	);
	expect(output).toContain("atomic capacity and existing data preserved");
});
