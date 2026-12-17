CREATE TABLE coach_budget_reservations (
  account_id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  window INTEGER NOT NULL,
  cost INTEGER NOT NULL CHECK (cost > 0),
  PRIMARY KEY (account_id, request_id)
);
CREATE INDEX coach_budget_window ON coach_budget_reservations (account_id, window);
