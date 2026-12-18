"""Exercise a logical restore on isolated test data. Never connects to a live DB."""
import pathlib
import sqlite3

source = sqlite3.connect(":memory:")
target = sqlite3.connect(":memory:")
for migration in sorted(pathlib.Path("migrations").glob("*.sql")):
    source.executescript(migration.read_text())
source.execute("INSERT INTO auth_accounts VALUES('fixture',0)")
source.execute("INSERT INTO daily_records VALUES('fixture','2026-12-17','set','squat-1',1)")
source.commit()
target.executescript("\n".join(source.iterdump()))
assert target.execute("PRAGMA integrity_check").fetchone() == ("ok",)
assert not target.execute("PRAGMA foreign_key_check").fetchall()
assert target.execute("SELECT item FROM daily_records").fetchall() == [("squat-1",)]
target.execute("DELETE FROM auth_accounts WHERE id='fixture'")
assert not target.execute("SELECT 1 FROM daily_records").fetchall()
assert source.execute("SELECT COUNT(*) FROM daily_records").fetchone()[0] == 1
print("Restore into independent SQLite database OK")
