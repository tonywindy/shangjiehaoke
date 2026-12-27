-- Pin the existing AI data to the sole administrator at migration time.
-- No mapping by mutable username and no implicit transfer to a future owner.
CREATE TABLE math_teacher_links (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  teacher_id TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO math_teacher_links (user_id, teacher_id)
  SELECT id, 'teacher-primary' FROM users
  WHERE role = 'admin' AND status = 'active'
    AND (SELECT COUNT(*) FROM users WHERE role = 'admin') = 1;

-- Optional, temporary second factor for owner-initiated password setup.
ALTER TABLE users ADD COLUMN setup_link_hash TEXT;
CREATE TRIGGER end_sessions_on_owner_setup
AFTER UPDATE OF setup_link_hash ON users
WHEN NEW.setup_link_hash IS NOT NULL
BEGIN
  DELETE FROM sessions WHERE user_id = NEW.id;
END;
