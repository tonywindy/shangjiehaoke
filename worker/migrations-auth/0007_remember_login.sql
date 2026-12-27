-- Existing sessions keep their idle lock. Offline access is a separate choice.
ALTER TABLE sessions ADD COLUMN remember_login INTEGER NOT NULL DEFAULT 0;
