CREATE TABLE routine_set_marks (
  account_id TEXT NOT NULL,
  day TEXT NOT NULL,
  set_id TEXT NOT NULL,
  PRIMARY KEY (account_id, day, set_id)
);
